# MedConnect Egypt - Agent Coordination Board

**Lead Architect:** User (Acting)
**Backend Lead:** DevStral 2
**Mobile Lead:** Copilot Pro

---

## 🏗️ Architect's Requirement

**Global System Integrity Standards:**
1.  **Data Sovereignty:** All patient data must be stored encrypted. National IDs are the primary key for patient identity but must be hashed for indexing and encrypted (AES-256) for storage to comply with privacy standards.
2.  **API Contracts:** All communication between Mobile and Backend must be strictly typed. Generated SDKs or shared DTO libraries are preferred.
3.  **Local Environment:** Use `docker-compose` for all infrastructure dependencies (PostgreSQL, Redis).

**Week 1 Specifics:**
The goal is **Foundation**. We are not building features yet; we are pouring the concrete. If the foundation cracks, the skyscraper falls.

---

### Week 1: Foundation

#### 🛑 P0: Critical Path Tasks

**Backend (DevStral 2):**
1.  **Project Initialization:** Set up the NestJS monorepo structure. Ensure strict TypeScript configuration.
2.  **Database Architecture:**
    *   Provision PostgreSQL via Docker.
    *   **Schema Definition:** Create the initial ERD for:
        *   `Users` (Doctors, Secretaries, Admins)
        *   `Patients` (Constraint: `national_id` must be unique. *Action:* Research/Plan encryption strategy for this field).
        *   `Referrals` (Draft status only).
    *   *Deliverable:* Working migration scripts.
3.  **Infrastructure:** Set up Redis for future caching/queues.

**Mobile (Copilot Pro):**
1.  **App Initialization:** Initialize the React Native project (TypeScript).
2.  **Navigation Architecture:** Implement the root navigator (Auth Stack vs. App Stack).
3.  **Design System:**
    *   Implement the core color palette and typography (MedConnect Brand Identity).
    *   Create the base `Button`, `Input`, and `Card` components.
4.  **Auth Scaffolding:** Create static Login and Registration screens (UI only, no API integration yet).
