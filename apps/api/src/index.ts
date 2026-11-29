// UniFinder v2 API — Cloudflare Workers Entrypoint (Hono + Durable Objects + Cron)
import { app } from './app';
import { handleScheduledCron } from './cron';
import type { AppBindings } from './types';

export { ChatRoomDO } from './durable-objects/ChatRoomDO';
export { UserPresenceDO } from './durable-objects/UserPresenceDO';
export { app };

export default {
  fetch: app.fetch,
  async scheduled(controller: ScheduledController, env: AppBindings, ctx: ExecutionContext) {
    ctx.waitUntil(handleScheduledCron(controller, env));
  },
};
