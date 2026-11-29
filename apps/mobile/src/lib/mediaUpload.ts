// Merkezi Mobil Fotoğraf Seçme, Sıkıştırma ve Güvenli Yükleme Servisi
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { apiClient } from './apiClient';

export type UploadPurpose = 'avatar' | 'photo' | 'story' | 'chat' | 'verification';

interface UploadSigResponse {
  provider: 'cloudinary' | 'dev';
  uploadUrl?: string;
  folder: string;
  publicId: string;
  timestamp?: number;
  signature?: string;
  apiKey?: string;
}

export async function pickAndCompressImage(fromCamera = false): Promise<string | null> {
  const perm = fromCamera
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!perm.granted) {
    throw new Error(fromCamera ? 'Kamera izni gerekli.' : 'Galeri izni gerekli.');
  }

  const result = fromCamera
    ? await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.85,
      })
    : await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.85,
      });

  if (result.canceled || !result.assets[0]?.uri) return null;

  const compressed = await ImageManipulator.manipulateAsync(
    result.assets[0].uri,
    [{ resize: { width: 1200 } }],
    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
  );

  return compressed.uri;
}

export async function uploadCampusImage(localUri: string, purpose: UploadPurpose): Promise<string> {
  try {
    const sig = await apiClient.post<UploadSigResponse>('/v1/media/upload-signature', { purpose });

    if (sig.provider === 'cloudinary' && sig.uploadUrl && sig.apiKey && sig.signature && sig.timestamp) {
      const form = new FormData();
      form.append('file', {
        uri: localUri,
        type: 'image/jpeg',
        name: `${sig.publicId}.jpg`,
      } as unknown as Blob);
      form.append('api_key', sig.apiKey);
      form.append('timestamp', String(sig.timestamp));
      form.append('folder', sig.folder);
      form.append('public_id', sig.publicId);
      form.append('signature', sig.signature);

      const uploadRes = await fetch(sig.uploadUrl, { method: 'POST', body: form });
      const uploadJson = (await uploadRes.json()) as { secure_url?: string };
      if (uploadRes.ok && uploadJson.secure_url) {
        return uploadJson.secure_url;
      }
    }
  } catch {
    // Dev/önizleme modunda yerel sıkıştırılmış URI ile devam et
  }

  return localUri;
}
