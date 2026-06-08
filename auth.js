# Brilliant Angel Academy - Full Stack School Management System

A complete full-stack web application for Brilliant Angel Academy with integrated backend API, database, and admin dashboard.

## Features

### Public Website
- **Responsive Design** - Works on all devices
- **Dynamic Content** - Programs, staff, and gallery load from database
- **Online Admission** - Submit applications directly
- **Contact Form** - Send messages to the school
- **Announcements** - Pinned announcements bar
- **Social Media Links** - Connect with the school

### Admin Dashboard
- **Authentication** - JWT-based secure login
- **Dashboard Overview** - Real-time statistics and recent activity
- **Timetable Management** - FocusGuard Auto-Schedule system
  - Manual entry with conflict detection
  - Auto-generate schedules for classes
  - Teacher availability checking
- **Admissions Management** - Review and process applications
- **Staff Management** - Add, edit, remove staff members
- **Program Management** - Manage educational programs
- **Announcements** - Publish and manage school announcements
- **Gallery Management** - Manage photo gallery
- **Messages** - View and respond to contact messages
- **Settings** - Update school information dynamically

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, Rate Limiting

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Initialize Database
```bash
npm run init-db
```

### 3. Start Server
```bash
npm start
```

### 4. Access Application
- **Website**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin
- **API**: http://localhost:3000/api

### Default Login
- **Username**: `admin`
- **Password**: `admin123`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Register new user (admin)
- `GET /api/auth/me` - Get current user

### Staff
- `GET /api/staff` - List all staff
- `POST /api/staff` - Add staff member
- `PUT /api/staff/:id` - Update staff
- `DELETE /api/staff/:id` - Remove staff

### Programs
- `GET /api/programs` - List all programs
- `POST /api/programs` - Create program
- `PUT /api/programs/:id` - Update program
- `DELETE /api/programs/:id` - Delete program

### Timetable (FocusGuard Auto-Schedule)
- `GET /api/timetable` - Get timetable entries
- `POST /api/timetable` - Add timetable entry (with conflict detection)
- `POST /api/timetable/auto-generate` - Auto-generate schedule
- `PUT /api/timetable/:id` - Update entry
- `DELETE /api/timetable/:id` - Remove entry

### Admissions
- `POST /api/admissions/apply` - Submit application (public)
- `GET /api/admissions` - List applications (admin)
- `GET /api/admissions/track/:id` - Track application (public)
- `PUT /api/admissions/:id/status` - Update status (admin)

### Contact
- `POST /api/contact` - Submit message (public)
- `GET /api/contact` - List messages (admin)
- `PUT /api/contact/:id/read` - Mark as read (admin)

### Announcements
- `GET /api/announcements` - List announcements (public)
- `POST /api/announcements` - Create announcement (admin)
- `PUT /api/announcements/:id` - Update (admin)
- `DELETE /api/announcements/:id` - Delete (admin)

### Gallery
- `GET /api/gallery` - List gallery items (public)
- `POST /api/gallery` - Add item (admin)
- `PUT /api/gallery/:id` - Update (admin)
- `DELETE /api/gallery/:id` - Delete (admin)

### Settings
- `GET /api/settings` - Get all settings (public)
- `PUT /api/settings` - Bulk update (admin)
- `PUT /api/settings/:key` - Update single setting (admin)

### Dashboard
- `GET /api/dashboard/stats` - Get statistics (admin)
- `GET /api/dashboard/activities` - Activity logs (admin)

## Database Schema

The system uses SQLite with the following tables:
- **users** - Admin, teachers, staff accounts
- **staff** - Staff/teacher profiles
- **programs** - Educational programs
- **classes** - Class/grade information
- **timetable** - Schedule entries (FocusGuard)
- **students** - Student records
- **admissions** - Application submissions
- **gallery** - Photo gallery items
- **announcements** - School announcements
- **contacts** - Contact form submissions
- **settings** - School configuration
- **activity_logs** - Audit trail

## Security Features

- JWT Authentication with 24h expiry
- Password hashing with bcrypt
- Rate limiting (100 requests per 15 minutes)
- Helmet.js security headers
- CORS protection
- Role-based access control (RBAC)
- Input validation
- SQL injection prevention (parameterized queries)

## File Structure

```
brilliant-angel-academy/
├── server.js              # Main server entry
├── package.json           # Dependencies
├── .env                   # Environment variables
├── .env.example           # Example environment file
├── db.js                  # Database connection
├── scripts/
│   └── init-db.js         # Database initialization
├── middleware/
│   ├── auth.js            # Authentication middleware
│   └── validation.js      # Request validation
├── routes/
│   ├── auth.js            # Auth routes
│   ├── staff.js           # Staff routes
│   ├── programs.js        # Program routes
│   ├── timetable.js       # Timetable routes (FocusGuard)
│   ├── admissions.js      # Admission routes
│   ├── contact.js         # Contact routes
│   ├── announcements.js   # Announcement routes
│   ├── settings.js        # Settings routes
│   ├── gallery.js         # Gallery routes
│   └── dashboard.js       # Dashboard stats routes
└── public/
    ├── index.html         # Public website
    └── admin.html         # Admin dashboard
```

## Development

```bash
# Run in development mode with auto-reload
npm run dev

# Initialize fresh database
npm run init-db
```

## Production Deployment

1. Update `.env` with production values
2. Change `JWT_SECRET` to a secure random string
3. Set `NODE_ENV=production`
4. Use a process manager like PM2:
```bash
npm install -g pm2
pm2 start server.js --name "brilliant-angel"
```

## License

MIT License - Brilliant Angel Academy
