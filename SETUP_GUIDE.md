# Skin Health AI - Setup Guide

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally on port 27017)
- Git

### 1. Database Setup

**Install MongoDB:**
- Download and install MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
- Start MongoDB service
- Default connection: `mongodb://127.0.0.1:27017/skinai`

**Alternative - Use MongoDB Atlas (Cloud):**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Get connection string
4. Update `backend/server.js` with your Atlas connection string

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start the backend server
npm start
```

**Backend will run on:** `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

**Frontend will run on:** `http://localhost:5173`

## 🔧 Configuration

### Environment Variables (Optional)

Create a `.env` file in the backend directory:

```env
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-in-production
MONGODB_URI=mongodb://127.0.0.1:27017/skinai
PORT=5000
```

### Google OAuth Setup (Optional)

For production Google OAuth:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized origins: `http://localhost:5173`
6. Update frontend with your Google Client ID

## 🧪 Testing the Application

### 1. Test Registration
- Go to `http://localhost:5173`
- Click "Sign up here"
- Fill in the registration form
- Should redirect to home page after successful registration

### 2. Test Login
- Use the credentials you just created
- Should redirect to home page after successful login

### 3. Test Google Sign-in
- Click "Continue with Google" button
- Currently uses mock data for testing
- Should redirect to home page

### 4. Test Features
- **Home Page**: Navigate between different sections
- **Detection Page**: Upload an image for analysis
- **Profile Page**: Edit profile information
- **Settings Page**: Toggle dark mode, change language

## 🐛 Troubleshooting

### Common Issues:

**1. MongoDB Connection Error**
```
❌ MongoDB connection error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Make sure MongoDB is running on your system

**2. Registration Failed**
```
❌ Registration failed
```
**Solution:** Check if MongoDB is connected and backend is running

**3. CORS Error**
```
Access to XMLHttpRequest at 'http://localhost:5000' from origin 'http://localhost:5173' has been blocked by CORS policy
```
**Solution:** Backend CORS is configured for `http://localhost:5173`, make sure frontend runs on this port

**4. Port Already in Use**
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Kill the process using port 5000 or change the port in `backend/server.js`

### Debug Mode

Enable debug logging by setting environment variable:
```bash
NODE_ENV=development
```

This will show detailed error messages in the console.

## 📁 Project Structure

```
skin-ai-app/
├── backend/
│   ├── models/
│   │   └── User.js          # User database model
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   └── ai.js            # AI analysis routes
│   ├── uploads/             # File uploads directory
│   ├── server.js            # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx    # Login page
│   │   │   ├── Register.jsx # Registration page
│   │   │   ├── Home.jsx     # Main dashboard
│   │   │   ├── Detection.jsx # Image analysis page
│   │   │   ├── Profile.jsx  # User profile page
│   │   │   └── Settings.jsx # Settings page
│   │   ├── App.jsx          # Main app component
│   │   └── index.css        # Global styles
│   └── package.json
└── SETUP_GUIDE.md          # This file
```

## 🔐 Security Notes

- Change JWT secret in production
- Use environment variables for sensitive data
- Implement rate limiting for production
- Add input validation and sanitization
- Use HTTPS in production

## 🚀 Production Deployment

1. Set up MongoDB Atlas or production MongoDB
2. Configure environment variables
3. Build frontend: `npm run build`
4. Use PM2 or similar for backend process management
5. Set up reverse proxy (nginx)
6. Configure SSL certificates

## 📞 Support

If you encounter any issues:
1. Check the console logs for error messages
2. Verify MongoDB is running
3. Ensure all dependencies are installed
4. Check network connectivity between frontend and backend

---

**Happy coding! 🎉**
