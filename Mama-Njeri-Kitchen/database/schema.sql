-- Mama Njeri Kitchen - database schema
-- Import with phpMyAdmin (Import tab) or:  mysql -u root < database/schema.sql

CREATE DATABASE IF NOT EXISTS mama_njeri_kitchen
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mama_njeri_kitchen;

CREATE TABLE IF NOT EXISTS reservations (
  id               INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  full_name        VARCHAR(60)      NOT NULL,
  email            VARCHAR(120)     NOT NULL,
  phone            VARCHAR(16)      NOT NULL,          -- stored as +2547XXXXXXXX
  reservation_date DATE             NOT NULL,
  reservation_time TIME             NOT NULL,
  guests           TINYINT UNSIGNED NOT NULL,
  occasion         VARCHAR(20)      NOT NULL DEFAULT 'none',
  message          VARCHAR(300)     NULL,
  status           ENUM('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
  created_at       TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  -- the same person cannot book the same slot twice
  UNIQUE KEY uniq_booking (email, reservation_date, reservation_time),
  KEY idx_date_time (reservation_date, reservation_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
