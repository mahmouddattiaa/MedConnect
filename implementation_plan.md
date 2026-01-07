# implementation_plan.md

# MedConnect: Student-Led Implementation Plan

## Goal Description
Build "MedConnect" (3elagy HMS) as a solo developer with AI mentorship. The goal is two-fold:
1.  **Product**: specific B2B2C medical referral platform.
2.  **Education**: Master TypeScript, Backend Architecture (NestJS), and Mobile Development (React Native).

## User Review Required
> [!IMPORTANT]
> **The "Co-Pilot" Agreement**
> We will follow a **"Scaffold & Fill"** strategy:
> 1.  **I (AI)** provide the architecture, difficult configurations, and best-practice patterns.
> 2.  **You (User)** write the business logic, API endpoints, and UI components using the patterns I provide.
> 3.  **We** review the code together to ensure understanding.

## Tech Stack (The "Industry Standard" Kit)
We will use a stack that is highly employable and structured:
*   **Language**: **TypeScript** (JavaScript + Types). *Why? It catches errors before you run the code. Essential for large projects.*
*   **Backend**: **NestJS**. *Why? It forces you to organize code (Controllers, Services) like a real engineer, not just a script writer.*
*   **Mobile**: **React Native (Expo)**. *Why? Write JS, get a native Android/iOS app. Expo makes setup trivial.*
*   **Database**: **PostgreSQL** + **Prisma ORM**. *Why? Prisma makes talking to databases easy and type-safe.*

## Proposed Changes (Phase 1: The Foundation)

### Project Structure (Monorepo)
We will keep everything in one folder for easier management.

#### [NEW] /apps/api
The backend server.
*   **Learning Goal**: Understanding HTTP methods (GET, POST), REST APIs, and Database connections.

#### [NEW] /apps/mobile
The doctor/patient mobile app.
*   **Learning Goal**: Components, State Management, and Flexbox styling.

#### [NEW] /packages/shared
Code shared between backend and mobile (e.g., "What does a 'User' look like?").
*   **Learning Goal**: Code reuse and DRY (Don't Repeat Yourself) principles.

## Use Cases Roadmap

### 1. The "Hello World" of Architecture
*   Set up the Monorepo.
*   Get the backend running.
*   Get the mobile app running.
*   **Goal**: You have a running dev environment on your machine.

### 2. Authentication (The Security Layer)
*   Design the Database Schema (Users, Doctors).
*   Implement "Sign Up" and "Login".
*   **Learning**: JWT (JSON Web Tokens), Hashing passwords, Database Relations.

### 3. The Referral Flow (Core Feature)
*   Doctor A searches for Doctor B.
*   Doctor A sends referral.
*   **Learning**: relational data, API Controller logic.

## Verification Plan
We will verify by **Running It**.
*   **Manual**: We will use Postman (or simple scripts) to test our API.
*   **Visual**: We will run the app on your phone/simulator to see the UI.
