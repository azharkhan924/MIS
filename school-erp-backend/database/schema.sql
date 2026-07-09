-- Minha International School ERP — Phase 1 schema
-- MySQL 8+. Hibernate ddl-auto=update will create this automatically in dev,
-- but this file is the canonical reference for manual setup / migrations.

CREATE DATABASE IF NOT EXISTS minha_school_erp;
USE minha_school_erp;

-- ==========================================================
-- users — the single auth root for all 4 roles (ADMIN/TEACHER/STUDENT/PARENT)
-- ==========================================================
CREATE TABLE IF NOT EXISTS users (
    id                     CHAR(36)      NOT NULL PRIMARY KEY,
    username               VARCHAR(50)   NOT NULL,
    email                  VARCHAR(120)  NOT NULL,
    password_hash          VARCHAR(255)  NOT NULL,
    full_name              VARCHAR(150)  NOT NULL,
    role                   VARCHAR(20)   NOT NULL,
    enabled                BOOLEAN       NOT NULL DEFAULT TRUE,
    failed_login_attempts  INT           NOT NULL DEFAULT 0,
    locked_until           DATETIME(6)   NULL,
    created_at             DATETIME(6)   NOT NULL,
    updated_at             DATETIME(6)   NOT NULL,
    UNIQUE KEY uq_users_username (username),
    UNIQUE KEY uq_users_email (email),
    INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- ==========================================================
-- school_classes / sections
-- ==========================================================
CREATE TABLE IF NOT EXISTS school_classes (
    id           CHAR(36)     NOT NULL PRIMARY KEY,
    grade_label  VARCHAR(20)  NOT NULL,
    created_at   DATETIME(6)  NOT NULL,
    updated_at   DATETIME(6)  NOT NULL,
    UNIQUE KEY idx_class_grade (grade_label)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sections (
    id                CHAR(36)     NOT NULL PRIMARY KEY,
    label             VARCHAR(5)   NOT NULL,
    school_class_id   CHAR(36)     NOT NULL,
    class_teacher_id  CHAR(36)     NULL,
    created_at        DATETIME(6)  NOT NULL,
    updated_at        DATETIME(6)  NOT NULL,
    CONSTRAINT fk_section_class FOREIGN KEY (school_class_id) REFERENCES school_classes(id),
    CONSTRAINT uq_class_section UNIQUE (school_class_id, label),
    INDEX idx_section_class (school_class_id)
) ENGINE=InnoDB;

-- ==========================================================
-- teachers / parents — 1:1 extensions of users for role-specific data
-- ==========================================================
CREATE TABLE IF NOT EXISTS teachers (
    id                       CHAR(36)     NOT NULL PRIMARY KEY,
    user_id                  CHAR(36)     NOT NULL,
    employee_no              VARCHAR(30)  NOT NULL,
    subject_specialization   VARCHAR(100) NULL,
    phone_number             VARCHAR(20)  NULL,
    created_at               DATETIME(6)  NOT NULL,
    updated_at               DATETIME(6)  NOT NULL,
    CONSTRAINT fk_teacher_user FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE KEY idx_teacher_user (user_id),
    UNIQUE KEY idx_teacher_employee_no (employee_no)
) ENGINE=InnoDB;

ALTER TABLE sections
    ADD CONSTRAINT fk_section_teacher FOREIGN KEY (class_teacher_id) REFERENCES teachers(id);

CREATE TABLE IF NOT EXISTS parents (
    id            CHAR(36)     NOT NULL PRIMARY KEY,
    user_id       CHAR(36)     NOT NULL,
    phone_number  VARCHAR(20)  NULL,
    created_at    DATETIME(6)  NOT NULL,
    updated_at    DATETIME(6)  NOT NULL,
    CONSTRAINT fk_parent_user FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE KEY idx_parent_user (user_id)
) ENGINE=InnoDB;

-- ==========================================================
-- students
-- ==========================================================
CREATE TABLE IF NOT EXISTS students (
    id               CHAR(36)      NOT NULL PRIMARY KEY,
    admission_no     VARCHAR(30)   NOT NULL,
    full_name        VARCHAR(150)  NOT NULL,
    gender           VARCHAR(10)   NOT NULL,
    dob              DATE          NOT NULL,
    email            VARCHAR(120)  NOT NULL,
    address          VARCHAR(255)  NOT NULL,
    guardian_name    VARCHAR(150)  NOT NULL,
    guardian_phone   VARCHAR(20)   NOT NULL,
    section_id       CHAR(36)      NOT NULL,
    user_id          CHAR(36)      NULL,
    status           VARCHAR(15)   NOT NULL DEFAULT 'ACTIVE',
    attendance_pct   DOUBLE        NOT NULL DEFAULT 100.0,
    joined_on        DATE          NOT NULL,
    created_at       DATETIME(6)   NOT NULL,
    updated_at       DATETIME(6)   NOT NULL,
    CONSTRAINT fk_student_section FOREIGN KEY (section_id) REFERENCES sections(id),
    CONSTRAINT fk_student_user FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE KEY idx_student_admission_no (admission_no),
    UNIQUE KEY idx_student_email (email),
    UNIQUE KEY idx_student_user (user_id),
    INDEX idx_student_section (section_id),
    INDEX idx_student_status (status),
    INDEX idx_student_name (full_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS student_guardians (
    student_id  CHAR(36)  NOT NULL,
    parent_id   CHAR(36)  NOT NULL,
    PRIMARY KEY (student_id, parent_id),
    CONSTRAINT fk_sg_student FOREIGN KEY (student_id) REFERENCES students(id),
    CONSTRAINT fk_sg_parent  FOREIGN KEY (parent_id)  REFERENCES parents(id)
) ENGINE=InnoDB;

-- ==========================================================
-- refresh_tokens — JWT rotation/revocation
-- ==========================================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          CHAR(36)      NOT NULL PRIMARY KEY,
    user_id     CHAR(36)      NOT NULL,
    token_hash  VARCHAR(128)  NOT NULL,
    expires_at  DATETIME(6)   NOT NULL,
    revoked     BOOLEAN       NOT NULL DEFAULT FALSE,
    created_at  DATETIME(6)   NOT NULL,
    CONSTRAINT fk_refresh_token_user FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE KEY idx_refresh_token_hash (token_hash),
    INDEX idx_refresh_token_user (user_id)
) ENGINE=InnoDB;

-- ==========================================================
-- audit_logs
-- ==========================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id              CHAR(36)      NOT NULL PRIMARY KEY,
    actor_username  VARCHAR(50)   NOT NULL,
    action          VARCHAR(50)   NOT NULL,
    entity_type     VARCHAR(50)   NULL,
    entity_id       VARCHAR(64)   NULL,
    details         VARCHAR(500)  NULL,
    ip_address      VARCHAR(45)   NULL,
    created_at      DATETIME(6)   NOT NULL,
    INDEX idx_audit_actor (actor_username),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_created (created_at)
) ENGINE=InnoDB;
