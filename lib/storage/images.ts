import { getR2 } from '@/lib/cloudflare';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function extensionFromFile(file: File): string {
  const fromName = file.name.split('.').pop();
  if (fromName && /^[a-z0-9]+$/i.test(fromName)) return fromName.toLowerCase();
  const fromType = file.type.split('/').pop();
  return fromType && /^[a-z0-9]+$/i.test(fromType) ? fromType.toLowerCase() : 'bin';
}

// R2에 업로드하고 /cdn/[...key] 라우트로 서빙되는 상대 URL을 반환한다.
// (R2 버킷 자체는 공개 접근을 켜지 않아도 되므로, 커스텀 도메인 연결 없이 로컬/운영 모두 동일하게 동작한다)
async function uploadImage(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('이미지 파일만 업로드할 수 있습니다.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('이미지 파일은 최대 10MB까지 업로드할 수 있습니다.');
  }

  const r2 = await getR2();
  const key = `${folder}/${Date.now()}-${crypto.randomUUID()}.${extensionFromFile(file)}`;

  await r2.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });

  return `/cdn/${key}`;
}

export { uploadImage };
