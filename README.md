# SkillSwap — Peer-to-Peer Skill Exchange Platform

A full-stack web application where users exchange skills instead of money.  
Built with **React**, **Spring Boot**, and **MySQL**.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Spring Boot 3.2, Spring Security, Spring Data JPA |
| Database | MySQL 8 |
| Auth | JWT (JSON Web Tokens) |

---

## Project Structure

```
skillswap/
├── frontend/          # React app
│   └── src/
│       ├── components/   # Navbar, SkillCard, Modals
│       ├── pages/        # Dashboard, Browse, Matches, Exchanges, Profile
│       ├── context/      # AuthContext (JWT state)
│       └── services/     # Axios API calls
└── backend/           # Spring Boot app
    └── src/main/java/com/skillswap/
        ├── model/        # User, Skill, ExchangeRequest, Feedback
        ├── repository/   # JPA Repositories
        ├── controller/   # REST API Controllers
        ├── security/     # JWT Filter, UserDetailsService
        └── config/       # Security & CORS config
```

---

## Setup Instructions

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8+
- Maven 3.8+

---

### 1. Database Setup

```sql
CREATE DATABASE skillswap_db;
```

---

### 2. Backend Setup

```bash
cd backend

# Edit application.properties:
# spring.datasource.password=YOUR_MYSQL_PASSWORD

mvn spring-boot:run
```

The backend runs on **http://localhost:8080**  
JPA will auto-create all tables on first run.

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend runs on **http://localhost:3000**  
API calls are proxied to `http://localhost:8080` via `package.json` proxy.

---

## API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |

### Users
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/users/me` | Get current user |
| PUT | `/api/users/me` | Update profile |
| GET | `/api/users/{id}` | Get user by ID |
| GET | `/api/users/search?keyword=` | Search users |
| GET | `/api/users/matches` | Get skill matches |

### Skills
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/skills/browse` | Browse all skills |
| GET | `/api/skills/categories` | Get categories |
| GET | `/api/skills/my` | My skills |
| POST | `/api/skills` | Add a skill |
| DELETE | `/api/skills/{id}` | Delete a skill |

### Exchanges
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/exchanges` | My exchanges |
| POST | `/api/exchanges` | Create request |
| PUT | `/api/exchanges/{id}/status` | Accept/Reject/Complete |

### Feedback
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/feedback/user/{id}` | Get reviews for user |
| POST | `/api/feedback` | Submit review |

---

## Features

- **JWT Authentication** — Secure login/register with token-based auth
- **Skill Listings** — List skills to teach or learn with category + level
- **Smart Matchmaking** — Automatically match users with complementary skills
- **Exchange Requests** — Send, accept, decline, complete exchange requests
- **Ratings & Feedback** — Leave star ratings and comments after exchanges
- **Profile Pages** — View and edit user profiles with skill overview
- **Browse & Filter** — Search skills by category, type, or keyword

---

## Default Ports

| Service | Port |
|---------|------|
| React Frontend | 3000 |
| Spring Boot Backend | 8080 |
| MySQL | 3306 |
