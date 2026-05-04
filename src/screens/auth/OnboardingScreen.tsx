import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { K } from '../../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Onboarding'>;
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    emoji: '⚽',
    title: 'Buat Agenda Kapan Saja',
    subtitle:
      'Pilih tanggal, venue, dan atur peserta dalam hitungan detik. Semuanya tersimpan otomatis.',
    accentColor: K.green,
  },
  {
    emoji: '🏆',
    title: 'Tim Otomatis, Jadwal Langsung Jadi',
    subtitle:
      'Sistem bagi tim cerdas sesuai jumlah pemain. Format round-robin langsung terbentuk.',
    accentColor: '#F59E0B',
  },
  {
    emoji: '📊',
    title: 'Catat Skor & Statistik Pemain',
    subtitle:
      'Rekap gol, posisi, dan hasil pertandingan real-time. Lihat siapa pencetak gol terbanyak.',
    accentColor: '#3B82F6',
  },
];

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const [slide, setSlide] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const goToSlide = (idx: number) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setSlide(idx);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  };

  const handleNext = () => {
    if (slide < SLIDES.length - 1) {
      goToSlide(slide + 1);
    } else {
      navigation.replace('Login');
    }
  };

  const s = SLIDES[slide];

  return (
    <View style={styles.container}>
      {/* Illustration area */}
      <View style={[styles.illustrationArea, { backgroundColor: s.accentColor + '10' }]}>
        {/* Decorative ring outer */}
        <View style={[styles.ring, styles.ringOuter, { borderColor: s.accentColor + '15' }]} />
        {/* Decorative ring inner */}
        <View style={[styles.ring, styles.ringInner, { borderColor: s.accentColor + '10' }]} />

        <Animated.View style={[styles.emojiWrap, { opacity: fadeAnim }]}>
          <Text style={styles.emoji}>{s.emoji}</Text>
        </Animated.View>

        {/* Skip button */}
        <TouchableOpacity
          style={styles.skipBtn}
          onPress={() => navigation.replace('Login')}
          activeOpacity={0.7}
        >
          <Text style={styles.skipText}>Lewati</Text>
        </TouchableOpacity>
      </View>

      {/* Content card */}
      <View style={styles.card}>
        {/* Dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => goToSlide(i)}
              style={[
                styles.dot,
                i === slide ? [styles.dotActive, { backgroundColor: K.green }] : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={styles.slideTitle}>{s.title}</Text>
          <Text style={styles.slideSubtitle}>{s.subtitle}</Text>
        </Animated.View>

        <TouchableOpacity
          style={styles.nextBtn}
          onPress={handleNext}
          activeOpacity={0.85}
        >
          <Text style={styles.nextBtnText}>
            {slide === SLIDES.length - 1 ? 'Mulai Sekarang 🚀' : 'Selanjutnya'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: K.bg,
  },
  illustrationArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
  },
  ringOuter: {
    width: 280,
    height: 280,
  },
  ringInner: {
    width: 200,
    height: 200,
  },
  emojiWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 90,
  },
  skipBtn: {
    position: 'absolute',
    top: 16,
    right: 20,
    backgroundColor: K.surface2,
    borderWidth: 1,
    borderColor: K.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  skipText: {
    fontSize: 12,
    color: K.textSecondary,
  },
  card: {
    backgroundColor: K.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 28,
    paddingBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
    gap: 0,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 22,
  },
  dot: {
    height: 4,
    borderRadius: 2,
  },
  dotActive: {
    width: 28,
  },
  dotInactive: {
    width: 8,
    backgroundColor: K.surface3,
  },
  slideTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: K.textPrimary,
    lineHeight: 30,
    marginBottom: 10,
  },
  slideSubtitle: {
    fontSize: 13,
    color: K.textSecondary,
    lineHeight: 20,
    marginBottom: 24,
  },
  nextBtn: {
    backgroundColor: K.green,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: K.green,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  nextBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.2,
  },
});

export default OnboardingScreen;
