-- ============================================================
--  SpendWise AI  -  MySQL Database Schema
--  Version : 1.0.0
--  Charset : utf8mb4  |  Collation : utf8mb4_unicode_ci
-- ============================================================

CREATE DATABASE IF NOT EXISTS spendwise_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE spendwise_db;

-- -------------------------------------------------------------
-- 1. USERS
-- -------------------------------------------------------------
CREATE TABLE users (
  id            BIGINT          NOT NULL AUTO_INCREMENT,
  full_name     VARCHAR(120)    NOT NULL,
  email         VARCHAR(180)    NOT NULL,
  password_hash VARCHAR(255)    NOT NULL,
  avatar_url    VARCHAR(512)    NULL,
  currency      CHAR(3)         NOT NULL DEFAULT 'USD',
  timezone      VARCHAR(60)     NOT NULL DEFAULT 'UTC',
  role          ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
  is_active     TINYINT(1)      NOT NULL DEFAULT 1,
  email_verified TINYINT(1)    NOT NULL DEFAULT 0,
  created_at    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- 2. REFRESH TOKENS  (JWT rotation)
-- -------------------------------------------------------------
CREATE TABLE refresh_tokens (
  id          BIGINT       NOT NULL AUTO_INCREMENT,
  user_id     BIGINT       NOT NULL,
  token       VARCHAR(512) NOT NULL,
  expires_at  DATETIME     NOT NULL,
  revoked     TINYINT(1)   NOT NULL DEFAULT 0,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_refresh_token (token),
  CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- 3. CATEGORIES  (global + per-user custom)
-- -------------------------------------------------------------
CREATE TABLE categories (
  id         BIGINT       NOT NULL AUTO_INCREMENT,
  user_id    BIGINT       NULL COMMENT 'NULL = global/system category',
  name       VARCHAR(80)  NOT NULL,
  icon       VARCHAR(80)  NOT NULL DEFAULT 'tag',
  color_hex  CHAR(7)      NOT NULL DEFAULT '#6B7280',
  is_default TINYINT(1)   NOT NULL DEFAULT 0,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_cat_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- 4. EXPENSES
-- -------------------------------------------------------------
CREATE TABLE expenses (
  id              BIGINT          NOT NULL AUTO_INCREMENT,
  user_id         BIGINT          NOT NULL,
  category_id     BIGINT          NOT NULL,
  title           VARCHAR(200)    NOT NULL,
  amount          DECIMAL(12, 2)  NOT NULL,
  currency        CHAR(3)         NOT NULL DEFAULT 'USD',
  expense_date    DATE            NOT NULL,
  payment_mode    ENUM('CASH','CARD','UPI','NET_BANKING','WALLET','OTHER')
                                  NOT NULL DEFAULT 'CASH',
  notes           TEXT            NULL,
  receipt_url     VARCHAR(512)    NULL,
  is_recurring    TINYINT(1)      NOT NULL DEFAULT 0,
  recurrence_rule VARCHAR(120)    NULL COMMENT 'iCal RRULE string',
  created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_exp_user     FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
  CONSTRAINT fk_exp_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  INDEX idx_exp_user_date (user_id, expense_date),
  INDEX idx_exp_category   (category_id)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- 5. BUDGETS
-- -------------------------------------------------------------
CREATE TABLE budgets (
  id           BIGINT         NOT NULL AUTO_INCREMENT,
  user_id      BIGINT         NOT NULL,
  category_id  BIGINT         NULL COMMENT 'NULL = overall monthly budget',
  amount       DECIMAL(12, 2) NOT NULL,
  period_type  ENUM('MONTHLY','WEEKLY','YEARLY') NOT NULL DEFAULT 'MONTHLY',
  period_year  SMALLINT       NOT NULL,
  period_month TINYINT        NULL COMMENT 'NULL for YEARLY budgets',
  period_week  TINYINT        NULL COMMENT 'ISO week number for WEEKLY budgets',
  alert_pct    TINYINT        NOT NULL DEFAULT 80 COMMENT 'Alert when usage crosses this %',
  created_at   DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_bud_user     FOREIGN KEY (user_id)    REFERENCES users(id)      ON DELETE CASCADE,
  CONSTRAINT fk_bud_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  UNIQUE KEY uq_budget (user_id, category_id, period_type, period_year, period_month, period_week)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- 6. AI INSIGHTS  (generated suggestions cached per user/period)
-- -------------------------------------------------------------
CREATE TABLE ai_insights (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  user_id      BIGINT       NOT NULL,
  insight_type ENUM('WARNING','INFO','TIP','SUCCESS') NOT NULL DEFAULT 'INFO',
  title        VARCHAR(200) NOT NULL,
  body         TEXT         NOT NULL,
  period_month TINYINT      NOT NULL,
  period_year  SMALLINT     NOT NULL,
  is_read      TINYINT(1)   NOT NULL DEFAULT 0,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_ins_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ins_user_period (user_id, period_year, period_month)
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- 7. EXPORT JOBS  (async PDF/Excel generation)
-- -------------------------------------------------------------
CREATE TABLE export_jobs (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  user_id      BIGINT       NOT NULL,
  format       ENUM('PDF','EXCEL') NOT NULL,
  status       ENUM('PENDING','PROCESSING','DONE','FAILED') NOT NULL DEFAULT 'PENDING',
  file_url     VARCHAR(512) NULL,
  params_json  JSON         NULL COMMENT 'date range, filters etc.',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME     NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_exp_job_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- 8. NOTIFICATION PREFERENCES
-- -------------------------------------------------------------
CREATE TABLE notification_prefs (
  id                  BIGINT     NOT NULL AUTO_INCREMENT,
  user_id             BIGINT     NOT NULL,
  budget_alert_email  TINYINT(1) NOT NULL DEFAULT 1,
  weekly_summary_email TINYINT(1) NOT NULL DEFAULT 1,
  ai_tips_push        TINYINT(1) NOT NULL DEFAULT 1,
  updated_at          DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_notif_user (user_id),
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =============================================================
--  SEED DATA
-- =============================================================

-- Global categories
INSERT INTO categories (user_id, name, icon, color_hex, is_default) VALUES
  (NULL, 'Food & Dining',    'utensils',       '#F59E0B', 1),
  (NULL, 'Transport',        'car',            '#3B82F6', 1),
  (NULL, 'Shopping',         'shopping-bag',   '#8B5CF6', 1),
  (NULL, 'Entertainment',    'film',           '#EC4899', 1),
  (NULL, 'Health',           'heart',          '#10B981', 1),
  (NULL, 'Utilities',        'zap',            '#6366F1', 1),
  (NULL, 'Rent / Housing',   'home',           '#F97316', 1),
  (NULL, 'Education',        'book-open',      '#14B8A6', 1),
  (NULL, 'Travel',           'globe',          '#0EA5E9', 1),
  (NULL, 'Subscriptions',    'refresh-cw',     '#A855F7', 1),
  (NULL, 'Investments',      'trending-up',    '#22C55E', 1),
  (NULL, 'Other',            'more-horizontal','#6B7280', 1);

-- Demo user with placeholder password hash
INSERT INTO users (full_name, email, password_hash, currency, role, is_active, email_verified)
VALUES ('Alex Johnson', 'alex@spendwise.dev',
        '$2a$12$eImiTXuWVxfM37uY4JANjQ==.demo_bcrypt_hash_placeholder',
        'USD', 'USER', 1, 1);

SET @uid = LAST_INSERT_ID();

-- Notification prefs for demo user
INSERT INTO notification_prefs (user_id) VALUES (@uid);

-- Monthly budgets for demo user (May 2025)
INSERT INTO budgets (user_id, category_id, amount, period_type, period_year, period_month, alert_pct)
VALUES
  (@uid, NULL,  3500.00, 'MONTHLY', 2025, 5, 80),   -- overall
  (@uid, 1,      600.00, 'MONTHLY', 2025, 5, 75),   -- Food
  (@uid, 2,      250.00, 'MONTHLY', 2025, 5, 80),   -- Transport
  (@uid, 3,      400.00, 'MONTHLY', 2025, 5, 80),   -- Shopping
  (@uid, 4,      150.00, 'MONTHLY', 2025, 5, 80),   -- Entertainment
  (@uid, 5,      200.00, 'MONTHLY', 2025, 5, 80),   -- Health
  (@uid, 6,      120.00, 'MONTHLY', 2025, 5, 90);   -- Utilities

-- Sample expenses (recent months)
INSERT INTO expenses (user_id, category_id, title, amount, expense_date, payment_mode, notes)
VALUES
  (@uid, 1,  'Grocery run - Whole Foods',    87.50, '2025-05-01', 'CARD',  NULL),
  (@uid, 2,  'Uber to airport',              34.20, '2025-05-02', 'CARD',  'Flight catch'),
  (@uid, 4,  'Netflix monthly',              15.99, '2025-05-03', 'CARD',  'Streaming'),
  (@uid, 1,  'Dinner at Olive Garden',       62.40, '2025-05-05', 'CARD',  'Date night'),
  (@uid, 3,  'Amazon - keyboard',           129.00, '2025-05-06', 'CARD',  'WFH gear'),
  (@uid, 5,  'Pharmacy',                     28.75, '2025-05-07', 'CASH',  NULL),
  (@uid, 6,  'Electricity bill',             95.00, '2025-05-08', 'NET_BANKING', NULL),
  (@uid, 1,  'Starbucks',                     6.50, '2025-05-09', 'WALLET', NULL),
  (@uid, 2,  'Monthly metro pass',           55.00, '2025-05-10', 'CARD',  NULL),
  (@uid, 10, 'Spotify Premium',              10.99, '2025-05-10', 'CARD',  'Music'),
  (@uid, 1,  'Lunch - Chipotle',             13.85, '2025-05-12', 'CARD',  NULL),
  (@uid, 3,  'H&M - summer clothes',         74.99, '2025-05-13', 'CARD',  NULL),
  (@uid, 5,  'Gym membership',               49.00, '2025-05-14', 'CARD',  'Monthly'),
  (@uid, 4,  'Cinema tickets x 2',           28.00, '2025-05-15', 'CASH',  NULL),
  (@uid, 1,  'Weekly groceries',             93.20, '2025-05-17', 'CARD',  NULL),
  (@uid, 9,  'Hotel deposit - NYC trip',    200.00, '2025-05-18', 'CARD',  'June trip'),
  (@uid, 8,  'Udemy course - Spring Boot',   19.99, '2025-05-19', 'CARD',  'Learning'),
  (@uid, 2,  'Parking fees',                 18.00, '2025-05-20', 'CASH',  NULL),
  (@uid, 6,  'Internet bill',                49.99, '2025-05-21', 'NET_BANKING', NULL),
  (@uid, 3,  'IKEA - desk lamp',             29.95, '2025-05-22', 'CARD',  NULL),
  -- April data
  (@uid, 1,  'Weekly groceries',             78.40, '2025-04-03', 'CARD',  NULL),
  (@uid, 2,  'Cab rides',                    42.00, '2025-04-08', 'UPI',   NULL),
  (@uid, 3,  'Zara jacket',                  89.99, '2025-04-14', 'CARD',  NULL),
  (@uid, 5,  'Doctor visit co-pay',          30.00, '2025-04-18', 'CASH',  NULL),
  (@uid, 6,  'Phone bill',                   65.00, '2025-04-22', 'CARD',  NULL),
  -- March data
  (@uid, 1,  'Restaurant dinner',            55.00, '2025-03-10', 'CARD',  NULL),
  (@uid, 4,  'Concert tickets',              85.00, '2025-03-15', 'CARD',  NULL),
  (@uid, 11, '401k contribution',           500.00, '2025-03-28', 'NET_BANKING','Investment');

-- AI Insights seed
INSERT INTO ai_insights (user_id, insight_type, title, body, period_month, period_year)
VALUES
  (@uid, 'WARNING', 'Food budget at 85%',
   'You have spent $510 on food this month, which is 85% of your $600 budget. Consider cooking at home for the rest of the month.', 5, 2025),
  (@uid, 'INFO', 'Transport spending up 18%',
   'Your transport expenses are 18% higher than last month. Review recurring rides or consider a transit pass.', 5, 2025),
  (@uid, 'TIP', 'Subscription audit',
   'You have 3 active subscriptions totalling $26.98/mo. Review whether you actively use all of them.', 5, 2025),
  (@uid, 'SUCCESS', 'Entertainment budget on track',
   'Great job! You have used only 29% of your entertainment budget this month.', 5, 2025);
