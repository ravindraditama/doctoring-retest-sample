CREATE DATABASE IF NOT EXISTS lamipak_qc CHARACTER SET utf8mb4;
USE lamipak_qc;
CREATE TABLE IF NOT EXISTS retest_samples (
  id INT AUTO_INCREMENT PRIMARY KEY,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  shift TINYINT NULL,
  operator_name VARCHAR(100) NOT NULL,
  po_number VARCHAR(50) NOT NULL,
  reel_number VARCHAR(50) NOT NULL,
  defect_types VARCHAR(255) NOT NULL,   -- comma separated codes, e.g. F200,F221,OTHER
  defect_other VARCHAR(255) NULL,
  defect_position VARCHAR(255) NOT NULL,
  remark TEXT NULL,
  INDEX (created_at), INDEX (po_number), INDEX (reel_number)
);
