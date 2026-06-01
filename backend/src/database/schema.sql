-- Fire Extinguisher Management System - MySQL Schema

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS service_requests;
DROP TABLE IF EXISTS inspections;
DROP TABLE IF EXISTS fire_extinguishers;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
    id CHAR(36) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('ADMIN', 'INSPECTOR', 'CUSTOMER_SERVICE_OFFICER') NOT NULL DEFAULT 'CUSTOMER_SERVICE_OFFICER',
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE customers (
    id CHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    contact_person VARCHAR(255),
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE fire_extinguishers (
    id CHAR(36) NOT NULL,
    customer_id CHAR(36) NULL,
    extinguisher_code VARCHAR(50) NOT NULL,
    extinguisher_type VARCHAR(100) NOT NULL,
    capacity VARCHAR(50) NOT NULL,
    location VARCHAR(255),
    manufacture_date DATE,
    installation_date DATE,
    expiry_date DATE NOT NULL,
    status ENUM('ACTIVE', 'EXPIRING_SOON', 'EXPIRED', 'UNDER_MAINTENANCE', 'DECOMMISSIONED') DEFAULT 'ACTIVE',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_extinguisher_code (extinguisher_code),
    KEY idx_fe_customer (customer_id),
    CONSTRAINT fk_fe_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE inspections (
    id CHAR(36) NOT NULL,
    extinguisher_id CHAR(36) NOT NULL,
    inspector_id CHAR(36) NULL,
    inspection_date DATE NOT NULL,
    result ENUM('PASS', 'FAIL', 'NEEDS_SERVICE', 'PENDING') NOT NULL DEFAULT 'PENDING',
    notes TEXT,
    next_inspection_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_insp_extinguisher (extinguisher_id),
    KEY idx_insp_inspector (inspector_id),
    CONSTRAINT fk_insp_extinguisher FOREIGN KEY (extinguisher_id) REFERENCES fire_extinguishers(id) ON DELETE CASCADE,
    CONSTRAINT fk_insp_inspector FOREIGN KEY (inspector_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE service_requests (
    id CHAR(36) NOT NULL,
    customer_id CHAR(36) NULL,
    extinguisher_id CHAR(36) NULL,
    requested_by CHAR(36) NULL,
    assigned_to CHAR(36) NULL,
    status ENUM('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED') DEFAULT 'OPEN',
    priority ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT') DEFAULT 'MEDIUM',
    description TEXT NOT NULL,
    resolution_notes TEXT,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_sr_customer (customer_id),
    KEY idx_sr_extinguisher (extinguisher_id),
    CONSTRAINT fk_sr_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
    CONSTRAINT fk_sr_extinguisher FOREIGN KEY (extinguisher_id) REFERENCES fire_extinguishers(id) ON DELETE SET NULL,
    CONSTRAINT fk_sr_requested_by FOREIGN KEY (requested_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_sr_assigned_to FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE notifications (
    id CHAR(36) NOT NULL,
    user_id CHAR(36) NULL,
    extinguisher_id CHAR(36) NULL,
    notification_type ENUM('EXPIRY_WARNING', 'EXPIRED', 'INSPECTION_DUE', 'SERVICE_UPDATE', 'SYSTEM') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_notif_user (user_id),
    KEY idx_notif_extinguisher (extinguisher_id),
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_notif_extinguisher FOREIGN KEY (extinguisher_id) REFERENCES fire_extinguishers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_logs (
    id CHAR(36) NOT NULL,
    user_id CHAR(36) NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id CHAR(36) NULL,
    details JSON,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_audit_user (user_id),
    KEY idx_audit_created (created_at),
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_extinguishers_status ON fire_extinguishers(status);
CREATE INDEX idx_extinguishers_expiry ON fire_extinguishers(expiry_date);
CREATE INDEX idx_inspections_date ON inspections(inspection_date);
CREATE INDEX idx_service_requests_status ON service_requests(status);
CREATE INDEX idx_notifications_read ON notifications(is_read);
