# Production MERN Authentication System

A complete full-stack MERN application focusing on robust authentication, security, and a premium aesthetic user interface. 

## Features

- **RBAC (Role-Based Access Control)**: Distinct profiles for `user` and `admin` roles, including a protected Admin Control Panel.
- **Secure Token Management**: JSON Web Tokens for Access (15m) and Refresh (7d) stored securely in `httpOnly` cookies to mitigate XSS attacks.
- **Email Verification & OTP**: 6-digit OTPs dispatched via Nodemailer for account activation and secure password resets.
- **Google OAuth 2.0 Integration**: Single Sign-On (SSO) powered by `passport-google-oauth20` for a seamless 1-click registration/login experience.
- **Advanced Security**: 
  - Input validation powered by `Zod`.
  - Rate Limiting via `express-rate-limit` to prevent brute-force on auth endpoints.
  - HTTP headers security using `helmet`.
- **Axios Interceptors**: Automated frontend logic that seamlessly catches `401 Unauthorized` token expirations and refreshes sessions silently in the background.
- **Premium UI/UX**: Built with React, Vite, and Tailwind CSS v4. Features include glassmorphism panes, custom gradients, and fluid micro-interactions powered by `framer-motion`.

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (Running locally or via Atlas)

### Setup & Installation

1. **Clone the repository** (if applicable) or navigate to the project directory:
   ```bash
   cd auth-app
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend/` directory based on the defaults provided inside `src/config/env.js`. E.g:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/mern-auth-app
   JWT_ACCESS_SECRET=your_super_secret_access_key
   JWT_REFRESH_SECRET=your_super_secret_refresh_key
   SMTP_HOST=smtp.ethereal.email
   SMTP_PORT=587
   SMTP_USER=ethereal_user
   SMTP_PASS=ethereal_pass
   EMAIL_FROM=noreply@yourapp.com
   NODE_ENV=development
   
   # Google OAuth 2.0 Credentials (Optional, required for Google Login)
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   ```
   *Start Backend Development Server*:
   ```bash
   npm run dev
   ```

3. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   ```
   *Start Frontend Development Build*:
   ```bash
   npm run dev
   ```

4. **Access the App**:
   Navigate to `http://localhost:5173` in your browser. Complete the signup flow to experience the email verification. 

## Technology Stack

### Frontend
- **React** (Vite)
- **Tailwind CSS v4** (Utility-first styling framework)
- **React Router DOM** (Client-side routing with protected wrappers)
- **Axios** (HTTP client with response interceptors)
- **Framer Motion** (Animation library)
- **Lucide React** (Vector icons)

### Backend
- **Node.js & Express** 
- **MongoDB & Mongoose** (Database modeling and connection)
- **Bcrypt** (Password hashing)
- **Nodemailer** (SMTP email service dispatcher)
- **Zod** (Schema declarations for API payload validation)
