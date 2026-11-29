// 5 Adımlı Kampüs Onboarding Sihirbazı (Akademik -> Fotoğraflar -> Vibe DNA -> Müzik Stüdyosu -> Promptlar)
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  ALL_INTERESTS,
  CAMPUS_INTENTS,
  CAMPUS_PROMPTS,
  CLASS_YEARS,
  DEPARTMENTS,
  FACULTIES,
  RHYTHM_SCHEDULES,
  SOCIAL_ENERGIES,
  STUDY_STYLES,
  searchList,
  type ClassYear,
  type MusicProfile,
  type VibeDna,
} from '@unifinder/shared';
import { CampusButton, FONTS, RADII, SPACING } from '../../src/design-system';
import { MusicStudioView } from '../../src/features/music/MusicStudioView';
import { apiClient, ApiError } from '../../src/lib/apiClient';
import { pickAndCompressImage, uploadCampusImage } from '../../src/lib/mediaUpload';
import { useAuthStore } from '../../src/store/authStore';
import { useProfileStore, type PromptEntry } from '../../src/store/profileStore';
import { useCampusTheme } from '../../src/store/themeStore';

const TOTAL_STEPS = 5;

export default function OnboardingWizardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useCampusTheme();
  const params = useLocalSearchParams<{
    email?: string;
    verificationToken?: string;
    universityName?: string;
    universityShortName?: string;
    universityDomain?: string;
    city?: string;
  }>();

  const setSession = useAuthStore((s) => s.setSession);
  const setProfile = useProfileStore((s) => s.setProfile);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Adım 1: Akademik & Temel
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('2004-05-15');
  const [password, setPassword] = useState('');
  const [facultyQuery, setFacultyQuery] = useState('');
  const [faculty, setFaculty] = useState<string>(FACULTIES[0] ?? 'Mühendislik Fakültesi');
  const [deptQuery, setDeptQuery] = useState('');
  const [department, setDepartment] = useState<string>('Bilgisayar Mühendisliği');
  const [classYear, setClassYear] = useState<ClassYear>('2. Sınıf');

  // Adım 2: Fotoğraflar
  const [photos, setPhotos] = useState<string[]>([]);
  const [bio, setBio] = useState('');

  // Adım 3: Kampüs Ritmi (Vibe DNA) + İlgi Alanları
  const [vibeDna, setVibeDna] = useState<VibeDna>({
    studyStyle: 'cafe_ambient',
    socialEnergy: 'small_crew',
    campusIntents: ['coffee_chat', 'study_buddy'],
    rhythmSchedule: 'evening_chiller',
  });
  const [interests, setInterests] = useState<string[]>(['Nitelikli Kahve', 'Canlı Konser']);

  // Adım 4: Müzik Stüdyosu
  const [musicProfile, setMusicProfile] = useState<MusicProfile>({
    anthem: null,
    topArtists: [],
    favoriteGenres: ['Türkçe Rock', 'Indie / Alternatif'],
    spotifyPlaylistUrl: null,
  });

  // Adım 5: 3 Kampüs Promptu
  const [prompts, setPrompts] = useState<PromptEntry[]>([
    { promptId: CAMPUS_PROMPTS[0]!.id, answer: '' },
  ]);

  const filteredDepts = useMemo(() => searchList(deptQuery, DEPARTMENTS, 8), [deptQuery]);
  const filteredFaculties = useMemo(() => searchList(facultyQuery, FACULTIES, 6), [facultyQuery]);

  const handleAddPhoto = async () => {
    if (photos.length >= 6) return;
    try {
      const uri = await pickAndCompressImage(false);
      if (uri) setPhotos((prev) => [...prev, uri]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Fotoğraf seçilemedi.');
    }
  };

  const toggleIntent = (id: string) => {
    const exists = vibeDna.campusIntents.includes(id);
    if (exists && vibeDna.campusIntents.length > 1) {
      setVibeDna({ ...vibeDna, campusIntents: vibeDna.campusIntents.filter((x) => x !== id) });
    } else if (!exists && vibeDna.campusIntents.length < 3) {
      setVibeDna({ ...vibeDna, campusIntents: [...vibeDna.campusIntents, id] });
    }
  };

  const toggleInterest = (item: string) => {
    if (interests.includes(item)) {
      setInterests(interests.filter((x) => x !== item));
    } else if (interests.length < 10) {
      setInterests([...interests, item]);
    }
  };

  const updatePromptAnswer = (idx: number, answer: string) => {
    setPrompts((prev) => prev.map((p, i) => (i === idx ? { ...p, answer } : p)));
  };

  const handleComplete = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const validPrompts = prompts.filter((p) => p.answer.trim().length >= 3);

      if (params.verificationToken) {
        const reg = await apiClient.post<{
          user: { id: string; email: string; university: { shortName: string } };
          accessToken: string;
          refreshToken: string;
        }>(
          '/v1/auth/register',
          {
            verificationToken: params.verificationToken,
            password,
            fullName: fullName.trim(),
            birthDate,
            gender: 'prefer_not_to_say',
            faculty,
            department,
            classYear,
          },
          false,
        );

        await setSession(
          { id: reg.user.id, email: reg.user.email, universityShortName: reg.user.university.shortName },
          reg.accessToken,
          reg.refreshToken,
        );

        const uploadedUrls = await Promise.all(photos.map((uri) => uploadCampusImage(uri, 'photo')));

        await apiClient.patch('/v1/profiles/me', {
          bio: bio.trim(),
          photos: uploadedUrls,
          interests,
          vibeDna,
          musicProfile,
          prompts: validPrompts,
        });
      }

      setProfile({
        email: params.email ?? 'ogrenci@itu.edu.tr',
        fullName: fullName.trim() || 'Kampüs Öğrencisi',
        universityName: params.universityName || 'İstanbul Teknik Üniversitesi',
        universityShortName: params.universityShortName || 'İTÜ',
        universityDomain: params.universityDomain || 'itu.edu.tr',
        city: params.city || 'İstanbul',
        faculty,
        department,
        classYear,
        bio: bio.trim(),
        photos,
        interests,
        vibeDna,
        musicProfile,
        prompts: validPrompts,
      });

      router.replace('/(tabs)/discover');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Profil kaydedilirken hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  const canProceed = () => {
    if (step === 1) return fullName.trim().length >= 2 && password.length >= 8;
    if (step === 3) return interests.length >= 2;
    return true;
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[
        styles.root,
        { backgroundColor: colors.background, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 14 },
      ]}
    >
      {/* Üst İlerleme Çubuğu */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => (step > 1 ? setStep(step - 1) : router.back())}
          style={styles.backBtn}
          accessibilityLabel="Önceki adım"
        >
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.progressTrack}>
          {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.progressSeg,
                { backgroundColor: idx < step ? colors.coral : colors.border },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.stepCounter, { color: colors.textMuted }]}>
          {step}/{TOTAL_STEPS}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {step === 1 && (
          <View style={styles.stepBox}>
            <Text style={[styles.kicker, { color: colors.coral }]}>
              🎓 {params.universityShortName || 'KAMPÜS'} DOĞRULANDI
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Kampüs kimliğini oluştur</Text>

            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Ad Soyad"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
            />
            <TextInput
              value={birthDate}
              onChangeText={setBirthDate}
              placeholder="Doğum Tarihi (YYYY-AA-GG)"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Şifre (en az 8 karakter)"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Fakülte ({faculty})</Text>
            <TextInput
              value={facultyQuery}
              onChangeText={setFacultyQuery}
              placeholder="Fakülte ara..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
            />
            <View style={styles.chipWrap}>
              {filteredFaculties.map((f) => (
                <Pressable
                  key={f}
                  onPress={() => setFaculty(f)}
                  style={[
                    styles.chip,
                    { backgroundColor: faculty === f ? colors.coral : colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: faculty === f ? colors.onAccent : colors.textPrimary }]}>{f}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Bölüm ({department})</Text>
            <TextInput
              value={deptQuery}
              onChangeText={setDeptQuery}
              placeholder="Bölüm ara (örn: Bilgisayar, Psikoloji)..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
            />
            <View style={styles.chipWrap}>
              {filteredDepts.map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDepartment(d)}
                  style={[
                    styles.chip,
                    { backgroundColor: department === d ? colors.indigo : colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: department === d ? colors.onAccent : colors.textPrimary }]}>{d}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Sınıf</Text>
            <View style={styles.chipWrap}>
              {CLASS_YEARS.map((yr) => (
                <Pressable
                  key={yr}
                  onPress={() => setClassYear(yr)}
                  style={[
                    styles.chip,
                    { backgroundColor: classYear === yr ? colors.textPrimary : colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: classYear === yr ? colors.background : colors.textPrimary }]}>{yr}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepBox}>
            <Text style={[styles.kicker, { color: colors.coral }]}>FOTOĞRAFLAR & BİYO</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Kendini göster ({photos.length}/6)</Text>
            <View style={styles.photoGrid}>
              {photos.map((uri, i) => (
                <View key={uri + i} style={styles.photoItem}>
                  <Image source={{ uri }} style={styles.photoImg} contentFit="cover" />
                  <Pressable
                    onPress={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                    style={[styles.removePhoto, { backgroundColor: colors.textPrimary }]}
                  >
                    <Ionicons name="close" size={14} color={colors.background} />
                  </Pressable>
                </View>
              ))}
              {photos.length < 6 && (
                <Pressable
                  onPress={handleAddPhoto}
                  style={[styles.addPhotoBox, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <Ionicons name="add" size={28} color={colors.coral} />
                  <Text style={[styles.chipText, { color: colors.textSecondary }]}>Fotoğraf Ekle</Text>
                </Pressable>
              )}
            </View>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Kısaca kampüs hayatın, kulübün veya sevdiğin şeyler..."
              placeholderTextColor={colors.textMuted}
              multiline
              maxLength={320}
              style={[styles.textArea, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary }]}
            />
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepBox}>
            <Text style={[styles.kicker, { color: colors.coral }]}>KAMPÜS RİTMİ (VIBE DNA)</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Frekansını seç</Text>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Çalışma Tarzın</Text>
            <View style={styles.chipWrap}>
              {STUDY_STYLES.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => setVibeDna({ ...vibeDna, studyStyle: s.id })}
                  style={[
                    styles.chip,
                    { backgroundColor: vibeDna.studyStyle === s.id ? colors.coral : colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: vibeDna.studyStyle === s.id ? colors.onAccent : colors.textPrimary }]}>
                    {s.emoji} {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Sosyal Enerjin</Text>
            <View style={styles.chipWrap}>
              {SOCIAL_ENERGIES.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => setVibeDna({ ...vibeDna, socialEnergy: s.id })}
                  style={[
                    styles.chip,
                    { backgroundColor: vibeDna.socialEnergy === s.id ? colors.indigo : colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: vibeDna.socialEnergy === s.id ? colors.onAccent : colors.textPrimary }]}>
                    {s.emoji} {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Kampüste Aradığın Bağ (1-3)</Text>
            <View style={styles.chipWrap}>
              {CAMPUS_INTENTS.map((s) => {
                const active = vibeDna.campusIntents.includes(s.id);
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => toggleIntent(s.id)}
                    style={[
                      styles.chip,
                      { backgroundColor: active ? colors.resonance : colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? colors.onAccent : colors.textPrimary }]}>
                      {s.emoji} {s.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Günlük Kampüs Saatin</Text>
            <View style={styles.chipWrap}>
              {RHYTHM_SCHEDULES.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => setVibeDna({ ...vibeDna, rhythmSchedule: s.id })}
                  style={[
                    styles.chip,
                    { backgroundColor: vibeDna.rhythmSchedule === s.id ? colors.textPrimary : colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.chipText, { color: vibeDna.rhythmSchedule === s.id ? colors.background : colors.textPrimary }]}>
                    {s.emoji} {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>İlgi Alanları ({interests.length}/10)</Text>
            <View style={styles.chipWrap}>
              {ALL_INTERESTS.slice(0, 24).map((item) => {
                const active = interests.includes(item);
                return (
                  <Pressable
                    key={item}
                    onPress={() => toggleInterest(item)}
                    style={[
                      styles.chip,
                      { backgroundColor: active ? colors.coralSoft : colors.surface, borderColor: active ? colors.coral : colors.border },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? colors.coral : colors.textPrimary }]}>{item}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {step === 4 && (
          <View style={styles.stepBox}>
            <Text style={[styles.kicker, { color: colors.resonance }]}>MÜZİK STÜDYOSU (%30 UYUM AĞIRLIĞI)</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Müzik zevkini ekle</Text>
            <MusicStudioView value={musicProfile} onChange={setMusicProfile} />
          </View>
        )}

        {step === 5 && (
          <View style={styles.stepBox}>
            <Text style={[styles.kicker, { color: colors.coral }]}>BUZ KIRICI KAMPÜS SORULARI</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Sohbeti başlatan cevaplar</Text>
            {prompts.map((entry, idx) => {
              const q = CAMPUS_PROMPTS.find((p) => p.id === entry.promptId)?.question ?? '';
              return (
                <View key={entry.promptId} style={[styles.promptCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Text style={[styles.promptQ, { color: colors.coral }]}>{q}</Text>
                  <TextInput
                    value={entry.answer}
                    onChangeText={(txt) => updatePromptAnswer(idx, txt)}
                    placeholder="Kısa, samimi bir cevap yaz..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    maxLength={220}
                    style={[styles.promptInput, { color: colors.textPrimary }]}
                  />
                </View>
              );
            })}
            {prompts.length < 3 && (
              <Pressable
                onPress={() => {
                  const next = CAMPUS_PROMPTS.find((cp) => !prompts.some((p) => p.promptId === cp.id));
                  if (next) setPrompts([...prompts, { promptId: next.id, answer: '' }]);
                }}
                style={[styles.addPromptBtn, { borderColor: colors.border }]}
              >
                <Ionicons name="add-circle-outline" size={18} color={colors.coral} />
                <Text style={[styles.chipText, { color: colors.coral }]}>Başka bir kampüs sorusu ekle ({prompts.length}/3)</Text>
              </Pressable>
            )}
          </View>
        )}

        {error && <Text style={[styles.errText, { color: colors.danger }]}>{error}</Text>}
      </ScrollView>

      <View style={styles.footer}>
        <CampusButton
          title={step < TOTAL_STEPS ? 'Devam Et' : 'Kampüse Katıl'}
          loading={submitting}
          disabled={!canProceed()}
          onPress={() => (step < TOTAL_STEPS ? setStep(step + 1) : handleComplete())}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: SPACING.lg, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  progressTrack: { flex: 1, flexDirection: 'row', gap: 6 },
  progressSeg: { flex: 1, height: 4, borderRadius: 2 },
  stepCounter: { fontFamily: FONTS.bold, fontSize: 12, fontVariant: ['tabular-nums'] },
  scroll: { paddingHorizontal: SPACING.lg, paddingBottom: 32 },
  stepBox: { gap: 12, marginTop: 8 },
  kicker: { fontFamily: FONTS.extrabold, fontSize: 11, letterSpacing: 1 },
  title: { fontFamily: FONTS.extrabold, fontSize: 26, letterSpacing: -0.5, marginBottom: 4 },
  label: { fontFamily: FONTS.bold, fontSize: 13, marginTop: 6 },
  input: { height: 50, borderRadius: RADII.md, borderWidth: 1.5, paddingHorizontal: 14, fontFamily: FONTS.medium, fontSize: 14.5 },
  textArea: { minHeight: 100, borderRadius: RADII.md, borderWidth: 1.5, padding: 14, fontFamily: FONTS.medium, fontSize: 14.5, textAlignVertical: 'top' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.pill, borderWidth: 1 },
  chipText: { fontFamily: FONTS.semibold, fontSize: 12.5 },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoItem: { width: '30.5%', aspectRatio: 0.8, borderRadius: RADII.md, overflow: 'hidden' },
  photoImg: { width: '100%', height: '100%' },
  removePhoto: { position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  addPhotoBox: { width: '30.5%', aspectRatio: 0.8, borderRadius: RADII.md, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 4 },
  promptCard: { padding: 14, borderRadius: RADII.md, borderWidth: 1, gap: 8 },
  promptQ: { fontFamily: FONTS.bold, fontSize: 13 },
  promptInput: { minHeight: 60, fontFamily: FONTS.medium, fontSize: 14.5, textAlignVertical: 'top' },
  addPromptBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: RADII.md, borderWidth: 1.5, borderStyle: 'dashed' },
  errText: { marginTop: 12, fontFamily: FONTS.semibold, fontSize: 13 },
  footer: { paddingHorizontal: SPACING.lg, paddingTop: 10 },
});
