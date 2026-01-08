# MedConnect Egypt (3elagy HMS) 🏥🇪🇬

MedConnect is a modern B2B2C medical referral platform designed to streamline the connection between doctors, specialists, and patients in Egypt.

## 🏗️ Technical Architecture

This project is built as a **Monorepo** using **Turborepo** to manage multiple applications and shared packages in one place.

*   **`apps/api`**: NestJS backend server.
    *   **PostgreSQL**: Relational database running in Docker.
    *   **Prisma**: Type-safe ORM for database interactions.
    *   **JWT & Bcrypt**: Secure authentication and password hashing.
*   **`apps/mobile`**: React Native mobile application built with **Expo**.
*   **`packages/shared`**: (Planned) Shared TypeScript types and utility functions.
*   **`docs/`**: Project documentation and requirement files.

## ⚙️ Development Setup

### Prerequisites
- Node.js (v18+)
- Docker Desktop (for the database)
- Postman (for API testing)

### Step 1: Database Setup
Make sure Docker is running and execute the following from the root directory:
```bash
docker-compose up -d
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Initialize Prisma (API)
Navigate to `apps/api` and run:
```bash
npm run prisma:generate
```

### Step 4: Run the Applications
You can run both apps at once from the root using Turbo:
```bash
npm run dev
```

Or run them individually:
- **API**: `cd apps/api && npm run dev`
- **Mobile**: `cd apps/mobile && npx expo start`

## 🛡️ Security
- All passwords are hashed using **Bcrypt**.
- API routes are protected using **JWT Guards**.
- Environment variables are managed via `.env` files (see `.env.example`).

## 👨‍💻 Roadmap
- [x] **Phase 1**: Database & Authentication (Complete)
- [ ] **Phase 2**: Core Referral System (In Progress)
- [ ] **Phase 3**: Medical Data Entry System
- [ ] **Phase 4**: Lab & Pharmacy Integration
