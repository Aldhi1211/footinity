import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { K } from '../theme/colors';

interface Props {
  label: string;
  players: string[];
  selected: string[];
  nameMap: Record<string, string>;
  onChange: (selected: string[]) => void;
}

const MultiSelectChips: React.FC<Props> = ({ label, players, selected, nameMap, onChange }) => {
  const toggle = (uid: string) => {
    onChange(selected.includes(uid) ? selected.filter(s => s !== uid) : [...selected, uid]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {players.map(uid => {
          const isSelected = selected.includes(uid);
          return (
            <TouchableOpacity
              key={uid}
              onPress={() => toggle(uid)}
              style={[styles.chip, isSelected ? styles.selectedChip : styles.unselectedChip]}
            >
              <Text style={[styles.chipText, isSelected && styles.selectedText]}>
                {nameMap[uid] ?? uid}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  label: { fontSize: 12, color: K.textSecondary, marginBottom: 6, fontWeight: '600' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  selectedChip: { backgroundColor: K.green },
  unselectedChip: { backgroundColor: K.surface2, borderWidth: 1, borderColor: K.border },
  chipText: { fontSize: 12, color: K.textSecondary },
  selectedText: { color: '#fff', fontWeight: '600' },
});

export default MultiSelectChips;
