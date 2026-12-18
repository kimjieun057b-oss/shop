-- 이벤트관리 초기 데이터. data/events.json과 동일한 내용이다.
-- 실행: wrangler d1 execute shop-db --local|--remote --file=./sql/seed-events.sql

INSERT INTO events (id, title, thumbnail_file_name, content, start_date, end_date, is_visible, created_at, updated_at) VALUES
  (1, '윈터 시즌오프 최대 70%', 'winter-season-off.jpg', '겨울 상품 최대 70% 할인 이벤트입니다. 아우터, 니트 전품목 할인 쿠폰이 자동 적용됩니다.', '2026-12-01', '2026-12-31', 1, '2026-11-20', '2026-11-20'),
  (2, '신규가입 환영 이벤트', 'welcome-event.jpg', '신규 회원가입 시 5,000원 할인 쿠폰을 드립니다. 가입 완료 후 마이페이지에서 쿠폰함을 확인해 주세요.', '2026-12-15', '2027-01-15', 1, '2026-12-10', '2026-12-10'),
  (3, '블랙프라이데이 특가전', 'black-friday.jpg', '블랙프라이데이 기념 특가전 이벤트는 종료되었습니다. 다음 이벤트를 기대해 주세요.', '2026-11-25', '2026-11-30', 0, '2026-11-15', '2026-12-01');
