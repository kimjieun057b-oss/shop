import Link from 'next/link';

type FooterProps = {
  storeName: string;
  ownerName: string;
  businessNo: string;
  mailOrderBusinessNo: string;
  csPhone: string;
  csHours: string;
  csEmail: string;
};

function Footer({
  storeName,
  ownerName,
  businessNo,
  mailOrderBusinessNo,
  csPhone,
  csHours,
  csEmail,
}: FooterProps) {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-(--width-shop-canvas) px-4 py-12 sm:px-6 lg:px-9">
        <nav className="mb-8 flex gap-5 text-xs tracking-wide text-neutral-500 uppercase">
          <Link href="/reviews" className="hover:text-black">
            상품후기
          </Link>
          <Link href="/notices" className="hover:text-black">
            공지사항
          </Link>
          <Link href="/faqs" className="hover:text-black">
            FAQ
          </Link>
          <Link href="/terms" className="hover:text-black">
            이용약관
          </Link>
          <Link href="/privacy" className="font-semibold text-neutral-900 hover:text-black">
            개인정보처리방침
          </Link>
        </nav>
        <div className="flex flex-col gap-4 text-xs leading-relaxed text-neutral-500 sm:flex-row sm:justify-between">
          <div className="space-y-1">
            <p className="font-semibold text-neutral-700">{storeName}</p>
            {ownerName && <p>대표자 {ownerName}</p>}
            {businessNo && <p>사업자등록번호 {businessNo}</p>}
            {mailOrderBusinessNo && <p>통신판매업신고번호 {mailOrderBusinessNo}</p>}
          </div>
          <div className="space-y-1">
            {csPhone && <p>고객센터 {csPhone}</p>}
            {csHours && <p>운영시간 {csHours}</p>}
            {csEmail && <p>이메일 {csEmail}</p>}
          </div>
        </div>
        <p className="mt-8 text-xs text-neutral-400">
          © {new Date().getFullYear()} {storeName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export { Footer };
