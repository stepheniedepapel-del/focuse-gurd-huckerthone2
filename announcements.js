const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '..', 'database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    return;
  }
  console.log('Connected to SQLite database');
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Create tables
const createTables = `
-- Users table (Admin, Teachers, Staff)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin', 'teacher', 'staff', 'parent')),
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Staff/Teachers table
CREATE TABLE IF NOT EXISTS staff (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT,
  bio TEXT,
  qualifications TEXT,
  join_date DATE,
  avatar TEXT,
  email TEXT,
  phone TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Programs/Education levels
CREATE TABLE IF NOT EXISTS programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  age_range TEXT,
  duration TEXT,
  curriculum TEXT,
  image TEXT,
  features TEXT, -- JSON array
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Classes/Grades
CREATE TABLE IF NOT EXISTS classes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  program_id INTEGER,
  teacher_id INTEGER,
  room_number TEXT,
  capacity INTEGER DEFAULT 30,
  schedule TEXT, -- JSON
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE SET NULL,
  FOREIGN KEY (teacher_id) REFERENCES staff(id) ON DELETE SET NULL
);

-- Timetable/Schedule
CREATE TABLE IF NOT EXISTS timetable (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  class_id INTEGER,
  subject TEXT NOT NULL,
  teacher_id INTEGER,
  day_of_week INTEGER NOT NULL CHECK(day_of_week BETWEEN 0 AND 6),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  room TEXT,
  semester TEXT,
  academic_year TEXT,
  is_active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (teacher_id) REFERENCES staff(id) ON DELETE SET NULL
);

-- Students
CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT CHECK(gender IN ('male', 'female', 'other')),
  class_id INTEGER,
  parent_name TEXT,
  parent_phone TEXT,
  parent_email TEXT,
  address TEXT,
  admission_date DATE,
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'graduated', 'transferred')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL
);

-- Admissions/Applications
CREATE TABLE IF NOT EXISTS admissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id TEXT UNIQUE NOT NULL,
  student_name TEXT NOT NULL,
  parent_name TEXT NOT NULL,
  parent_email TEXT NOT NULL,
  parent_phone TEXT NOT NULL,
  program_id INTEGER,
  previous_school TEXT,
  date_of_birth DATE,
  gender TEXT,
  address TEXT,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'reviewing', 'accepted', 'rejected', 'waitlisted')),
  notes TEXT,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  reviewed_at DATETIME,
  reviewed_by INTEGER,
  FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE SET NULL,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Gallery/Images
CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  category TEXT,
  is_featured BOOLEAN DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Announcements/News
CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT,
  is_pinned BOOLEAN DEFAULT 0,
  is_active BOOLEAN DEFAULT 1,
  published_at DATETIME,
  expires_at DATETIME,
  created_by INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Contact Messages
CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT 0,
  replied_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- School Settings
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  description TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Activity Log
CREATE TABLE IF NOT EXISTS activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id INTEGER,
  details TEXT,
  ip_address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
`;

db.exec(createTables, async (err) => {
  if (err) {
    console.error('Error creating tables:', err);
    return;
  }
  console.log('All tables created successfully');

  // Insert default admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);

  db.run(
    `INSERT OR IGNORE INTO users (username, email, password, role, full_name) 
     VALUES (?, ?, ?, ?, ?)`,
    ['admin', 'admin@brilliantangel.academy', hashedPassword, 'admin', 'System Administrator'],
    function(err) {
      if (err) {
        console.error('Error creating admin:', err);
      } else {
        console.log('Default admin created (username: admin, password: admin123)');
      }
    }
  );

  // Insert default settings
  const defaultSettings = [
    ['school_name', 'Brilliant Angel Academy', 'School Name'],
    ['school_tagline', 'Excellence in Education', 'School Tagline'],
    ['school_address', '123 Education Street, Academic City', 'School Address'],
    ['school_phone', '+1 (555) 123-4567', 'School Phone'],
    ['school_email', 'info@brilliantangel.academy', 'School Email'],
    ['school_website', 'www.brilliantangel.academy', 'School Website'],
    ['admission_open', 'true', 'Admission Status'],
    ['academic_year', '2025-2026', 'Current Academic Year']
  ];

  const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value, description) VALUES (?, ?, ?)');
  defaultSettings.forEach(([key, value, desc]) => {
    insertSetting.run(key, value, desc);
  });
  insertSetting.finalize();
  console.log('Default settings inserted');

  // Insert sample programs
  const programs = [
    ['Early Childhood', 'Nurturing foundation for ages 3-5 with play-based learning', '3-5 years', '2 years', 'Montessori-based curriculum', JSON.stringify(['Play-based Learning', 'Motor Skills', 'Social Development', 'Creative Arts'])],
    ['Primary School', 'Building strong academic foundations for grades 1-6', '6-12 years', '6 years', 'Competency-based curriculum', JSON.stringify(['Core Subjects', 'STEM Education', 'Sports & Arts', 'Character Building'])],
    ['Junior Secondary', 'Preparing students for higher education grades 7-9', '12-15 years', '3 years', 'Integrated curriculum', JSON.stringify(['Advanced Sciences', 'Technology', 'Leadership', 'Career Guidance'])],
    ['Senior Secondary', 'College preparatory program for grades 10-12', '15-18 years', '3 years', 'Advanced Placement', JSON.stringify(['AP Courses', 'University Prep', 'Internships', 'Research Projects'])]
  ];

  const insertProgram = db.prepare(`INSERT OR IGNORE INTO programs (name, description, age_range, duration, curriculum, features) 
    VALUES (?, ?, ?, ?, ?, ?)`);
  programs.forEach(p => insertProgram.run(p));
  insertProgram.finalize();
  console.log('Sample programs inserted');

  // Insert sample staff
  const staff = [
    [null, 'Dr. Sarah Johnson', 'Principal', 'Administration', 'Ph.D. in Educational Leadership with 20 years experience', 'Ph.D. Education, M.Ed. Administration', '2015-01-15', 'sarah.johnson@brilliantangel.academy', '+1 (555) 100-0001'],
    [null, 'Prof. Michael Chen', 'Vice Principal', 'Administration', 'Expert in curriculum development and student affairs', 'M.Ed. Curriculum Design, B.Ed.', '2016-06-01', 'michael.chen@brilliantangel.academy', '+1 (555) 100-0002'],
    [null, 'Mrs. Emily Rodriguez', 'Head of Primary', 'Primary Education', 'Specialist in early childhood literacy and numeracy', 'M.Ed. Early Childhood, B.A. Education', '2017-08-20', 'emily.rodriguez@brilliantangel.academy', '+1 (555) 100-0003'],
    [null, 'Mr. James Wilson', 'Mathematics Coordinator', 'Mathematics', 'Award-winning mathematics educator and olympiad coach', 'M.Sc. Mathematics, B.Ed.', '2018-01-10', 'james.wilson@brilliantangel.academy', '+1 (555) 100-0004'],
    [null, 'Ms. Aisha Patel', 'Science Coordinator', 'Sciences', 'Passionate about hands-on science education and STEM', 'M.Sc. Biology, B.Ed.', '2019-03-15', 'aisha.patel@brilliantangel.academy', '+1 (555) 100-0005'],
    [null, 'Mr. David Thompson', 'Sports Director', 'Sports', 'Former professional athlete promoting healthy lifestyles', 'B.Sc. Sports Science, Coaching Cert', '2017-05-01', 'david.thompson@brilliantangel.academy', '+1 (555) 100-0006']
  ];

  const insertStaff = db.prepare(`INSERT OR IGNORE INTO staff (user_id, full_name, role, department, bio, qualifications, join_date, email, phone) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  staff.forEach(s => insertStaff.run(s));
  insertStaff.finalize();
  console.log('Sample staff inserted');

  // Insert sample announcements
  const announcements = [
    ['Welcome to New Academic Year 2025-2026', 'We are excited to welcome all students back for another year of excellence and growth.', 'general', 1, 1],
    ['Admission Open for 2025-2026', 'Applications are now being accepted for all programs. Limited seats available.', 'admission', 1, 1],
    ['Parent-Teacher Conference', 'Join us on June 15th for our quarterly parent-teacher meetings.', 'event', 0, 1]
  ];

  const insertAnnouncement = db.prepare(`INSERT OR IGNORE INTO announcements (title, content, category, is_pinned, is_active) 
    VALUES (?, ?, ?, ?, ?)`);
  announcements.forEach(a => insertAnnouncement.run(a));
  insertAnnouncement.finalize();
  console.log('Sample announcements inserted');

  console.log('\nDatabase initialization complete!');
  console.log('Admin Login: admin / admin123');
  console.log('Please change the default password after first login!\n');

  db.close();
});
