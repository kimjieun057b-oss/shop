import { getCloudflareContext } from '@opennextjs/cloudflare';

async function getDb(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  return env.DB;
}

export { getDb };
