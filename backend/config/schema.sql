-- schema.sql — COPS v3 COMPLETE FIXED SCHEMA
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- STATES
CREATE TABLE IF NOT EXISTS states (
  state_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100),
  code VARCHAR(10)
);

-- DISTRICTS
CREATE TABLE IF NOT EXISTS districts (
  district_id INT PRIMARY KEY AUTO_INCREMENT,
  state_id INT,
  name VARCHAR(100),
  FOREIGN KEY (state_id) REFERENCES states(state_id)
);

-- ZONES
CREATE TABLE IF NOT EXISTS zones (
  zone_id INT PRIMARY KEY AUTO_INCREMENT,
  district_id INT,
  name VARCHAR(100),
  FOREIGN KEY (district_id) REFERENCES districts(district_id)
);

-- POLICE STATIONS
CREATE TABLE IF NOT EXISTS police_stations (
  ps_id INT PRIMARY KEY AUTO_INCREMENT,
  zone_id INT,
  name VARCHAR(150),
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(100),
  areas_of_control TEXT,
  status VARCHAR(20) DEFAULT 'active',
  FOREIGN KEY (zone_id) REFERENCES zones(zone_id)
);

-- DEPARTMENTS
CREATE TABLE IF NOT EXISTS departments (
  dept_id INT PRIMARY KEY AUTO_INCREMENT,
  ps_id INT,
  dept_type VARCHAR(50),
  FOREIGN KEY (ps_id) REFERENCES police_stations(ps_id)
);

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  name         VARCHAR(100),
  email        VARCHAR(100) UNIQUE,
  password     VARCHAR(255),
  role         VARCHAR(50),
  status       VARCHAR(50) DEFAULT 'PENDING',
  badge_id     VARCHAR(50),
  ps_id        INT,
  dept_id      INT,
  officer_rank VARCHAR(80),
  state_id     INT,
  court_name   VARCHAR(150),
  aadhaar_hash CHAR(64),
  phone        VARCHAR(20),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ps_id)    REFERENCES police_stations(ps_id),
  FOREIGN KEY (dept_id)  REFERENCES departments(dept_id),
  FOREIGN KEY (state_id) REFERENCES states(state_id)
);

-- APPROVAL LOG
CREATE TABLE IF NOT EXISTS approval_log (
  log_id    INT PRIMARY KEY AUTO_INCREMENT,
  user_id   INT,
  action    VARCHAR(20),
  admin_id  INT,
  reason    TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)  REFERENCES users(id),
  FOREIGN KEY (admin_id) REFERENCES users(id)
);

-- COMPLAINTS
CREATE TABLE IF NOT EXISTS complaints (
  complaint_id   INT PRIMARY KEY AUTO_INCREMENT,
  ps_id          INT,
  complainant_id INT,
  assigned_to    INT,
  description    TEXT,
  location       VARCHAR(255),
  crime_type     VARCHAR(100),
  status         VARCHAR(50) DEFAULT 'pending',
  filed_date     DATE DEFAULT (CURDATE()),
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ps_id)          REFERENCES police_stations(ps_id),
  FOREIGN KEY (complainant_id) REFERENCES users(id)
);

-- FIRS
CREATE TABLE IF NOT EXISTS firs (
  fir_id          INT PRIMARY KEY AUTO_INCREMENT,
  fir_number      VARCHAR(50),
  complaint_id    INT,
  officer_id      INT,
  ps_id           INT,
  sections        VARCHAR(255),
  accused_name    VARCHAR(100),
  accused_address TEXT,
  witnesses       TEXT,
  description     TEXT,
  status          VARCHAR(50) DEFAULT 'open',
  filed_date      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id),
  FOREIGN KEY (officer_id)   REFERENCES users(id),
  FOREIGN KEY (ps_id)        REFERENCES police_stations(ps_id)
);

-- CHARGE SHEETS
CREATE TABLE IF NOT EXISTS charge_sheets (
  cs_id        INT PRIMARY KEY AUTO_INCREMENT,
  fir_id       INT,
  officer_id   INT,
  charges      TEXT,
  court_name   VARCHAR(150),
  filing_date  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status       VARCHAR(50) DEFAULT 'filed',
  FOREIGN KEY (fir_id)     REFERENCES firs(fir_id),
  FOREIGN KEY (officer_id) REFERENCES users(id)
);

-- PROPERTY SEIZURE
CREATE TABLE IF NOT EXISTS property_seizure (
  seizure_id      INT PRIMARY KEY AUTO_INCREMENT,
  fir_id          INT,
  custodian_id    INT,
  item_desc       TEXT,
  quantity        INT DEFAULT 1,
  estimated_value DECIMAL(12,2),
  status          VARCHAR(50) DEFAULT 'in_custody',
  seized_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fir_id)        REFERENCES firs(fir_id),
  FOREIGN KEY (custodian_id)  REFERENCES users(id)
);

-- COURT DISPOSAL
CREATE TABLE IF NOT EXISTS court_disposal (
  disposal_id   INT PRIMARY KEY AUTO_INCREMENT,
  fir_id        INT,
  outcome       VARCHAR(100),
  court_name    VARCHAR(150),
  judge_name    VARCHAR(100),
  disposal_date DATE,
  remarks       TEXT,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fir_id) REFERENCES firs(fir_id)
);

-- CRIMINALS
CREATE TABLE IF NOT EXISTS criminals (
  criminal_id INT PRIMARY KEY AUTO_INCREMENT,
  name        VARCHAR(100),
  alias       VARCHAR(100),
  age         INT,
  gender      VARCHAR(10),
  state_id    INT,
  area        VARCHAR(100),
  offenses    TEXT,
  bounty      INT DEFAULT 0,
  status      VARCHAR(50) DEFAULT 'at_large',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (state_id) REFERENCES states(state_id)
);

-- TRAFFIC CHALLANS
CREATE TABLE IF NOT EXISTS traffic_challans (
  challan_id     INT PRIMARY KEY AUTO_INCREMENT,
  challan_number VARCHAR(50),
  officer_id     INT,
  ps_id          INT,
  vehicle_reg    VARCHAR(20),
  driver_name    VARCHAR(100),
  dl_number      VARCHAR(50),
  violation_type VARCHAR(100),
  fine_amount    INT,
  location       VARCHAR(255),
  status         VARCHAR(50) DEFAULT 'unpaid',
  issued_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (officer_id) REFERENCES users(id),
  FOREIGN KEY (ps_id)      REFERENCES police_stations(ps_id)
);

-- WARRANTS
CREATE TABLE IF NOT EXISTS warrants (
  warrant_id         INT PRIMARY KEY AUTO_INCREMENT,
  fir_id             INT,
  accused_name       VARCHAR(100),
  requested_by       INT,
  reviewed_by        INT,
  status             VARCHAR(50) DEFAULT 'pending',
  magistrate_remarks TEXT,
  requested_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at        TIMESTAMP NULL,
  FOREIGN KEY (fir_id)        REFERENCES firs(fir_id),
  FOREIGN KEY (requested_by)  REFERENCES users(id),
  FOREIGN KEY (reviewed_by)   REFERENCES users(id)
);

-- LICENSE APPLICATIONS
CREATE TABLE IF NOT EXISTS license_applications (
  app_id       INT PRIMARY KEY AUTO_INCREMENT,
  citizen_id   INT,
  license_type VARCHAR(100),
  details      TEXT,
  status       VARCHAR(50) DEFAULT 'pending',
  remarks      TEXT,
  reviewed_by  INT,
  applied_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at  TIMESTAMP NULL,
  FOREIGN KEY (citizen_id)  REFERENCES users(id),
  FOREIGN KEY (reviewed_by) REFERENCES users(id)
);

-- FORUM POSTS
CREATE TABLE IF NOT EXISTS forum_posts (
  post_id    INT PRIMARY KEY AUTO_INCREMENT,
  author_id  INT,
  title      VARCHAR(255),
  body       TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id)
);

-- FORUM REPLIES
CREATE TABLE IF NOT EXISTS forum_replies (
  reply_id   INT PRIMARY KEY AUTO_INCREMENT,
  post_id    INT,
  author_id  INT,
  body       TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id)   REFERENCES forum_posts(post_id),
  FOREIGN KEY (author_id) REFERENCES users(id)
);

-- POLLS
CREATE TABLE IF NOT EXISTS polls (
  poll_id    INT PRIMARY KEY AUTO_INCREMENT,
  created_by INT,
  question   TEXT,
  closes_at  TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- POLL OPTIONS
CREATE TABLE IF NOT EXISTS poll_options (
  option_id   INT PRIMARY KEY AUTO_INCREMENT,
  poll_id     INT,
  option_text VARCHAR(255),
  FOREIGN KEY (poll_id) REFERENCES polls(poll_id)
);

-- POLL VOTES
CREATE TABLE IF NOT EXISTS poll_votes (
  vote_id   INT PRIMARY KEY AUTO_INCREMENT,
  poll_id   INT,
  option_id INT,
  user_id   INT,
  voted_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (poll_id)   REFERENCES polls(poll_id),
  FOREIGN KEY (option_id) REFERENCES poll_options(option_id),
  FOREIGN KEY (user_id)   REFERENCES users(id)
);

-- MQ MESSAGES (Inter-State Intelligence)
CREATE TABLE IF NOT EXISTS mq_messages (
  msg_id          INT PRIMARY KEY AUTO_INCREMENT,
  target_state_id INT,
  fir_id          INT,
  payload_xml     TEXT,
  status          VARCHAR(20) DEFAULT 'queued',
  sent_by         INT,
  sent_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  delivered_at    TIMESTAMP NULL,
  FOREIGN KEY (target_state_id) REFERENCES states(state_id),
  FOREIGN KEY (sent_by)         REFERENCES users(id)
);

SET FOREIGN_KEY_CHECKS = 1;
