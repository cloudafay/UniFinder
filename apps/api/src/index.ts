// UniFinder v2 API — Cloudflare Workers + Hono + Durable Objects
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { authRoutes } from './routes/auth';
import { chatRoutes } from './routes/chat';
import { discoverRoutes } from './routes/discover';
import { eventRoutes } from './routes/events';
import { groupRoutes } from './routes/groups';
import { healthRoutes } from './routes/health';
import { mediaRoutes } from './routes/media';
import { musicRoutes } from './routes/music';
import { notificationRoutes } from './routes/notifications';
import { profileRoutes } from './routes/profiles';
import { safetyRoutes } from './routes/safety';
import { socialRoutes } from './routes/social';
import { storyRoutes } from './routes/stories';
import { handleScheduledCron } from './cron';
import type { AppBindings, AppEnv } from './types';

export { ChatRoomDO } from './durable-objects/ChatRoomDO';
export { UserPresenceDO } from './durable-objects/UserPresenceDO';

const app = new Hono<AppEnv>();

app.use(
  '*',
  cors({
    origin: '*',
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  }),
);

app.use('*', async (c, next) => {
  const requestId = crypto.randomUUID();
  c.set('requestId', requestId);
  const started = Date.now();
  await next();
  console.log(
    JSON.stringify({
      event: 'http_request',
      requestId,
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      durationMs: Date.now() - started,
    }),
  );
});

app.route('/', healthRoutes);
app.route('/v1/auth', authRoutes);
app.route('/v1/media', mediaRoutes);
app.route('/v1/music', musicRoutes);
app.route('/v1/profiles', profileRoutes);
app.route('/v1/safety', safetyRoutes);
app.route('/v1/events', eventRoutes);
app.route('/v1/groups', groupRoutes);
app.route('/v1/stories', storyRoutes);
app.route('/v1', socialRoutes);
app.route('/v1', notificationRoutes);
app.route('/v1', discoverRoutes);
app.route('/v1', chatRoutes);

app.notFound((c) => c.json({ error: 'Uç nokta bulunamadı.' }, 404));

app.onError((err, c) => {
  console.error(
    JSON.stringify({
      event: 'unhandled_error',
      requestId: c.get('requestId'),
      message: err.message,
    }),
  );
  return c.json({ error: 'Sunucu hatası oluştu.' }, 500);
});

export default {
  fetch: app.fetch,
  async scheduled(controller: ScheduledController, env: AppBindings, ctx: ExecutionContext) {
    ctx.waitUntil(handleScheduledCron(controller, env));
  },
};
