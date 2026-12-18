import { getCloudflareContext } from '@opennextjs/cloudflare';

async function getDb(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  return env.DB;
}

async function getKv(): Promise<KVNamespace> {
  const { env } = await getCloudflareContext({ async: true });
  return env.KV;
}

export { getDb, getKv };
