import { getDb } from '@/lib/cloudflare';

import type { PolicyDocument, PolicyDocumentId } from '@/app/(admin)/operate-admin/notices/_components/types';

type PolicyDocumentRow = {
  id: PolicyDocumentId;
  title: string;
  effective_date: string;
  content: string;
  updated_at: string;
};

// 공지사항관리 '약관·정책' 탭의 기존 데모 기본값을 그대로 옮긴 것. DB에 아직
// 저장된 행이 없으면(최초 설치 등) 이 값을 보여준다 — store_settings와 같은 패턴.
const DEFAULT_POLICY_DOCUMENTS: Record<PolicyDocumentId, PolicyDocument> = {
  privacy: {
    id: 'privacy',
    title: '개인정보처리방침',
    effectiveDate: '2026-12-15',
    content:
      '브랜드 스토어(이하 "회사")는 「개인정보보호법」에 따라 이용자의 개인정보를 소중히 보호하고 있습니다.\n\n제1조(수집하는 개인정보 항목)\n회사는 회원가입, 주문·배송을 위해 이름, 이메일, 휴대폰번호, 배송지 주소를 수집합니다.\n\n제2조(개인정보의 보유 및 이용기간)\n회원 탈퇴 시 지체 없이 파기하며, 관계 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관합니다.',
    updatedAt: '2026-12-01',
  },
  terms: {
    id: 'terms',
    title: '서비스 이용약관',
    effectiveDate: '2026-12-01',
    content:
      '제1조(목적)\n이 약관은 브랜드 스토어(이하 "회사")가 제공하는 쇼핑몰 서비스의 이용 조건 및 절차에 관한 사항을 정함을 목적으로 합니다.\n\n제2조(용어의 정의)\n"회원"이란 회사와 서비스 이용계약을 체결하고 아이디를 부여받은 자를 말합니다.\n\n제3조(약관의 효력 및 변경)\n회사는 필요한 경우 관계 법령을 위배하지 않는 범위에서 이 약관을 변경할 수 있습니다.',
    updatedAt: '2026-11-20',
  },
};

function toPolicyDocument(row: PolicyDocumentRow): PolicyDocument {
  return {
    id: row.id,
    title: row.title,
    effectiveDate: row.effective_date,
    content: row.content,
    updatedAt: row.updated_at.slice(0, 10),
  };
}

async function getPolicyDocument(id: PolicyDocumentId): Promise<PolicyDocument> {
  const db = await getDb();
  const row = await db
    .prepare('SELECT * FROM policy_documents WHERE id = ?')
    .bind(id)
    .first<PolicyDocumentRow>();
  return row ? toPolicyDocument(row) : DEFAULT_POLICY_DOCUMENTS[id];
}

async function getPolicyDocuments(): Promise<PolicyDocument[]> {
  return Promise.all([getPolicyDocument('privacy'), getPolicyDocument('terms')]);
}

async function updatePolicyDocument(
  id: PolicyDocumentId,
  input: { effectiveDate: string; content: string }
): Promise<void> {
  const db = await getDb();
  const title = DEFAULT_POLICY_DOCUMENTS[id].title;

  await db
    .prepare(
      `INSERT INTO policy_documents (id, title, effective_date, content)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         effective_date = excluded.effective_date,
         content = excluded.content,
         updated_at = CURRENT_TIMESTAMP`
    )
    .bind(id, title, input.effectiveDate.trim(), input.content.trim())
    .run();
}

export { getPolicyDocument, getPolicyDocuments, updatePolicyDocument };
