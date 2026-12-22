import { getR2 } from '@/lib/cloudflare';

export const dynamic = 'force-dynamic';

type RouteParams = {
  params: Promise<{ key: string[] }>;
};

async function GET(_request: Request, { params }: RouteParams): Promise<Response> {
  const { key } = await params;
  const r2 = await getR2();
  const object = await r2.get(key.join('/'));

  if (!object) {
    return new Response('Not Found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');

  return new Response(object.body, { headers });
}

export { GET };
