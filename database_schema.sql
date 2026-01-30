-- ============================================
-- Gym Management System - Database Schema
-- MVP Version 0.1.0
-- ============================================

-- Create database
CREATE DATABASE IF NOT EXISTS gym_management
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE gym_management;

-- ============================================
-- Table: roles
-- Stores user roles and permissions
-- ============================================
CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    permissions JSON DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: branches
-- Stores gym branch information
-- ============================================
CREATE TABLE branches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE,
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    phone VARCHAR(15),
    email VARCHAR(100),
    manager_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_code (code),
    INDEX idx_manager (manager_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: users
-- Central table for all system users
-- ============================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(15) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    -- Personal Information
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    pincode VARCHAR(10),
    profile_photo VARCHAR(255),

    -- Role and Branch
    role_id INT NOT NULL,
    branch_id INT,

    -- Status
    status ENUM('active', 'inactive', 'suspended', 'expired') DEFAULT 'active',
    is_active BOOLEAN DEFAULT TRUE,

    -- Emergency Contact
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(15),

    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,

    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_role (role_id),
    INDEX idx_branch (branch_id),
    INDEX idx_status (status),
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT,
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add foreign key for branch manager after users table is created
ALTER TABLE branches
ADD CONSTRAINT fk_branch_manager
FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL;

-- ============================================
-- Table: trainers
-- Trainer-specific information
-- ============================================
CREATE TABLE trainers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    specialization VARCHAR(100),
    certifications TEXT,
    experience_years INT,
    bio TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: trainer_members
-- Association table for trainer-member relationship
-- ============================================
CREATE TABLE trainer_members (
    trainer_id INT NOT NULL,
    user_id INT NOT NULL,
    assigned_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (trainer_id, user_id),
    FOREIGN KEY (trainer_id) REFERENCES trainers(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: membership_plans
-- Available membership plans
-- ============================================
CREATE TABLE membership_plans (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    duration ENUM('monthly', 'quarterly', 'yearly') NOT NULL,
    duration_days INT NOT NULL,
    category ENUM('basic', 'premium', 'vip') DEFAULT 'basic',
    price DECIMAL(10, 2) NOT NULL,
    features TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_duration (duration),
    INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: memberships
-- Active membership records
-- ============================================
CREATE TABLE memberships (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    plan_id INT NOT NULL,
    branch_id INT NOT NULL,

    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status ENUM('active', 'expired', 'frozen', 'cancelled') DEFAULT 'active',

    is_frozen BOOLEAN DEFAULT FALSE,
    frozen_date DATE,
    frozen_days INT DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_user (user_id),
    INDEX idx_plan (plan_id),
    INDEX idx_branch (branch_id),
    INDEX idx_status (status),
    INDEX idx_dates (start_date, end_date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES membership_plans(id) ON DELETE RESTRICT,
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: attendance
-- Check-in/check-out records
-- ============================================
CREATE TABLE attendance (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    branch_id INT NOT NULL,

    check_in_time TIMESTAMP NOT NULL,
    check_out_time TIMESTAMP NULL,

    check_in_method VARCHAR(20) DEFAULT 'manual',
    notes VARCHAR(255),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_user (user_id),
    INDEX idx_branch (branch_id),
    INDEX idx_check_in (check_in_time),
    INDEX idx_date (check_in_time),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: payments
-- Payment transaction records
-- ============================================
CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    membership_id INT,

    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('cash', 'card', 'upi', 'net_banking') NOT NULL,
    payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'completed',

    transaction_id VARCHAR(100) UNIQUE,
    payment_date TIMESTAMP NOT NULL,

    notes TEXT,
    received_by INT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_user (user_id),
    INDEX idx_membership (membership_id),
    INDEX idx_transaction (transaction_id),
    INDEX idx_date (payment_date),
    INDEX idx_status (payment_status),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (membership_id) REFERENCES memberships(id) ON DELETE SET NULL,
    FOREIGN KEY (received_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Table: invoices
-- Generated invoices
-- ============================================
CREATE TABLE invoices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,

    user_id INT NOT NULL,
    membership_id INT,
    payment_id INT,

    subtotal DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) DEFAULT 0,
    discount_amount DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,

    invoice_date TIMESTAMP NOT NULL,
    due_date TIMESTAMP,

    notes TEXT,
    pdf_path VARCHAR(255),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_invoice_number (invoice_number),
    INDEX idx_user (user_id),
    INDEX idx_date (invoice_date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (membership_id) REFERENCES memberships(id) ON DELETE SET NULL,
    FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Insert Initial Roles
-- ============================================
INSERT INTO roles (name, description, permissions) VALUES
('Super Admin', 'Full system access across all branches', '{"all": true}'),
('Branch Manager', 'Manages specific branch operations', '{"branch": true, "members": true, "attendance": true, "payments": true}'),
('Trainer', 'Manages assigned members and classes', '{"assigned_members": true, "classes": true}'),
('Member', 'Access to personal dashboard and data', '{"own_data": true}');

-- ============================================
-- Sample Data (Optional)
-- ============================================

-- Insert sample branches
INSERT INTO branches (name, code, address, city, state, pincode, phone, email, is_active) VALUES
('Downtown Gym', 'DT001', '123 Main Street', 'Mumbai', 'Maharashtra', '400001', '9876543210', 'downtown@gym.com', TRUE),
('Westside Fitness', 'WS001', '456 West Road', 'Mumbai', 'Maharashtra', '400002', '9876543211', 'westside@gym.com', TRUE);

-- Insert sample membership plans
INSERT INTO membership_plans (name, description, duration, duration_days, category, price, is_active) VALUES
('Basic Monthly', 'Access to gym equipment', 'monthly', 30, 'basic', 1000.00, TRUE),
('Premium Monthly', 'Gym + Group Classes', 'monthly', 30, 'premium', 2000.00, TRUE),
('Basic Quarterly', 'Access to gym equipment - 3 months', 'quarterly', 90, 'basic', 2700.00, TRUE),
('Premium Quarterly', 'Gym + Group Classes - 3 months', 'quarterly', 90, 'premium', 5400.00, TRUE),
('Basic Yearly', 'Access to gym equipment - 12 months', 'yearly', 365, 'basic', 10000.00, TRUE),
('Premium Yearly', 'Gym + Group Classes - 12 months', 'yearly', 365, 'premium', 20000.00, TRUE);

-- ============================================
-- Useful Views (Optional)
-- ============================================

-- View: Active members with membership details
CREATE OR REPLACE VIEW v_active_members AS
SELECT
    u.id,
    u.first_name,
    u.last_name,
    u.email,
    u.phone,
    b.name as branch_name,
    mp.name as plan_name,
    m.start_date,
    m.end_date,
    m.status as membership_status,
    DATEDIFF(m.end_date, CURDATE()) as days_remaining
FROM users u
JOIN memberships m ON u.id = m.user_id
JOIN branches b ON m.branch_id = b.id
JOIN membership_plans mp ON m.plan_id = mp.id
WHERE u.status = 'active' AND m.status = 'active';

-- View: Monthly revenue by branch
CREATE OR REPLACE VIEW v_monthly_revenue AS
SELECT
    b.name as branch_name,
    YEAR(p.payment_date) as year,
    MONTH(p.payment_date) as month,
    COUNT(p.id) as transaction_count,
    SUM(p.amount) as total_revenue
FROM payments p
JOIN memberships m ON p.membership_id = m.id
JOIN branches b ON m.branch_id = b.id
WHERE p.payment_status = 'completed'
GROUP BY b.id, YEAR(p.payment_date), MONTH(p.payment_date)
ORDER BY year DESC, month DESC;

-- ============================================
-- Stored Procedures (Optional)
-- ============================================

DELIMITER //

-- Procedure: Check membership expiry
CREATE PROCEDURE sp_check_expiring_memberships(IN days_threshold INT)
BEGIN
    SELECT
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        m.end_date,
        DATEDIFF(m.end_date, CURDATE()) as days_remaining
    FROM users u
    JOIN memberships m ON u.id = m.user_id
    WHERE m.status = 'active'
    AND DATEDIFF(m.end_date, CURDATE()) <= days_threshold
    AND DATEDIFF(m.end_date, CURDATE()) >= 0
    ORDER BY m.end_date;
END //

DELIMITER ;

-- ============================================
-- Indexes for Performance
-- ============================================

-- Additional composite indexes for common queries
CREATE INDEX idx_user_status_active ON users(status, is_active);
CREATE INDEX idx_membership_dates_status ON memberships(start_date, end_date, status);
CREATE INDEX idx_attendance_user_date ON attendance(user_id, check_in_time);
CREATE INDEX idx_payment_user_date ON payments(user_id, payment_date);

-- ============================================
-- End of Schema
-- ============================================
