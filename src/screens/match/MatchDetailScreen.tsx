import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import { Snackbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MainStackParamList } from '../../navigation/MainStack';
import { subscribeMatch, updateMatchResult } from '../../services/matchService';
import { getTeams } from '../../services/teamService';
import { getUserProfiles } from '../../services/authService';
import { subscribeAgendaById } from '../../services/agendaService';
import { subscribeManualPlayers, ManualPlayer } from '../../services/manualPlayerService';
import PlayerPicker from '../../components/PlayerPicker';
import MultiSelectChips from '../../components/MultiSelectChips';
import { Match, GoalEvent, Lineup, Team } from '../../types/match';
import { UserProfile } from '../../types/auth';
import { K } from '../../theme/colors';
import { TEAM_COLORS, TEAM_NAMES } from '../../theme/teamConfig';

const AVATAR_COLORS = ['#EF4444', '#3B82F6', '#22A855', '#F59E0B', '#A855F7', '#F97316'];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0] ?? name).slice(0, 2).toUpperCase();
}

function getAvatarColor(name: string): string {
  return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
}

interface GoalCount {
  uid: string;
  teamId: string;
  count: number;
}

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'MatchDetail'>;
  route: RouteProp<MainStackParamList, 'MatchDetail'>;
};

const MatchDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { agendaId, matchId } = route.params;
  const currentUser = auth().currentUser!;

  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState<Team[]>([]);
  const [userMap, setUserMap] = useState<Record<string, UserProfile>>({});
  const [manualPlayers, setManualPlayers] = useState<ManualPlayer[]>([]);
  const [isCreator, setIsCreator] = useState(false);

  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [goals, setGoals] = useState<GoalEvent[]>([]);
  const [lineupA, setLineupA] = useState<Lineup>({ goalkeeper: '', defenders: [], midfielders: [], forwards: [] });
  const [lineupB, setLineupB] = useState<Lineup>({ goalkeeper: '', defenders: [], midfielders: [], forwards: [] });
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState('');
  const [showScorerPicker, setShowScorerPicker] = useState(false);

  useEffect(() => {
    const unsubMatch = subscribeMatch(agendaId, matchId, setMatch);
    const unsubAgenda = subscribeAgendaById(agendaId, agenda => {
      if (agenda) setIsCreator(agenda.creatorId === currentUser.uid);
    });
    const unsubManual = subscribeManualPlayers(agendaId, setManualPlayers);
    return () => { unsubMatch(); unsubAgenda(); unsubManual(); };
  }, [agendaId, matchId]);

  useEffect(() => {
    setLoading(true);
    getTeams(agendaId)
      .then(async t => {
        setTeams(t);
        const allUids = t.flatMap(team => [...team.starters, ...team.substitutes]);
        const map = await getUserProfiles(allUids);
        setUserMap(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [agendaId]);

  useEffect(() => {
    if (!match) return;
    setScoreA(match.scoreA ?? 0);
    setScoreB(match.scoreB ?? 0);
    setGoals(match.goals ?? []);
    setLineupA(match.lineups?.A ?? { goalkeeper: '', defenders: [], midfielders: [], forwards: [] });
    setLineupB(match.lineups?.B ?? { goalkeeper: '', defenders: [], midfielders: [], forwards: [] });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match?.id]);

  const nameMap = useMemo(() => {
    const map: Record<string, string> = {};
    Object.entries(userMap).forEach(([uid, profile]) => {
      const name = profile?.name || profile?.email?.split('@')[0];
      if (name) map[uid] = name;
    });
    manualPlayers.forEach(p => { if (p?.name) map[p.id] = p.name; });
    return map;
  }, [userMap, manualPlayers]);

  const goalCounts = useMemo<GoalCount[]>(() => {
    const map: Record<string, GoalCount> = {};
    goals.forEach(g => {
      if (!map[g.uid]) map[g.uid] = { uid: g.uid, teamId: g.teamId, count: 0 };
      map[g.uid].count++;
    });
    return Object.values(map);
  }, [goals]);

  if (loading || !match) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={K.green} />
      </View>
    );
  }

  const isCompleted = match.status === 'completed';
  const isEditable = !isCompleted && isCreator;

  const teamAData = teams.find(t => t.teamId === match.teamA);
  const teamBData = teams.find(t => t.teamId === match.teamB);
  const teamAPlayers = [...(teamAData?.starters ?? []), ...(teamAData?.substitutes ?? [])];
  const teamBPlayers = [...(teamBData?.starters ?? []), ...(teamBData?.substitutes ?? [])];
  const allPlayers = [...teamAPlayers, ...teamBPlayers];

  const teamAName = TEAM_NAMES[match.teamA] ?? `Tim ${match.teamA}`;
  const teamBName = TEAM_NAMES[match.teamB] ?? `Tim ${match.teamB}`;
  const teamAColor = TEAM_COLORS[match.teamA] ?? K.textSecondary;
  const teamBColor = TEAM_COLORS[match.teamB] ?? K.textSecondary;

  const dispA = isCompleted ? match.scoreA : scoreA;
  const dispB = isCompleted ? match.scoreB : scoreB;
  const aLeading = dispA > dispB;
  const bLeading = dispB > dispA;

  const winnerTeamId = match.winner === 'A' ? match.teamA
    : match.winner === 'B' ? match.teamB : null;
  const winnerLabel = match.winner === 'draw'
    ? '🤝 Seri'
    : `🏆 Tim ${TEAM_NAMES[winnerTeamId!] ?? winnerTeamId} Menang`;

  const addGoalForPlayer = (uid: string) => {
    const existing = goalCounts.find(g => g.uid === uid);
    const teamId = existing?.teamId ?? (teamAPlayers.includes(uid) ? match.teamA : match.teamB);
    setGoals(prev => [...prev, { uid, teamId, minute: 0 }]);
    setShowScorerPicker(false);
  };

  const decrementGoal = (uid: string) => {
    setGoals(prev => {
      let lastIdx = -1;
      prev.forEach((g, i) => { if (g.uid === uid) lastIdx = i; });
      if (lastIdx === -1) return prev;
      return prev.filter((_, i) => i !== lastIdx);
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateMatchResult(agendaId, matchId, scoreA, scoreB, goals, { A: lineupA, B: lineupB });
      setSnackbar('Pertandingan disimpan!');
      setTimeout(() => navigation.goBack(), 1500);
    } catch {
      setSnackbar('Gagal menyimpan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const renderGoalRow = (item: GoalCount, editable: boolean) => {
    const name = nameMap[item.uid] ?? item.uid;
    const avatarBg = getAvatarColor(name);
    const teamLabel = `Tim ${TEAM_NAMES[item.teamId] ?? item.teamId}`;
    return (
      <View key={item.uid} style={styles.goalRow}>
        <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
          <Text style={styles.avatarText}>{getInitials(name)}</Text>
        </View>
        <View style={styles.goalPlayerInfo}>
          <Text style={styles.goalPlayerName}>{name}</Text>
          <Text style={styles.goalTeamLabel}>{teamLabel}</Text>
        </View>
        {editable ? (
          <View style={styles.goalCountRow}>
            <TouchableOpacity style={styles.minusBtn} onPress={() => decrementGoal(item.uid)}>
              <Text style={styles.minusBtnText}>–</Text>
            </TouchableOpacity>
            <Text style={styles.goalCount}>{item.count}</Text>
            <TouchableOpacity style={styles.plusBtn} onPress={() => addGoalForPlayer(item.uid)}>
              <Text style={styles.plusBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={styles.goalCount}>⚽ {item.count}</Text>
        )}
      </View>
    );
  };

  const renderScoreDisplay = (side: 'A' | 'B') => {
    const score = side === 'A' ? scoreA : scoreB;
    const leading = side === 'A' ? aLeading : bLeading;
    const setScore = side === 'A' ? setScoreA : setScoreB;
    const matchScore = side === 'A' ? match.scoreA : match.scoreB;

    if (isEditable) {
      return (
        <View style={styles.scoreControl}>
          <TouchableOpacity style={styles.minusBtn} onPress={() => setScore(s => Math.max(0, s - 1))}>
            <Text style={styles.minusBtnText}>–</Text>
          </TouchableOpacity>
          <View style={[styles.scoreBox, { borderColor: leading ? K.amber + '88' : K.border }]}>
            <Text style={[styles.scoreNum, { color: leading ? K.amber : K.textPrimary }]}>{score}</Text>
          </View>
          <TouchableOpacity style={styles.plusBtn} onPress={() => setScore(s => s + 1)}>
            <Text style={styles.plusBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      );
    }
    if (isCompleted) {
      return (
        <View style={[styles.scoreBox, { borderColor: leading ? K.amber + '88' : K.border }]}>
          <Text style={[styles.scoreNum, { color: leading ? K.amber : K.textPrimary }]}>{matchScore}</Text>
        </View>
      );
    }
    return <Text style={styles.pendingScore}>–</Text>;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditable ? 'Input Hasil' : 'Detail Pertandingan'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Score Card */}
        <View style={styles.scoreCard}>
          <Text style={styles.vsSubtitle}>Tim {teamAName} vs Tim {teamBName}</Text>
          <View style={styles.scoreRow}>
            <View style={styles.teamScoreCol}>
              <View style={styles.teamLabelRow}>
                <View style={[styles.teamDot, { backgroundColor: teamAColor }]} />
                <Text style={styles.teamNameText}>Tim {teamAName}</Text>
              </View>
              {renderScoreDisplay('A')}
            </View>

            <Text style={[styles.scoreSep, (isEditable || isCompleted) && styles.scoreSepShifted]}>
              {isEditable || isCompleted ? '–' : 'vs'}
            </Text>

            <View style={styles.teamScoreCol}>
              <View style={styles.teamLabelRow}>
                <View style={[styles.teamDot, { backgroundColor: teamBColor }]} />
                <Text style={styles.teamNameText}>Tim {teamBName}</Text>
              </View>
              {renderScoreDisplay('B')}
            </View>
          </View>

          {isCompleted && match.winner && (
            <View style={styles.winnerBadgeWrap}>
              <View style={styles.winnerBadge}>
                <Text style={styles.winnerText}>{winnerLabel}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Goal Scorers */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>⚽ Pencetak Gol</Text>
            {isEditable && (
              <TouchableOpacity onPress={() => setShowScorerPicker(true)}>
                <Text style={styles.addAction}>+ Tambah</Text>
              </TouchableOpacity>
            )}
          </View>
          {(isEditable || isCompleted ? goalCounts : []).map(item => renderGoalRow(item, isEditable))}
          {goalCounts.length === 0 && (
            <Text style={styles.emptyText}>Belum ada pencetak gol</Text>
          )}
        </View>

        {/* Lineup — editable */}
        {isEditable && (
          <>
            <View style={styles.divider} />
            <Text style={[styles.sectionTitle, styles.sectionTitleSpaced]}>Susunan Tim {teamAName}</Text>
            <View style={styles.lineupGroup}>
              <PlayerPicker label="Kiper" players={teamAPlayers} value={lineupA.goalkeeper} nameMap={nameMap} onChange={uid => setLineupA(l => ({ ...l, goalkeeper: uid }))} />
              <MultiSelectChips label="Bek" players={teamAPlayers} selected={lineupA.defenders} nameMap={nameMap} onChange={sel => setLineupA(l => ({ ...l, defenders: sel }))} />
              <MultiSelectChips label="Gelandang" players={teamAPlayers} selected={lineupA.midfielders} nameMap={nameMap} onChange={sel => setLineupA(l => ({ ...l, midfielders: sel }))} />
              <MultiSelectChips label="Penyerang" players={teamAPlayers} selected={lineupA.forwards} nameMap={nameMap} onChange={sel => setLineupA(l => ({ ...l, forwards: sel }))} />
            </View>

            <View style={styles.divider} />
            <Text style={[styles.sectionTitle, styles.sectionTitleSpaced]}>Susunan Tim {teamBName}</Text>
            <View style={styles.lineupGroup}>
              <PlayerPicker label="Kiper" players={teamBPlayers} value={lineupB.goalkeeper} nameMap={nameMap} onChange={uid => setLineupB(l => ({ ...l, goalkeeper: uid }))} />
              <MultiSelectChips label="Bek" players={teamBPlayers} selected={lineupB.defenders} nameMap={nameMap} onChange={sel => setLineupB(l => ({ ...l, defenders: sel }))} />
              <MultiSelectChips label="Gelandang" players={teamBPlayers} selected={lineupB.midfielders} nameMap={nameMap} onChange={sel => setLineupB(l => ({ ...l, midfielders: sel }))} />
              <MultiSelectChips label="Penyerang" players={teamBPlayers} selected={lineupB.forwards} nameMap={nameMap} onChange={sel => setLineupB(l => ({ ...l, forwards: sel }))} />
            </View>

            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving
                ? <ActivityIndicator size="small" color="#fff" />
                : <Text style={styles.saveBtnText}>💾 Simpan Hasil</Text>
              }
            </TouchableOpacity>
          </>
        )}

        {/* Lineup — completed read-only */}
        {isCompleted && (
          <>
            <View style={styles.divider} />
            <Text style={[styles.sectionTitle, styles.sectionTitleSpaced]}>Susunan Pemain</Text>
            {(['A', 'B'] as const).map(side => {
              const lineup = match.lineups[side];
              const teamId = side === 'A' ? match.teamA : match.teamB;
              const teamName = TEAM_NAMES[teamId] ?? `Tim ${teamId}`;
              return (
                <View key={side} style={styles.lineupCard}>
                  <Text style={styles.lineupCardTitle}>Tim {teamName}</Text>
                  {lineup.goalkeeper ? (
                    <Text style={styles.lineupRow}>🧤 Kiper: {nameMap[lineup.goalkeeper] ?? lineup.goalkeeper}</Text>
                  ) : null}
                  {lineup.defenders.length > 0 && (
                    <Text style={styles.lineupRow}>🛡️ Bek: {lineup.defenders.map(u => nameMap[u] ?? u).join(', ')}</Text>
                  )}
                  {lineup.midfielders.length > 0 && (
                    <Text style={styles.lineupRow}>⚙️ Gelandang: {lineup.midfielders.map(u => nameMap[u] ?? u).join(', ')}</Text>
                  )}
                  {lineup.forwards.length > 0 && (
                    <Text style={styles.lineupRow}>⚡ Penyerang: {lineup.forwards.map(u => nameMap[u] ?? u).join(', ')}</Text>
                  )}
                </View>
              );
            })}
          </>
        )}
      </ScrollView>

      {/* Scorer Picker Modal */}
      {isEditable && (
        <Modal visible={showScorerPicker} transparent animationType="slide">
          <View style={styles.overlay}>
            <View style={styles.pickerModal}>
              <Text style={styles.pickerTitle}>Pilih Pencetak Gol</Text>
              <View style={styles.modalDivider} />
              <FlatList
                data={allPlayers}
                keyExtractor={item => item}
                renderItem={({ item }) => {
                  const name = nameMap[item] ?? item;
                  return (
                    <TouchableOpacity style={styles.pickerOption} onPress={() => addGoalForPlayer(item)}>
                      <View style={[styles.avatar, { backgroundColor: getAvatarColor(name) }]}>
                        <Text style={styles.avatarText}>{getInitials(name)}</Text>
                      </View>
                      <Text style={styles.pickerOptionText}>{name}</Text>
                    </TouchableOpacity>
                  );
                }}
              />
              <TouchableOpacity style={styles.pickerCloseBtn} onPress={() => setShowScorerPicker(false)}>
                <Text style={styles.pickerCloseBtnText}>Tutup</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')} duration={3000}>
        {snackbar}
      </Snackbar>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: K.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: K.border,
    backgroundColor: K.surface,
  },
  backBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: K.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  backBtnText: { color: K.textPrimary, fontSize: 22, lineHeight: 26 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: K.textPrimary },

  scroll: { padding: 20, paddingBottom: 60 },

  scoreCard: {
    backgroundColor: K.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: K.border,
    marginBottom: 14,
  },
  vsSubtitle: { textAlign: 'center', fontSize: 12, color: K.textSecondary, marginBottom: 12 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  teamScoreCol: { flex: 1, alignItems: 'center' },
  teamLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  teamDot: { width: 10, height: 10, borderRadius: 5 },
  teamNameText: { fontSize: 13, fontWeight: '600', color: K.textPrimary },
  scoreControl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scoreBox: {
    backgroundColor: K.surface2,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    alignItems: 'center',
    minWidth: 64,
  },
  scoreNum: { fontSize: 48, fontWeight: '800', lineHeight: 56 },
  scoreSep: { fontSize: 16, color: K.textMuted, fontWeight: '300' },
  scoreSepShifted: { marginTop: 28 },
  pendingScore: { fontSize: 28, color: K.textMuted, marginTop: 4 },

  minusBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: K.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minusBtnText: { color: K.textSecondary, fontSize: 16, lineHeight: 18 },
  plusBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: K.green + '33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusBtnText: { color: K.green, fontSize: 16, fontWeight: '700', lineHeight: 18 },

  winnerBadgeWrap: { alignItems: 'center', marginTop: 12 },
  winnerBadge: {
    backgroundColor: K.amber + '22',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  winnerText: { color: K.amber, fontSize: 12, fontWeight: '700' },

  section: { marginBottom: 14 },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: K.textPrimary },
  sectionTitleSpaced: { marginBottom: 12 },
  addAction: { fontSize: 13, color: K.green, fontWeight: '600' },

  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: K.surface,
    borderWidth: 1,
    borderColor: K.border,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  avatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  goalPlayerInfo: { flex: 1 },
  goalPlayerName: { fontSize: 13, fontWeight: '600', color: K.textPrimary },
  goalTeamLabel: { fontSize: 11, color: K.textSecondary },
  goalCountRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  goalCount: { fontSize: 15, fontWeight: '700', color: K.amber, minWidth: 16, textAlign: 'center' },

  emptyText: { color: K.textMuted, fontSize: 13, marginBottom: 8 },
  divider: { height: 1, backgroundColor: K.border, marginVertical: 16 },

  lineupGroup: { marginBottom: 8 },
  lineupCard: {
    backgroundColor: K.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: K.border,
    marginBottom: 8,
  },
  lineupCardTitle: { fontSize: 13, fontWeight: '700', color: K.green, marginBottom: 8 },
  lineupRow: { fontSize: 13, color: K.textSecondary, marginBottom: 4, lineHeight: 20 },

  saveBtn: {
    backgroundColor: K.green,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  saveBtnDisabled: { opacity: 0.6 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  pickerModal: {
    backgroundColor: K.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '60%',
    paddingBottom: 16,
  },
  pickerTitle: { padding: 16, fontWeight: '700', fontSize: 16, color: K.textPrimary },
  modalDivider: { height: 1, backgroundColor: K.border, marginHorizontal: 16 },
  pickerOption: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pickerOptionText: { fontSize: 14, color: K.textPrimary },
  pickerCloseBtn: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: K.surface2,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  pickerCloseBtnText: { color: K.textSecondary, fontWeight: '600' },
});

export default MatchDetailScreen;
