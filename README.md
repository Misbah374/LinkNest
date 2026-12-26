# 🔗 LinkNest

**A Full-Stack Link Management Platform**

LinkNest is a full-stack web application that helps users organize, manage, and monitor their important links in one place. Users can create categories, generate shortened URLs, track link activity, and monitor the health of their saved links through a personal analytics dashboard.

## ✨ Features

- 🔐 **User Authentication** — Secure registration and login using JWT-based authentication.
- 🔑 **Password Recovery** — Email-based password reset with secure, time-limited tokens.
- 📁 **Category Management** — Organize links into custom categories.
- 🔗 **URL Shortening** — Generate unique short URLs for saved links.
- 📊 **Click Tracking** — Record and monitor visits to shortened links.
- 📈 **Personal Analytics** — View total links, total clicks, recent activity, and traffic trends.
- ❤️ **Link Health Monitoring** — Check saved URLs and classify their status as healthy, broken, or unreachable.
- 🛡️ **SSRF-Aware URL Validation** — Apply URL validation and safe HTTP request handling during link health checks.

## 🛠️ Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose

### Authentication & Utilities
- JSON Web Tokens (JWT)
- bcrypt
- Zod
- Nodemailer
- Node.js Crypto

## 📂 Project Structure

```text
LinkNest/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validations/
│   │   └── server.ts
│   └── package.json
│
├── frontend/
│   ├── src/
│   └── package.json
│
└── README.md
```

*The structure above is a high-level overview; additional project files and configuration may be present.*

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Misbah374/LinkNest.git
cd LinkNest
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email_address
```

Configure the SMTP credentials required by the email utility to enable password recovery.

Start the backend development server:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_BACKEND_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your terminal.

## 📡 API Documentation

LinkNest provides REST APIs for:

- Authentication
- Category management
- Link management
- Link health monitoring
- Personal analytics
- URL redirection

For detailed endpoints, request formats, and response examples, refer to [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

## 🔒 Security

LinkNest incorporates several security measures:

- Password hashing using bcrypt.
- JWT-based authentication for protected routes.
- Request validation using Zod.
- Secure password reset tokens stored as SHA-256 hashes.
- Time-limited and single-use password reset links.
- SSRF-aware URL validation and safe HTTP request handling for link health monitoring.
- Ownership checks to restrict access to users' own resources.

## 🚀 Future Improvements

- Enhanced analytics and reporting.
- Automated periodic link health checks.
- Additional link management capabilities.

## 👨‍💻 Author

**Misbah**

GitHub: [Misbah374](https://github.com/Misbah374)

