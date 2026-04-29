# 🎓 CampusConnect

A full-stack web application designed to connect college students with campus events. Students can discover events, like, comment, and share updates in real-time. Admins can create and manage events with images and location details.

**Live Features:**
- 📅 Event discovery and filtering by date
- ❤️ Like/unlike events with instant feedback
- 💬 Comment on events in real-time
- 📸 Event images and detailed descriptions
- 🔐 Role-based authentication (User/Admin)
- 📱 Fully responsive design

---

## 📋 Table of Contents

1. [Project Structure](#project-structure)
2. [Tech Stack](#tech-stack)
3. [Installation & Setup](#installation--setup)
4. [Backend Configuration](#backend-configuration)
5. [Frontend Configuration](#frontend-configuration)
6. [API Documentation](#api-documentation)
7. [Database Schema](#database-schema)
8. [Authentication Flow](#authentication-flow)
9. [Running the Application](#running-the-application)
10. [Key Features](#key-features)
11. [Future Enhancements](#future-enhancements)

---

## 📁 Project Structure

```
campusconnect/
├── campusconnect-backend/          # Express.js Backend
│   ├── models/
│   │   └── User.js                 # User & Admin schema
│   ├── routes/
│   │   └── auth.js                 # Authentication routes
│   ├── uploads/                    # Event image storage
│   ├── server.js                   # Main server file
│   ├── package.json
│   ├── .env.example                # Environment variables template
│   └── .env                        # Local environment variables (ignored)
│
├── client/                         # React + Vite Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Navigation bar
│   │   │   └── Navbar.css
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Auth state management
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Landing page
│   │   │   ├── Login.jsx           # Login page
│   │   │   ├── Signup.jsx          # Signup page
│   │   │   ├── EventFeed.jsx       # Events feed with interactions
│   │   │   ├── EventDetails.jsx    # Event detail page
│   │   │   ├── AdminPostForm.jsx   # Admin event creation
│   │   │   └── Events.jsx          # Events page (placeholder)
│   │   ├── assets/
│   │   │   └── campusconnect_logo.png
│   │   ├── App.jsx                 # Main app component
│   │   ├── main.jsx                # React entry point
│   │   └── index.css               # Global styles
│   ├── vite.config.js
│   ├── tailwind.config.cjs
│   ├── package.json
│   └── index.html
│
└── newIdeas.txt                    # Future feature ideas
```

---

## 🛠 Tech Stack

### **Backend**
- **Runtime:** Node.js
- **Framework:** Express.js (v5.1.0)
- **Database:** MongoDB
- **Authentication:** JWT (jsonwebtoken)
- **Password Hashing:** bcryptjs
- **File Upload:** Multer
- **CORS:** enabled for frontend communication
- **Environment:** dotenv

### **Frontend**
- **Library:** React 19.1.0
- **Build Tool:** Vite 7.0.3
- **Styling:** Tailwind CSS 4.1.11
- **HTTP Client:** Axios
- **Animations:** Framer Motion 12.23.6
- **Routing:** React Router v7.6.3
- **Notifications:** React Hot Toast
- **AOS:** Animate On Scroll

---

## 📦 Installation & Setup

### **Prerequisites**
- Node.js (v16+) and npm
- MongoDB (local or cloud instance like MongoDB Atlas)
- Git

### **Step 1: Clone the Repository**
```bash
git clone <repository-url>
cd campusconnect
```

### **Step 2: Backend Setup**

```bash
cd campusconnect-backend

# Install dependencies
npm install

# Create .env file (if not exists)
cp .env.example .env
```

**Update `.env` file:**
```properties
MONGO_URL=mongodb://localhost:27017/campusconnect
JWT_SECRET=your_super_secret_key_here
PORT=5050
```

> **Note:** Replace `MONGO_URL` with your MongoDB Atlas connection string if using cloud database.

```bash
# Start backend server
npm start
```

Server will run on `http://localhost:5050`

### **Step 3: Frontend Setup**

```bash
cd ../client

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

---

## ⚙️ Backend Configuration

### **Environment Variables** (`.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGO_URL` | MongoDB connection string | `mongodb://localhost:27017/campusconnect` |
| `JWT_SECRET` | Secret key for JWT tokens | `supersecretkey` |
| `PORT` | Backend server port | `5050` |

### **File Upload Configuration**

Multer is configured to:
- Save uploads to `/uploads` directory
- Use timestamps for unique filenames: `{timestamp}-{originalname}`
- Accessible via: `http://localhost:5050/uploads/{filename}`

---

## 🔌 Frontend Configuration

### **API Base URL** (Proxy Setup)

In `client/vite.config.js`:
```javascript
server: {
  proxy: {
    '/api': 'http://localhost:5050',
  },
}
```

This allows frontend to make requests to `/api/...` which are proxied to the backend.

### **Axios Configuration** (Implicit)

Frontend makes requests using absolute URLs:
```javascript
axios.post('http://localhost:5050/api/events', data)
```

---

## 🔑 API Documentation

### **Base URL:** `http://localhost:5050/api`

---

### **Authentication Endpoints**

#### **1. User Signup**
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Signup successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

#### **2. User Login**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** Same as signup

---

#### **3. Admin Signup**
```http
POST /api/auth/admin-signup
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "adminpass123"
}
```

**Response:** Returns token and admin user object

---

#### **4. Admin Login**
```http
POST /api/auth/admin-login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "adminpass123"
}
```

---

### **Event Endpoints**

#### **1. Create Event** (Admin Only)
```http
POST /api/events
Authorization: Bearer {token}
Content-Type: multipart/form-data

Form Data:
- title: "Spring Fest 2025"
- description: "Annual spring festival with music and food"
- location: "Campus Ground"
- image: {image_file}
```

**Response:**
```json
{
  "_id": "event_id",
  "title": "Spring Fest 2025",
  "description": "Annual spring festival...",
  "image": "/uploads/1752673805572-spark architect.png",
  "location": "Campus Ground",
  "date": "2025-12-21T10:00:00.000Z",
  "likes": [],
  "comments": []
}
```

**⚠️ Requires Admin Role:** Only users with `role: 'admin'` can create events

---

#### **2. Get All Events**
```http
GET /api/events
```

**Response:**
```json
[
  {
    "_id": "event_id_1",
    "title": "Event 1",
    "description": "Description...",
    "image": "/uploads/...",
    "location": "Location",
    "date": "2025-12-21T10:00:00.000Z",
    "likes": ["user_id_1", "user_id_2"],
    "comments": [
      {
        "user": "user_id",
        "text": "Great event!",
        "timestamp": "2025-12-21T12:00:00.000Z"
      }
    ]
  },
  ...
]
```

**Sorted by:** Most recent events first

---

#### **3. Get Event by ID**
```http
GET /api/events/{id}
```

**Response:** Single event object (same structure as above)

---

#### **4. Like/Unlike Event**
```http
PUT /api/events/{id}/like
Content-Type: application/json

{
  "userId": "user_id"
}
```

**Response:**
```json
{
  "likes": 5
}
```

**Behavior:**
- If user already liked: removes the like (unlike)
- If user hasn't liked: adds the like

---

#### **5. Comment on Event**
```http
POST /api/events/{id}/comment
Content-Type: application/json

{
  "userId": "user_id",
  "text": "Amazing event!"
}
```

**Response:**
```json
[
  {
    "user": "user_id",
    "text": "Amazing event!",
    "timestamp": "2025-12-21T12:30:00.000Z"
  },
  ...
]
```

---

#### **6. Test API**
```http
GET /api/test
```

**Response:**
```json
{
  "message": "API running fine!"
}
```

---

## 💾 Database Schema

### **User Collection**

```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (enum: ['user', 'admin'], default: 'user'),
  createdAt: Date (default: now),
  updatedAt: Date
}
```

### **Event Collection**

```javascript
{
  _id: ObjectId,
  title: String (required),
  description: String (required),
  image: String (path to uploaded file),
  location: String (optional),
  date: Date (default: now),
  likes: [ObjectId] (references to User._id),
  comments: [
    {
      user: ObjectId (reference to User._id),
      text: String,
      timestamp: Date (default: now)
    }
  ]
}
```

---

## 🔐 Authentication Flow

### **JWT Token Structure**

```javascript
// Token payload
{
  id: user_id,
  role: 'user' | 'admin',
  email: user_email,
  iat: timestamp,
  exp: timestamp + 7 days
}
```

### **Protected Routes**

The following endpoints require JWT authentication:

| Endpoint | Required Role | Method |
|----------|---------------|--------|
| `POST /api/events` | Admin | Requires bearer token |
| All others | None | Public access |

### **How It Works**

1. **User/Admin Signup/Login**
   - Backend hashes password using bcryptjs
   - Generates JWT token with user info
   - Token stored in localStorage on client

2. **Making Authenticated Requests**
   - Frontend sends token in Authorization header: `Authorization: Bearer {token}`
   - Backend verifies token using `verifyAdminToken` middleware
   - Only admins can create events

3. **Token Storage**
   - Token stored in `localStorage` as `token`
   - User data stored in `localStorage` as `user`
   - AuthContext manages global auth state

---

## 🚀 Running the Application

### **Terminal 1: Start Backend**
```bash
cd campusconnect-backend
npm start
# Output: 🚀 Server running at http://localhost:5050
```

### **Terminal 2: Start Frontend**
```bash
cd client
npm run dev
# Output: VITE v7.0.3 running at http://localhost:5173/
```

### **Access the Application**
- **Homepage:** `http://localhost:5173`
- **API:** `http://localhost:5050/api`

---

## ✨ Key Features

### **For Users**
- ✅ Sign up and login
- ✅ Browse all campus events
- ✅ Like/unlike events with instant feedback
- ✅ Comment on events
- ✅ View event details (date, location, description)
- ✅ Responsive design on mobile and desktop
- ✅ Real-time interactions with Framer Motion animations

### **For Admins**
- ✅ Admin sign up and login
- ✅ Create new events with image upload
- ✅ Add event description and location
- ✅ View all created events
- ✅ Monitor likes and comments

### **UI/UX Features**
- 🎨 Gradient backgrounds
- ⚡ Smooth animations with AOS
- 🎭 Framer Motion double-tap heart animation
- 📱 Mobile-first responsive design
- 🔔 Toast notifications for feedback
- ✨ Backdrop blur effects with Tailwind CSS

---

## 🔄 Frontend-Backend Connection

### **How They Communicate**

```
┌─────────────────────┐
│     Frontend        │
│   (React + Vite)    │
│   Port: 5173        │
└────────┬────────────┘
         │
         │ HTTP Requests (Axios)
         │ with JWT in headers
         ↓
┌──────────────────────┐
│   Backend            │
│  (Express.js)        │
│   Port: 5050         │
└────────┬─────────────┘
         │
         │ MongoDB queries
         ↓
┌──────────────────────┐
│    MongoDB           │
│   Database           │
└──────────────────────┘
```

### **Request-Response Example**

**Frontend (EventFeed.jsx):**
```javascript
axios.get('http://localhost:5050/api/events', {
  headers: { Authorization: `Bearer ${token}` }
})
.then(res => setEvents(res.data))
```

**Backend (server.js):**
```javascript
app.get('/api/events', async (req, res) => {
  const events = await Event.find().sort({ date: -1 });
  res.json(events);
});
```

---

## 📝 Environment Variables Summary

### **Backend (.env)**
```properties
MONGO_URL=mongodb://localhost:27017/campusconnect
JWT_SECRET=supersecretkey
PORT=5050
```

### **Frontend (vite.config.js)**
```javascript
proxy: {
  '/api': 'http://localhost:5050'
}
```

---

## 🐛 Troubleshooting

### **MongoDB Connection Error**
```
❌ MongoDB connection error
```
**Solution:** Ensure MongoDB is running locally or update `MONGO_URL` in `.env` with a valid connection string

### **CORS Error**
```
❌ Access to XMLHttpRequest blocked by CORS policy
```
**Solution:** Backend CORS is configured for `http://localhost:5173`. Ensure frontend runs on this port.

### **Token Expired**
```
❌ Invalid token
```
**Solution:** Logout and login again. Tokens expire after 7 days.

### **Admin Can't Create Events**
```
❌ Only admins can create events
```
**Solution:** Ensure user is signed up as admin using "Sign up as Admin" option in signup page.

---

## 🔮 Future Enhancements

As noted in `newIdeas.txt`:
- ✨ Event filtering by date
- 🎥 Photo/video storage for events
- 📅 Calendar view of events
- 🔔 Push notifications for new events
- 🎯 Event recommendations
- 🗺️ Map integration for event locations
- 👥 User profile pages
- 🔍 Event search functionality

---

## 📄 License

This project is open source and available under the MIT License.

---

## 👨‍💻 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📧 Support

For issues and support, please open an issue on the GitHub repository.

---

**Made with ❤️ for Campus Connect**
