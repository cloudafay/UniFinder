// Medya Yükleme İmzalama Katmanı (Cloudinary Signed Upload — kartsız $0, klasör izolasyonlu)
import type { AppBindings } from '../types';

export type MediaPurpose = 'avatar' | 'photo' | 'story' | 'chat' | 'verification';

export interface SignedUploadConfig {
  provider: 'cloudinary' | 'dev';
  uploadUrl?: string;
  folder: string;
  publicId: string;
  timestamp?: number;
  signature?: string;
  apiKey?: string;
  cloudName?: string;
  accessMode: 'public' | 'authenticated';
}

async function sha1Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function createSignedUpload(
  env: AppBindings,
  userId: string,
  purpose: MediaPurpose,
): Promise<SignedUploadConfig> {
  const folder = `unifinder/${purpose}/${userId}`;
  const publicId = `${purpose}_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
  const accessMode = purpose === 'verification' ? 'authenticated' : 'public';

  const cloudName = env.CLOUDINARY_CLOUD_NAME;
  const apiKey = env.CLOUDINARY_API_KEY;
  const apiSecret = env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    // Cloudinary parametreleri alfabetik sıralanarak imzalanır
    const toSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = await sha1Hex(toSign);

    return {
      provider: 'cloudinary',
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      folder,
      publicId,
      timestamp,
      signature,
      apiKey,
      cloudName,
      accessMode,
    };
  }

  return {
    provider: 'dev',
    folder,
    publicId,
    accessMode,
  };
}
