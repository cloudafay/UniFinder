import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { validateTurkishEduEmail } from '@unifinder/shared';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient, ApiError } from '../../src/lib/apiClient';
import { useAuthStore } from '../../src/store/authStore';
import { useCampusTheme } from '../../src/store/themeStore';

interface LoginResponse {
  user: { id: string; email: string; universityDomain: string };
  accessToken: string;
  refreshToken: string;
}

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const check = useMemo(() => validateTurkishEduEmail(email), [email]);

  const handleLogin = async () => {
    if (!check.isValid) {
      setError(check.error ?? 'Geçerli bir .edu.tr adresi girin.');
      return;
    }
    if (!password) {
      setError('Şifrenizi girin.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.post<LoginResponse>(
        '/v1/auth/login',
        { email: check.normalizedEmail, password },
        false,
      );
      await setSession(
        {
          id: res.user.id,
          email: res.user.email,
          universityShortName: check.university?.shortName,
        },
        res.accessToken,
        res.refreshToken,
      );
      router.replace('/(tabs)/discover');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Giriş yapılamadı. API bağlantısını kontrol et.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 },
      ]}
    >
      <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Geri">
        <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
      </Pressable>

      <View style={styles.content}>
        <Text style={[styles.kicker, { color: colors.coral }]}>KAMPÜS GİRİŞİ</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Tekrar hoş geldin</Text>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>
          Doğrulanmış `.edu.tr` hesabınla giriş yap ve kampüs frekansına kaldığın yerden devam et.
        </Text>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Üniversite E-postası</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="ad.soyad@itu.edu.tr"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              style={[
                styles.input,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary },
              ]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Şifre</Text>
            <View style={[styles.passRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPass}
                style={[styles.passInput, { color: colors.textPrimary }]}
              />
              <Pressable onPress={() => setShowPass((v) => !v)} accessibilityLabel="Şifreyi göster">
                <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textMuted} />
              </Pressable>
            </View>
          </View>

          {error && (
            <View style={[styles.errBox, { backgroundColor: colors.coralSoft }]}>
              <Text style={[styles.errText, { color: colors.coral }]}>{error}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <CampusButton
          title="Giriş Yap"
          loading={loading}
          disabled={!check.isValid || password.length < 6}
          onPress={handleLogin}
        />
        <Pressable onPress={() => router.replace('/(auth)/edu-verify')} style={styles.linkBtn}>
          <Text style={[styles.linkText, { color: colors.textSecondary }]}>
            Hesabın yok mu? <Text style={{ color: colors.coral, fontFamily: FONTS.bold }}>.edu.tr ile kayıt ol</Text>
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: SPACING.lg, justifyContent: 'space-between' },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  content: { flex: 1, marginTop: 12, gap: 10 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 11, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 30, letterSpacing: -0.7 },
  desc: { fontFamily: FONTS.regular, fontSize: 14.5, lineHeight: 21 },
  form: { marginTop: 16, gap: 14 },
  field: { gap: 6 },
  label: { fontFamily: FONTS.semibold, fontSize: 13 },
  input: {
    height: 54,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontFamily: FONTS.medium,
    fontSize: 15,
  },
  passRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 54,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    paddingHorizontal: 16,
  },
  passInput: { flex: 1, fontFamily: FONTS.medium, fontSize: 15 },
  errBox: { padding: 12, borderRadius: RADII.sm },
  errText: { fontFamily: FONTS.semibold, fontSize: 13 },
  footer: { gap: 12 },
  linkBtn: { alignItems: 'center', paddingVertical: 6 },
  linkText: { fontFamily: FONTS.medium, fontSize: 13.5 },
});
