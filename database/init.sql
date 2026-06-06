-- Create database
CREATE DATABASE IF NOT EXISTS loanapp;

-- Use database
USE loanapp;

-- Create loan applications table
CREATE TABLE IF NOT EXISTS loan_applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    bank_account VARCHAR(50) NOT NULL,
    loan_amount DECIMAL(15, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP 
               ON UPDATE CURRENT_TIMESTAMP
);

-- Verify table created
DESCRIBE loan_applications;

-- Test insert
INSERT INTO loan_applications 
    (name, phone, bank_account, loan_amount, status)
VALUES 
    ('Test User', '9876543210', 'ACC123456', 50000, 'PENDING');

-- Verify
SELECT * FROM loan_applications;