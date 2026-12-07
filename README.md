# 🚀 Social App API (Part 1)

## 📖 About

Social Media Backend is a RESTful API that simulates the core functionality of a modern social media platform.

It is built with **Node.js, Express.js, TypeScript, and MongoDB**, following a modular, feature-based architecture to keep the code clean, maintainable, and scalable.

The project focuses on secure authentication, user management, media uploads, and post management.

## ✨ Features (Part 1)

- User registration with Email OTP verification
- Login with Access and Refresh Tokens
- Refresh Token Rotation
- Password Recovery using OTP
- User Profile Management
- Profile Image and Cover Images Upload using AWS S3 (LocalStack)
- Create and Retrieve Posts
- Password Hashing and Secure Authentication
- Input Validation and Error Handling

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** MongoDB & Mongoose
- **Caching:** Redis
- **Storage:** AWS S3 & LocalStack
- **Authentication:** JWT & Bcrypt
- **Notifications:** Firebase Cloud Messaging (FCM)
- **File Upload:** Multer
- **Email:** Nodemailer
- **Development Tools:** Git, GitHub, Postman, Docker

## 🔮 Coming Next (Part 2)

- Update and Delete Posts
- Like and Unlike Posts
- Comments and Replies
- Follow and Unfollow Users
- GraphQL, Apollo Server, Socket.IO, and Real-Time Communication

## 📋 Prerequisites

- Node.js 18+
- MongoDB
- Redis
- Docker (to run LocalStack for S3)

## ⚙️ Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yosra-omar/social_-Media-_App.git
   cd social_-Media-_App
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env.development` from `.env.example` and fill in the values (see below).

4. Start LocalStack and create the bucket:

   ```bash
   docker run -d -p 4566:4566 localstack/localstack
   aws --endpoint-url=http://localhost:4566 s3 mb s3://YOUR_BUCKET_NAME
   ```

## 🔑 Environment Variables

The app loads its configuration from `.env.<NODE_ENV>`. For development, create `.env.development` in the root directory.

```env
# Server
PORT=3000
APPLICATION_NAME=social-app
AUDIENCE=

# Database
DB_URL=
DB_URL_ONLINE=

# Redis
REDIS_URL=

# Security
SALT_ROUNDS=10
ENCRYPTION_KEY=

# JWT (expiry values are in seconds)
User_ACCESS_TOKEN_SECURITY_KEY=
User_REFRESH_TOKEN_SECURITY_KEY=
SYSTEM_ACCESS_TOKEN_SECURITY_KEY=
SYSTEM_REFRESH_TOKEN_SECURITY_KEY=
ACCESS_TOKEN_EXPIRES_IN=1800
REFRESH_TOKEN_EXPIRES_IN=31536000

# Email (OTP)
USER_EMAIL=
PASSWORD=

# Google login
CLIENT_IDS=

# Email template links (optional)
LINKEDIN_LINK=
GITHUB=
INSTAGRAM_LINK=

# AWS S3 (LocalStack for local development)
AWS_REGION=us-east-1
AWS_ENDPOINT=http://localhost:4566
AWS_BUCKET_NAME=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
```

## 🏗️ Architecture

The project follows a feature-based architecture:

```text
Request → Routes → Controllers → Services → Repositories → MongoDB
```

Each module is isolated and contains its own routes, controller, service, validation, and repository.

## ▶️ Run the Project

Development:

```bash
npm run start:dev
```

Production:

```bash
npm run build
npm run start:prod
```

## 📚 API Documentation

Explore the endpoints, requests, and response examples on Postman:

[Postman API Documentation](https://documenter.getpostman.com/view/52954795/2sBYPxzW2E)

## 👩‍💻 Author

**Yosra Omar**: Backend Developer (Node.js)
[LinkedIn](linkedin.com/in/yosra-omar-790b043a5) · [GitHub](https://github.com/yosra-omar)