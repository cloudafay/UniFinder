import type { AccessTokenPayload } from './lib/crypto';
import type { Database } from './db/client';

export interface AppBindings extends Env {
  DATABASE_URL?: string;
  JWT_SECRET?: string;
  BREVO_API_KEY?: string;
  RESEND_API_KEY?: string;
  STORAGE_PROVIDER?: string;
  CLOUDINARY_CLOUD_NAME?: string;
  CLOUDINARY_API_KEY?: string;
  CLOUDINARY_API_SECRET?: string;
}

export interface AppVariables {
  db: Database;
  authUser: AccessTokenPayload;
  requestId: string;
}

export type AppEnv = {
  Bindings: AppBindings;
  Variables: AppVariables;
};
