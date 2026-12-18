-- 카테고리 초기 데이터. data/categories.json과 동일한 내용이다.
-- 실행: wrangler d1 execute shop-db --local|--remote --file=./sql/seed-categories.sql

INSERT INTO categories (id, name, sort_order, status) VALUES
  (1, '러닝화', 1, '사용'),
  (2, '스니커즈', 2, '사용'),
  (3, '워킹화', 3, '사용'),
  (4, '샌들/슬리퍼', 4, '사용'),
  (5, '부츠', 5, '사용'),
  (6, '구두', 6, '사용'),
  (7, '스포츠화', 7, '사용'),
  (8, '키즈화', 8, '사용');
