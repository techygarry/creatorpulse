# AI Newsletter Platform

A full-stack MERN application for creating AI-powered newsletters with OTP authentication, content scraping, and email distribution.

## Features

- 🔐 OTP-based authentication (passwordless)
- 📰 AI-powered content scraping and summarization
- 📝 Newsletter generation using OpenAI
- 📱 Social media post generation (Facebook, Instagram, LinkedIn)
- 📧 Email distribution via SendGrid
- 📊 Category-based content management
- 📋 Email list management with CSV import

## Tech Stack

- **Frontend**: React 18 + Vite, TailwindCSS, React Router, Tanstack Query
- **Backend**: Node.js, Express, MongoDB
- **APIs**: OpenAI GPT-4, SendGrid
- **Authentication**: JWT with OTP

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local or MongoDB Atlas)
- SendGrid account and API key
- OpenAI API key

### Installation

1. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Update .env with your credentials
   # - MONGODB_URI
   # - SENDGRID_API_KEY
   # - SENDGRID_FROM_EMAIL (must be verified in SendGrid)
   # - OPENAI_API_KEY
   # - JWT_SECRET
   
   npm run dev
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000

### Configuration

1. **SendGrid Setup**
   - Create a SendGrid account
   - Verify your sender email address
   - Generate an API key
   - Update SENDGRID_API_KEY and SENDGRID_FROM_EMAIL in backend/.env

2. **OpenAI Setup**
   - Get your API key from OpenAI platform
   - Update OPENAI_API_KEY in backend/.env

3. **MongoDB Setup**
   - Use MongoDB Atlas (cloud) or local MongoDB
   - Update MONGODB_URI in backend/.env

### Usage

1. **Login**
   - Enter your email
   - Receive OTP via email
   - Enter OTP to login

2. **Select Categories**
   - Choose topics you're interested in
   - Categories determine what content gets scraped

3. **Browse Content**
   - View scraped articles from your selected categories
   - Select posts for your newsletter

4. **Create Newsletter**
   - AI generates newsletter content from selected posts
   - Preview HTML newsletter
   - Generate social media posts

5. **Manage Email Lists**
   - Upload CSV files or enter emails manually
   - Organize subscribers into lists

6. **Send Newsletter**
   - Choose email list
   - Preview newsletter
   - Send to subscribers

## API Endpoints

### Authentication
- POST /api/auth/send-otp - Send OTP to email
- POST /api/auth/verify-otp - Verify OTP and login

### Users
- GET /api/users/profile - Get user profile
- PUT /api/users/categories - Update selected categories
- POST /api/users/email-lists - Create email list
- GET /api/users/email-lists - Get all email lists

### Content
- GET /api/categories - Get available categories
- GET /api/content/category/:category - Get content by category
- POST /api/content/scrape - Trigger content scraping (admin)

### Newsletters
- POST /api/newsletters - Create newsletter
- GET /api/newsletters - Get user's newsletters
- GET /api/newsletters/:id - Get specific newsletter
- POST /api/newsletters/:id/social-posts - Generate social posts
- POST /api/newsletters/send - Send newsletter to email list

## Project Structure

```
ai-newsletter-platform/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── utils/
│   ├── public/resources/
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── context/
    │   ├── services/
    │   └── App.jsx
    └── index.html
```

## License

MIT
