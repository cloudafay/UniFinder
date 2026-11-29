# UniFinder v2 — Türkiye Kampüs Sosyal & Rezonans Uygulaması

Sadece doğrulanmış `.edu.tr` üniversite öğrencileri için sıfır maliyetli ($0/ay) modern mimariyle yeniden tasarlanan kampüs keşif, onaylı eşleşme, etkinlik ve topluluk uygulaması.

## Mimari Yapı (Monorepo)

- `packages/shared` (`@unifinder/shared`): 200+ Türk üniversitesi `.edu.tr` kataloğu, katı e-posta doğrulama, Zod API şemaları, Kampüs Ritmi (Vibe DNA) ve 5 eksenli **Kampüs Rezonansı** uyum motoru.
- `apps/api` (`@unifinder/api`): **Cloudflare Workers** (Hono) + **Durable Objects** (SQLite + WebSocket Hibernation API) + **Neon PostgreSQL / Drizzle ORM** + Cron Triggers + soyutlanmış `.edu.tr` OTP mail ve evrensel müzik arama servisi.
- `apps/mobile` (`@unifinder/mobile`): **Expo SDK 54** (iOS & Android, Expo Router, Plus Jakarta Sans, Kampüs Editoryal × Gece Işığı tasarım sistemi, SecureStore, TanStack Query, Zustand).

## Hızlı Başlangıç

```bash
# 1. Bağımlılıkları kur
pnpm install

# 2. Tip kontrolü ve testleri çalıştır
pnpm typecheck
pnpm test

# 3. API'yi yerelde başlat (Cloudflare Workers)
cp apps/api/.dev.vars.example apps/api/.dev.vars
pnpm dev:api

# 4. Mobil uygulamayı Expo Go ile başlat
cp apps/mobile/.env.example apps/mobile/.env
pnpm dev:mobile
```

> Eski v1 kod tabanı git geçmişinde `archive/v1` ve `archive/v1-theme-modernization` branch'lerinde güvenle saklanmaktadır.
