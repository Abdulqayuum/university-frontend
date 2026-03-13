-- =============================================================================
-- UniManage MySQL application schema
-- Run this AFTER server/sql/001_auth_tables.sql
-- Database: university_erp
-- =============================================================================

USE university_erp;

CREATE TABLE IF NOT EXISTS students (
  id             CHAR(36)      NOT NULL,
  student_id     VARCHAR(100)  NOT NULL,
  name           VARCHAR(255)  NOT NULL,
  email          VARCHAR(255)  NOT NULL,
  department     VARCHAR(255)  NOT NULL,
  program        VARCHAR(255)  NOT NULL,
  semester       INT           NOT NULL,
  status         VARCHAR(50)   NOT NULL DEFAULT 'active',
  fee_status     VARCHAR(50)   NOT NULL DEFAULT 'pending',
  gpa            DECIMAL(4,2)  NOT NULL DEFAULT 0.00,
  attendance     DECIMAL(5,2)  NOT NULL DEFAULT 0.00,
  enrolled_date  DATE          NOT NULL,
  created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_students_student_id (student_id),
  UNIQUE KEY uq_students_email (email),
  KEY idx_students_department (department),
  KEY idx_students_status (status),
  KEY idx_students_fee_status (fee_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS employees (
  id           CHAR(36)      NOT NULL,
  emp_id       VARCHAR(100)  NOT NULL,
  name         VARCHAR(255)  NOT NULL,
  email        VARCHAR(255)  NOT NULL,
  department   VARCHAR(255)  NOT NULL,
  designation  VARCHAR(255)  NOT NULL,
  type         VARCHAR(50)   NOT NULL DEFAULT 'permanent',
  status       VARCHAR(50)   NOT NULL DEFAULT 'active',
  gender       VARCHAR(50)   NULL,
  salary       DECIMAL(12,2) NULL,
  phone        VARCHAR(50)   NULL,
  avatar       TEXT          NULL,
  join_date    DATE          NOT NULL,
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_employees_emp_id (emp_id),
  UNIQUE KEY uq_employees_email (email),
  KEY idx_employees_department (department),
  KEY idx_employees_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leave_requests (
  id          CHAR(36)      NOT NULL,
  emp_id      VARCHAR(100)  NOT NULL,
  emp_name    VARCHAR(255)  NOT NULL,
  department  VARCHAR(255)  NOT NULL,
  leave_type  VARCHAR(100)  NOT NULL,
  from_date   DATE          NOT NULL,
  to_date     DATE          NOT NULL,
  days        INT           NOT NULL,
  status      VARCHAR(50)   NOT NULL DEFAULT 'pending',
  applied_on  DATE          NOT NULL,
  avatar      TEXT          NULL,
  reason      TEXT          NULL,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_leave_emp_id (emp_id),
  KEY idx_leave_status (status),
  KEY idx_leave_department (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS applications (
  id              CHAR(36)      NOT NULL,
  application_no  VARCHAR(100)  NOT NULL,
  applicant_name  VARCHAR(255)  NOT NULL,
  email           VARCHAR(255)  NOT NULL,
  program         VARCHAR(255)  NOT NULL,
  score           INT           NOT NULL,
  doc_status      VARCHAR(50)   NOT NULL DEFAULT 'pending',
  status          VARCHAR(50)   NOT NULL DEFAULT 'applied',
  applied_date    DATE          NOT NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_applications_no (application_no),
  KEY idx_applications_program (program),
  KEY idx_applications_status (status),
  KEY idx_applications_doc_status (doc_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS attendance_courses (
  id               CHAR(36)      NOT NULL,
  code             VARCHAR(100)  NOT NULL,
  title            VARCHAR(255)  NOT NULL,
  faculty          VARCHAR(255)  NOT NULL,
  section          VARCHAR(20)   NOT NULL DEFAULT 'A',
  enrolled         INT           NOT NULL DEFAULT 0,
  avg_attend       DECIMAL(5,2)  NOT NULL DEFAULT 0.00,
  below_threshold  INT           NOT NULL DEFAULT 0,
  created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_attendance_courses_code (code),
  KEY idx_attendance_courses_faculty (faculty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS attendance_records (
  id          CHAR(36)      NOT NULL,
  student_id  VARCHAR(100)  NOT NULL,
  name        VARCHAR(255)  NOT NULL,
  course      VARCHAR(100)  NOT NULL,
  faculty     VARCHAR(255)  NOT NULL,
  total       INT           NOT NULL DEFAULT 0,
  attended    INT           NOT NULL DEFAULT 0,
  pct         DECIMAL(5,2)  NOT NULL DEFAULT 0.00,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_attendance_records_student_id (student_id),
  KEY idx_attendance_records_course (course),
  KEY idx_attendance_records_faculty (faculty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS books (
  id                CHAR(36)      NOT NULL,
  isbn              VARCHAR(50)   NOT NULL,
  title             VARCHAR(255)  NOT NULL,
  author            VARCHAR(255)  NOT NULL,
  category          VARCHAR(255)  NOT NULL,
  publisher         VARCHAR(255)  NULL,
  edition           VARCHAR(100)  NULL,
  year              INT           NULL,
  total_copies      INT           NOT NULL DEFAULT 1,
  available_copies  INT           NOT NULL DEFAULT 1,
  rating            DECIMAL(3,1)  NOT NULL DEFAULT 0.0,
  cover_color       VARCHAR(50)   NULL,
  location          VARCHAR(255)  NULL,
  description       TEXT          NULL,
  created_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_books_isbn (isbn),
  KEY idx_books_category (category),
  KEY idx_books_title (title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS issue_records (
  id            CHAR(36)      NOT NULL,
  book_id       CHAR(36)      NOT NULL,
  book_title    VARCHAR(255)  NOT NULL,
  student_id    VARCHAR(100)  NOT NULL,
  student_name  VARCHAR(255)  NOT NULL,
  department    VARCHAR(255)  NOT NULL,
  issue_date    DATE          NOT NULL,
  due_date      DATE          NOT NULL,
  return_date   DATE          NULL,
  status        VARCHAR(50)   NOT NULL DEFAULT 'issued',
  fine_amount   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  fine_paid     TINYINT(1)    NOT NULL DEFAULT 0,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_issue_book_id (book_id),
  KEY idx_issue_student_id (student_id),
  KEY idx_issue_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invoices (
  id          CHAR(36)      NOT NULL,
  invoice_no  VARCHAR(100)  NOT NULL,
  student     VARCHAR(255)  NOT NULL,
  student_id  VARCHAR(100)  NOT NULL,
  program     VARCHAR(255)  NOT NULL,
  semester    VARCHAR(100)  NOT NULL,
  amount      DECIMAL(12,2) NOT NULL,
  paid        DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  due         DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  due_date    DATE          NOT NULL,
  status      VARCHAR(50)   NOT NULL DEFAULT 'pending',
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_invoices_invoice_no (invoice_no),
  KEY idx_invoices_student_id (student_id),
  KEY idx_invoices_status (status),
  KEY idx_invoices_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS exam_schedule (
  id         CHAR(36)      NOT NULL,
  title      VARCHAR(255)  NOT NULL,
  course     VARCHAR(100)  NOT NULL,
  type       VARCHAR(50)   NOT NULL DEFAULT 'Final',
  exam_date  DATE          NOT NULL,
  time       VARCHAR(50)   NOT NULL,
  room       VARCHAR(100)  NOT NULL,
  status     VARCHAR(50)   NOT NULL DEFAULT 'scheduled',
  created_at DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_exam_schedule_course (course),
  KEY idx_exam_schedule_exam_date (exam_date),
  KEY idx_exam_schedule_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS exam_results (
  id          CHAR(36)      NOT NULL,
  student     VARCHAR(255)  NOT NULL,
  student_id  VARCHAR(100)  NOT NULL,
  course      VARCHAR(100)  NOT NULL,
  internal    INT           NOT NULL DEFAULT 0,
  midterm     INT           NOT NULL DEFAULT 0,
  final       INT           NULL,
  total       INT           NULL,
  grade       VARCHAR(20)   NULL,
  status      VARCHAR(50)   NOT NULL DEFAULT 'pending',
  owner_id    VARCHAR(100)  NULL,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_exam_results_student_id (student_id),
  KEY idx_exam_results_course (course),
  KEY idx_exam_results_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS timetable (
  id         CHAR(36)      NOT NULL,
  title      VARCHAR(255)  NOT NULL,
  course     VARCHAR(100)  NOT NULL,
  type       VARCHAR(50)   NOT NULL DEFAULT 'Lecture',
  day        VARCHAR(20)   NOT NULL,
  time       VARCHAR(50)   NOT NULL,
  room       VARCHAR(100)  NOT NULL,
  faculty    VARCHAR(255)  NOT NULL,
  students   INT           NOT NULL DEFAULT 0,
  created_at DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_timetable_day (day),
  KEY idx_timetable_faculty (faculty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS hostel_rooms (
  id         CHAR(36)      NOT NULL,
  room_no    VARCHAR(50)   NOT NULL,
  block      VARCHAR(100)  NOT NULL,
  floor      INT           NOT NULL,
  type       VARCHAR(50)   NOT NULL DEFAULT 'double',
  capacity   INT           NOT NULL DEFAULT 2,
  status     VARCHAR(50)   NOT NULL DEFAULT 'vacant',
  created_at DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_hostel_room_block (room_no, block),
  KEY idx_hostel_rooms_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS hostel_assignments (
  id            CHAR(36)      NOT NULL,
  student_id    VARCHAR(100)  NOT NULL,
  student_name  VARCHAR(255)  NOT NULL,
  room_no       VARCHAR(50)   NOT NULL,
  block         VARCHAR(100)  NOT NULL,
  floor         INT           NOT NULL,
  department    VARCHAR(255)  NOT NULL,
  contact       VARCHAR(100)  NULL,
  check_in      DATE          NOT NULL,
  check_out     DATE          NULL,
  status        VARCHAR(50)   NOT NULL DEFAULT 'active',
  fee_status    VARCHAR(50)   NOT NULL DEFAULT 'pending',
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_hostel_assignments_student_id (student_id),
  KEY idx_hostel_assignments_status (status),
  KEY idx_hostel_assignments_block (block)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS transport_routes (
  id              CHAR(36)      NOT NULL,
  route_no        VARCHAR(50)   NOT NULL,
  name            VARCHAR(255)  NOT NULL,
  driver          VARCHAR(255)  NOT NULL,
  driver_phone    VARCHAR(50)   NULL,
  vehicle         VARCHAR(255)  NOT NULL,
  plate_no        VARCHAR(100)  NOT NULL,
  capacity        INT           NOT NULL,
  enrolled        INT           NOT NULL DEFAULT 0,
  departure_time  VARCHAR(50)   NOT NULL,
  return_time     VARCHAR(50)   NOT NULL,
  distance        VARCHAR(100)  NULL,
  fee_per_month   DECIMAL(10,2) NULL,
  status          VARCHAR(50)   NOT NULL DEFAULT 'active',
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_transport_route_no (route_no),
  KEY idx_transport_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
