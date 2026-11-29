import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { validateTurkishEduEmail } from '@unifinder/shared';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { apiClient, ApiError } from '../../src/lib/apiClient';
import { useCampusTheme } from '../../src/store/themeStore';

export default function EduVerifyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();

  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const check = useMemo(() => validateTurkishEduEmail(email), [email]);

  const handleRequestOtp = async () => {
    if (!check.isValid) {
      setFeedback(check.error ?? 'Geçerli bir .edu.tr adresi girin.');
      return;
    }
    setLoading(true);
    setFeedback(null);
    try {
      const res = await apiClient.post<{ sent: boolean; devOtpCode?: string }>(
        '/v1/auth/request-otp',
        { email: check.normalizedEmail, purpose: 'register' },
        false,
      );
      setStep('otp');
      if (res.devOtpCode) {
        setFeedback(`Geliştirici modu kodu: ${res.devOtpCode}`);
      }
    } catch (err) {
      setFeedback(err instanceof ApiError ? err.message : 'Sunucuya bağlanılamadı. API çalışıyor mu?');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await apiClient.post<{ verified: boolean; verificationToken: string }>(
        '/v1/auth/verify-otp',
        { email: check.normalizedEmail, code: otp, purpose: 'register' },
        false,
      );
      router.replace({
        pathname: '/(auth)/onboarding',
        params: {
          email: check.normalizedEmail,
          verificationToken: res.verificationToken,
          universityName: check.university?.name ?? '',
          universityShortName: check.university?.shortName ?? '',
          universityDomain: check.university?.domain ?? '',
          city: check.university?.city ?? 'Türkiye',
        },
      });
    } catch (err) {
      setFeedback(err instanceof ApiError ? err.message : 'Kod doğrulanamadı.');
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
        <Text style={[styles.kicker, { color: colors.coral }]}>ADIM 1 / KAMPÜS DOĞRULAMA</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {step === 'email' ? 'Üniversite e-postanı gir' : '6 haneli kodu doğrula'}
        </Text>
        <Text style={[styles.desc, { color: colors.textSecondary }]}>
          {step === 'email'
            ? 'UniFinder yalnızca Türkiye üniversitelerinin .edu.tr adreslerine açıktır. Üniversiten otomatik tanınır.'
            : `${check.normalizedEmail} adresine gönderdiğimiz 6 haneli doğrulama kodunu gir.`}
        </Text>

        {step === 'email' ? (
          <View style={styles.inputWrap}>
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
                { backgroundColor: colors.surface, borderColor: check.isValid ? colors.resonance : colors.border, color: colors.textPrimary },
              ]}
            />
            {email.length > 4 && (
              <View
                style={[
                  styles.statusChip,
                  { backgroundColor: check.isValid ? colors.resonanceSoft : colors.coralSoft },
                ]}
              >
                <Ionicons
                  name={check.isValid ? 'checkmark-circle' : 'alert-circle'}
                  size={16}
                  color={check.isValid ? colors.resonance : colors.coral}
                />
                <Text
                  style={[
                    styles.statusText,
                    { color: check.isValid ? colors.resonance : colors.coral },
                  ]}
                >
                  {check.isValid && check.university
                    ? `${check.university.name} (${check.university.city})`
                    : check.error}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <TextInput
            value={otp}
            onChangeText={setOtp}
            placeholder="000000"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            maxLength={6}
            style={[
              styles.otpInput,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary },
            ]}
          />
        )}

        {feedback && <Text style={[styles.feedback, { color: colors.indigo }]}>{feedback}</Text>}
      </View>

      <CampusButton
        title={step === 'email' ? 'Doğrulama Kodu Gönder' : 'Kodu Doğrula'}
        loading={loading}
        disabled={step === 'email' ? !check.isValid : otp.length !== 6}
        onPress={step === 'email' ? handleRequestOtp : handleVerifyOtp}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: SPACING.lg, justifyContent: 'space-between' },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  content: { flex: 1, marginTop: 16, gap: 12 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 11, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 28, letterSpacing: -0.6 },
  desc: { fontFamily: FONTS.regular, fontSize: 14.5, lineHeight: 21 },
  inputWrap: { marginTop: 12, gap: 10 },
  input: {
    height: 56,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontFamily: FONTS.medium,
    fontSize: 16,
  },
  otpInput: {
    marginTop: 12,
    height: 64,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    textAlign: 'center',
    fontFamily: FONTS.extrabold,
    fontSize: 28,
    letterSpacing: 10,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADII.sm,
  },
  statusText: { flex: 1, fontFamily: FONTS.semibold, fontSize: 12.5 },
  feedback: { marginTop: 8, fontFamily: FONTS.semibold, fontSize: 13 },
});
