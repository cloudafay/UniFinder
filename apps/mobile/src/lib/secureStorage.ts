// iOS Keychain & Android Keystore tabanlı şifreli oturum deposu (Web önizlemesinde localStorage fallback)
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'unifinder_v2_access_token';
const REFRESH_TOKEN_KEY = 'unifinder_v2_refresh_token';

const webStorage = {
  get(key: string): string | null {
    try {
      return typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      if (typeof globalThis.localStorage !== 'undefined') {
        globalThis.localStorage.setItem(key, value);
      }
    } catch {
      // yoksay
    }
  },
  del(key: string): void {
    try {
      if (typeof globalThis.localStorage !== 'undefined') {
        globalThis.localStorage.removeItem(key);
      }
    } catch {
      // yoksay
    }
  },
};

export const tokenStorage = {
  async getTokens(): Promise<{ accessToken: string | null; refreshToken: string | null }> {
    if (Platform.OS === 'web') {
      return {
        accessToken: webStorage.get(ACCESS_TOKEN_KEY),
        refreshToken: webStorage.get(REFRESH_TOKEN_KEY),
      };
    }
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
    ]);
    return { accessToken, refreshToken };
  },

  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    if (Platform.OS === 'web') {
      webStorage.set(ACCESS_TOKEN_KEY, accessToken);
      webStorage.set(REFRESH_TOKEN_KEY, refreshToken);
      return;
    }
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
    ]);
  },

  async clearTokens(): Promise<void> {
    if (Platform.OS === 'web') {
      webStorage.del(ACCESS_TOKEN_KEY);
      webStorage.del(REFRESH_TOKEN_KEY);
      return;
    }
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
  },
};
