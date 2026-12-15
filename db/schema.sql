-- Proenergy Africa PostgreSQL Schema
-- Database: proenergy_africa

CREATE TABLE IF NOT EXISTS inquiries (
  id SERIAL PRIMARY KEY,
  form_type VARCHAR(40) NOT NULL DEFAULT 'quote',
  language VARCHAR(16) NOT NULL DEFAULT 'en',
  name VARCHAR(160) NOT NULL,
  email VARCHAR(200) NOT NULL,
  phone VARCHAR(60),
  company VARCHAR(180),
  service_interest VARCHAR(180),
  message TEXT NOT NULL,
  source_page VARCHAR(255) DEFAULT '/',
  status VARCHAR(32) NOT NULL DEFAULT 'new',
  notes TEXT,
  ip_hash VARCHAR(64),
  user_agent VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_form_type ON inquiries(form_type);

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(80) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(120) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(80) NOT NULL,
  status VARCHAR(60) NOT NULL,
  location VARCHAR(180),
  capacity VARCHAR(140),
  summary TEXT NOT NULL,
  image_path VARCHAR(255),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(120) UNIQUE NOT NULL,
  title VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL,
  detail_url VARCHAR(255),
  image_path VARCHAR(255),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_members (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  role VARCHAR(220) NOT NULL,
  image_path VARCHAR(255),
  sort_order INTEGER NOT NULL DEFAULT 0
);
