import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { sendPasswordReset } from '../../services/authService';
import { K } from '../../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;
};

const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) {
      setError('Email wajib diisi');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await sendPasswordReset(email.trim());
      setSent(true);
    } catch (err: any) {
      const msg =
        err.code === 'auth/user-not-found'
          ? 'Email tidak ditemukan'
          : err.code === 'auth/invalid-email'
          ? 'Format email tidak valid'
          : 'Gagal mengirim reset. Coba lagi.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Lupa Password</Text>
          </View>

          {!sent ? (
            <>
              <Text style={styles.desc}>
                Masukkan email kamu, kami akan kirim link untuk reset password.
              </Text>

              <View style={styles.fieldWrap}>
                <Text style={styles.fieldLabel}>Email</Text>
                <View style={styles.inputWrap}>
                  <Text style={styles.inputIcon}>✉</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="nama@email.com"
                    placeholderTextColor={K.textMuted}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!sent}
                  />
                </View>
              </View>

              {!!error && <Text style={styles.errorText}>{error}</Text>}

              <TouchableOpacity
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleSend}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.btnText}>Kirim Link Reset</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.successContainer}>
              <Text style={styles.successEmoji}>📬</Text>
              <Text style={styles.successTitle}>Cek email kamu!</Text>
              <Text style={styles.successDesc}>
                Link reset password sudah dikirim ke {email}. Cek inbox atau folder spam.
              </Text>
              <TouchableOpacity
                style={styles.btn}
                onPress={() => navigation.navigate('Login')}
                activeOpacity={0.8}
              >
                <Text style={styles.btnText}>Kembali ke Login</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },
  flex: { flex: 1 },
  container: {
    flex: 1,
    padding: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 28,
    marginTop: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: K.surface2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 18,
    color: K.textSecondary,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: K.textPrimary,
  },
  desc: {
    fontSize: 14,
    color: K.textSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
  fieldWrap: {
    marginBottom: 14,
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: K.textSecondary,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: K.surface2,
    borderWidth: 1.5,
    borderColor: K.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  inputFocused: {
    borderColor: K.green,
    shadowColor: K.green,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2,
  },
  inputIcon: { fontSize: 16 },
  input: {
    flex: 1,
    fontSize: 14,
    color: K.textPrimary,
  },
  errorText: {
    fontSize: 13,
    color: K.danger,
    marginBottom: 12,
  },
  btn: {
    backgroundColor: K.green,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  successEmoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: K.textPrimary,
  },
  successDesc: {
    fontSize: 14,
    color: K.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
    marginBottom: 16,
  },
});

export default ForgotPasswordScreen;
