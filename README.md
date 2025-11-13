# User Management System

A full-stack user management application with JWT authentication, role-based access control, and a responsive frontend.

## 🚀 Features

- ✅ User authentication (Login/Register)
- ✅ JWT token-based authorization
- ✅ Role-based access control (Admin/User)
- ✅ CRUD operations for users (Admin only)
- ✅ Responsive modern UI
- ✅ MongoDB database
- ✅ Password hashing with bcrypt
- ✅ RESTful API

## 📁 Project Structure

```
user_management/
├── src/
│   ├── config/              # Configuration files
│   │   └── db.js            # Database connection
│   ├── models/              # Database models
│   │   └── user.model.js    # User schema
│   ├── controllers/         # Business logic
│   │   ├── auth.controller.js
│   │   └── user.controller.js
│   ├── middleware/          # Custom middleware
│   │   ├── auth.js          # JWT verification
│   │   └── isAdmin.js       # Admin authorization
│   ├── routes/              # API routes
│   │   ├── auth.routes.js
│   │   └── user.routes.js
│   └── utils/               # Helper functions
│       └── token.js         # JWT token generation
├── public/                  # Frontend files
│   ├── css/
│   ├── js/
│   ├── index.html          # Login page
│   ├── register.html       # Registration page
│   └── dashboard.html      # User dashboard
├── server.js               # Entry point
├── .env                    # Environment variables
├── .gitignore
├── package.json
└── README.md
```

## 🛠️ Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account or local MongoDB
- Git (optional)

### Setup Steps

1. **Clone the repository** (or download)
   ```bash
   git clone <your-repo-url>
   cd user_management
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   MONGO_URI=your_mongodb_connection_string
   PORT=5000
   JWT_SECRET=your_secret_key_here
   JWT_EXPIRES_IN=15m
   ```

4. **Start the server**
   ```bash
   node server.js
   ```

   Or with auto-restart (development):
   ```bash
   npx nodemon server.js
   ```

5. **Open in browser**
   ```
   http://localhost:5000
   ```

## 🔐 Default Admin Account

After first run, an admin account is automatically created:

- **Email:** `admin@system.com`
- **Password:** `admin123`

⚠️ **Important:** Change the default admin password after first login!

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/auth/register` | Register new user | Public |
| POST | `/auth/login` | Login user | Public |

### Users

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/users` | Get all users | Public |
| POST | `/add` | Create user | Admin |
| PUT | `/update/:id` | Update user | Admin |
| DELETE | `/delete/:id` | Delete user | Admin |

## 🧪 Testing the Application

### 1. Register a New User
- Go to register page
- Fill in name, email, password
- You'll be logged in automatically

### 2. Login as Admin
- Email: `admin@system.com`
- Password: `admin123`
- Access admin features (Add/Edit/Delete users)

### 3. Test CRUD Operations (Admin only)
- Click "Add User" to create users
- Click "Edit" on any user to modify
- Click "Delete" to remove users

## 🔒 Security Features

- ✅ Passwords hashed with bcrypt (10 salt rounds)
- ✅ JWT token expiration (configurable)
- ✅ Protected routes with middleware
- ✅ Role-based authorization
- ✅ Input validation
- ✅ Secure HTTP headers with CORS

## 📱 Responsive Design

The application is fully responsive and works on:
- 📱 Mobile devices (320px+)
- 📱 Tablets (768px+)
- 💻 Desktops (1024px+)

## 🛡️ Session Management

Default session duration: **15 minutes**

To change, edit `JWT_EXPIRES_IN` in `.env`:
```env
JWT_EXPIRES_IN=1h    # 1 hour
JWT_EXPIRES_IN=24h   # 24 hours
JWT_EXPIRES_IN=7d    # 7 days
```

## 🧹 Cleanup Old Files

After reorganization, you can safely delete these root-level files:
- `db.js`
- `user.model.js`
- `auth.controller.js`
- `controller.js`
- `auth.js`
- `isAdmin.js`
- `token.js`
- `route.js`

They've been moved to the `src/` directory.

## 📦 Dependencies

```json
{
  "express": "^5.1.0",
  "mongoose": "^8.19.3",
  "bcryptjs": "^3.0.3",
  "jsonwebtoken": "^9.0.2",
  "cors": "^2.8.5",
  "dotenv": "^17.2.3"
}
```

## 🐛 Troubleshooting

### Server won't start
- Check if MongoDB connection string is correct
- Verify `.env` file exists and has all variables
- Ensure port 5000 is not in use

### Can't login
- Clear browser localStorage: `localStorage.clear()`
- Check MongoDB is running
- Verify JWT_SECRET is set

### Admin features not showing
- Logout and login again
- Clear localStorage and re-login
- Check user role in database

## 🚀 Deployment

### Deploy to Heroku/Render/Railway
1. Set environment variables on platform
2. Ensure MongoDB connection string is set
3. Deploy from GitHub repository

## 📄 License

ISC

## 👨‍💻 Author

Created as part of Node.js + MongoDB learning project

---

**Need help?** Check the code comments or open an issue!
