-- 테이블 첫 생성

-- Cloudflare D1(SQLite)에 그대로 실행하는 원본 DDL. ORM 없이 바인딩(env.DB)으로 직접 쿼리한다.
-- app/(admin)/operate-admin/popups, events, notices 화면과 회원가입/로그인 화면의 필드를 맞춰 정의했다.

-- 회원(고객) 계정. password_hash는 "iterations:salt:hash"(PBKDF2, 각 hex) 형식으로 저장한다.
-- status는 관리자 회원관리에서 변경하는 정상/정지/탈퇴 상태값이다.
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT '정상',
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 팝업관리: 쇼핑몰 접속 시 노출되는 레이어 팝업.
-- is_active는 관리자가 직접 켜고 끄는 노출 스위치이고, 실제 노출 여부는
-- 여기에 start_date/end_date 기간까지 함께 보고 애플리케이션에서 계산한다.
CREATE TABLE IF NOT EXISTS popups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  image_file_name TEXT NOT NULL DEFAULT '',
  link_url TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 이벤트관리: 쇼핑몰에 노출되는 이벤트 게시물.
-- is_visible은 기간과 무관하게 노출을 켜고 끄는 별도 스위치이고,
-- 진행중/진행예정/종료 같은 진행상태는 start_date/end_date로 애플리케이션에서 계산한다.
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  thumbnail_file_name TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  is_visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 공지사항관리: 쇼핑몰에 노출되는 공지사항.
-- is_pinned인 글은 등록일과 무관하게 목록 상단에 고정 노출된다.
CREATE TABLE IF NOT EXISTS notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_pinned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);
