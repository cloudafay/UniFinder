# UniFinder v2 — $0/ay Canlıya Alma (Deployment) Rehberi

## 1. Neon PostgreSQL Veritabanı ($0/ay)
1. [neon.tech](https://neon.tech) üzerinden ücretsiz proje oluştur (bölge: **Frankfurt / eu-central-1**).
2. `DATABASE_URL` bağlantı adresini al ve şemayı gönder:
   ```bash
   cd /Volumes/SSD/01_Projeler/UniFinder/apps/api
   DATABASE_URL="postgresql://..." pnpm db:migrate
   ```

## 2. Ücretsiz `.edu.tr` OTP E-postası ($0/ay)
- **Brevo (300 mail/gün ücretsiz):** Hesap aç → SMTP & API → API Key üret.
- **Veya Resend (3.000 mail/ay ücretsiz, özel domain ile):** API Key üret.

## 3. Ücretsiz Medya Depolama ($0/ay)
- **Cloudinary Free (kartsız):** `CLOUD_NAME`, `API_KEY`, `API_SECRET` bilgilerini al.
- **Veya Cloudflare R2 (10 GB + 0 egress):** Kart doğrulaması sonrası `wrangler.jsonc`'ye R2 binding ekle.

## 4. Cloudflare Workers + Durable Objects Deploy ($0/ay)
```bash
cd /Volumes/SSD/01_Projeler/UniFinder/apps/api
pnpm exec wrangler secret put DATABASE_URL
pnpm exec wrangler secret put JWT_SECRET
pnpm exec wrangler secret put BREVO_API_KEY
pnpm exec wrangler secret put CLOUDINARY_CLOUD_NAME
pnpm exec wrangler secret put CLOUDINARY_API_KEY
pnpm exec wrangler secret put CLOUDINARY_API_SECRET
pnpm deploy
```
Deploy sonrası çıkan Worker URL'sini (örn. `https://unifinder-api.<subdomain>.workers.dev`) mobil uygulamaya tanımla.

## 5. Mobil Uygulama (Expo Go → EAS Preview APK / Store)
```bash
cd /Volumes/SSD/01_Projeler/UniFinder/apps/mobile
echo "EXPO_PUBLIC_API_URL=https://unifinder-api.<subdomain>.workers.dev" > .env
pnpm exec expo start -c
```
Android test APK veya iOS/Store derlemesi için (ücretsiz ayda 15 Android + 15 iOS build):
```bash
npx eas login
npx eas build --platform android --profile preview
```
