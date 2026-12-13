# PulseBoard > 🚧 **Work in Progress**

**A modern SaaS workspace for project management, task tracking, sprint planning, and lightweight CRM.**

> **Project Status:** Active Development  
> **Current Milestone:** Sprint Management — Final Integration
> **Current Release:** Functional Frontend Demo

## Overview

PulseBoard is a full-stack SaaS portfolio project designed to bring project management, team collaboration, Kanban task tracking, sprint planning, and customer relationship management into a unified workspace.

The project focuses on maintainable architecture, type-safe development, business rules, data integrity, automated testing, and production-oriented software engineering.

The frontend currently operates independently using browser-persisted demo data. Backend integration and production infrastructure are planned.

## Screenshots

### Marketing Website

![PulseBoard Landing Page](docs/screenshots/PulseBoard-LandingPage.png)

### Workspace Dashboard

![PulseBoard Dashboard](docs/screenshots/PulseBoard-Dashboard.png)

## Implemented Features

The following features are implemented in the main branch as part of the frontend demo.

### Application Foundation

- [x] Responsive marketing website
- [x] Workspace application layout
- [x] Sidebar navigation and topbar
- [x] Shared UI components
- [x] Demo authentication
- [x] Protected workspace routes
- [x] Persistent demo session
- [x] Logout functionality

### Dashboard

- [x] Workspace overview
- [x] Project and task statistics
- [x] CRM overview
- [x] Recent tasks
- [x] Quick creation actions
- [x] Activity feed

### Project Management

- [x] Project listing
- [x] Project creation
- [x] Project status tracking
- [x] Project ownership
- [x] Project progress indicators
- [x] Search and filtering

### Task Management

- [x] Task creation
- [x] Kanban task board
- [x] Drag-and-drop status transitions
- [x] Task priorities
- [x] Project and assignee information
- [x] Due dates
- [x] Search and filtering

Task workflow:

`Todo` → `In Progress` → `Review` → `Done`

### Mini CRM

- [x] Lead creation
- [x] Lead management
- [x] Sales pipeline
- [x] Drag-and-drop stage transitions
- [x] Lead priorities
- [x] Lead value tracking
- [x] Customer and company information
- [x] Search and filtering

Sales workflow:

`New` → `Qualified` → `Proposal` → `Won`

### Team and Workspace

- [x] Team member listing
- [x] Demo member invitations
- [x] Role and membership status display
- [x] Duplicate invitation validation
- [x] Workspace settings interface
- [x] Demo data reset

### Shared Functionality

- [x] Global creation modal
- [x] Form validation
- [x] Toast notifications
- [x] URL-based search and filtering
- [x] Activity tracking
- [x] Browser-based state persistence

### Engineering and Code Quality

- [x] TypeScript domain models
- [x] Centralized state management
- [x] Reusable validation schemas
- [x] Derived dashboard selectors
- [x] Root development scripts
- [x] Vitest testing infrastructure
- [x] Workspace regression tests
- [x] ESLint configuration
- [x] Production build scripts

## Current Development

### Sprint Management

Sprint management has been implemented in the
[feat/sprint-management](https://github.com/umutdiyar/pulseboard/tree/feat/sprint-management)
feature branch.

The module is awaiting final validation and integration into the main branch.

| Phase | Development Stage                | Status             |
| ----- | -------------------------------- | ------------------ |
| 01    | Sprint Domain & Persistence      | Implemented        |
| 02    | Sprint Store & Business Rules    | Implemented        |
| 03    | Sprint Management UI             | Implemented        |
| 04    | Backlog Management               | Implemented        |
| 05    | Active Sprint Board              | Implemented        |
| 06    | Sprint Lifecycle UI              | Implemented        |
| 07    | Dashboard & Activity Integration | Implemented        |
| 08    | Final Testing & Integration      | Pending Validation |

### Sprint Capabilities

- [x] Project-scoped Sprint domain model
- [x] Sprint date validation
- [x] Sprint lifecycle transitions
- [x] One active Sprint per project
- [x] ID-based Task–Project–Sprint relationships
- [x] Sprint creation and listing interface
- [x] Project backlog management
- [x] Task assignment and removal
- [x] Cross-project assignment protection
- [x] Active Sprint Kanban board
- [x] Shared drag-and-drop task board
- [x] Sprint lifecycle confirmation dialogs
- [x] Automatic return of unfinished tasks to the backlog
- [x] Completed Sprint task history protection
- [x] Historical Sprint completion snapshots
- [x] Dynamic Sprint progress calculation
- [x] Dashboard active Sprint selection
- [x] Dashboard Sprint task distribution
- [x] Recent completed Sprint summary
- [x] Activity feed integration
- [x] Workspace persistence migrations
- [x] Sprint domain and regression test coverage
- [ ] Final validation
- [ ] Merge into main

Sprint lifecycle:

`Planned` → `Active` → `Completed`

Unfinished tasks are returned to the project backlog when a Sprint is completed. Completed tasks remain associated with the historical Sprint, while completion snapshots preserve the original scope and progress.

### Sprint Management

Sprint management is currently being developed in the
[feat/sprint-management](https://github.com/umutdiyar/pulseboard/tree/feat/sprint-management)
feature branch.

The domain model, persistence layer, and core business rules have been implemented. The user-facing Sprint module is not yet integrated into the main branch.

| Phase | Development Stage                | Status    |
| ----- | -------------------------------- | --------- |
| 01    | Sprint Domain & Persistence      | Completed |
| 02    | Sprint Store & Business Rules    | Completed |
| 03    | Sprint Management UI             | Next      |
| 04    | Backlog Management               | Planned   |
| 05    | Active Sprint Board              | Planned   |
| 06    | Sprint Lifecycle UI              | Planned   |
| 07    | Dashboard & Activity Integration | Planned   |
| 08    | Final Testing & Integration      | Planned   |

### Sprint Capabilities

Implemented in the feature branch:

- [x] Project-scoped Sprint domain model
- [x] Sprint date validation
- [x] Sprint lifecycle transitions
- [x] One active Sprint per project
- [x] ID-based Task–Project–Sprint relationships
- [x] Task assignment and removal
- [x] Cross-project assignment protection
- [x] Automatic return of unfinished tasks to the backlog
- [x] Completed Sprint task history protection
- [x] Sprint progress selectors
- [x] Backlog selectors
- [x] Sprint activity events
- [x] Workspace persistence migrations
- [x] Sprint domain and regression tests
- [ ] Sprint creation and listing interface
- [ ] Backlog management interface
- [ ] Active Sprint Kanban board
- [ ] Sprint lifecycle controls
- [ ] Historical Sprint metrics
- [ ] Dashboard integration
- [ ] Final feature integration

Sprint lifecycle:

`Planned` → `Active` → `Completed`

## Technology Stack

### Frontend

| Technology      | Purpose                              |
| --------------- | ------------------------------------ |
| Next.js 16      | Application framework and App Router |
| React 19        | User interface development           |
| TypeScript 5    | Static typing                        |
| Tailwind CSS 4  | Styling                              |
| shadcn/ui       | Reusable UI components               |
| Radix UI        | UI primitives                        |
| Zustand 5       | State management and persistence     |
| React Hook Form | Form management                      |
| Zod 4           | Schema validation                    |
| dnd-kit         | Drag-and-drop interactions           |
| Framer Motion   | Animations                           |
| Lucide React    | Icons                                |
| Sonner          | Toast notifications                  |

### Testing and Code Quality

| Technology          | Purpose                     |
| ------------------- | --------------------------- |
| Vitest              | Unit and regression testing |
| ESLint              | Static code analysis        |
| TypeScript Compiler | Type checking               |
| Next.js Build       | Production build validation |

### Backend

The repository contains an initial ASP.NET Core Web API project targeting .NET 9.

The backend is not yet integrated with the frontend.

Planned backend stack:

- ASP.NET Core Web API
- Entity Framework Core
- PostgreSQL
- JWT authentication
- Refresh tokens
- FluentValidation
- Serilog
- OpenAPI

### Infrastructure — Planned

- Docker
- Docker Compose
- GitHub Actions
- CI/CD
- Production deployment

## Architecture

### Current Frontend Architecture

The frontend consists of two independent Next.js applications managed through root development scripts.

```text
PulseBoard
|
+-- Marketing Application
|   +-- Landing Page
|   +-- Authentication Entry Points
|
+-- Workspace Application
    |
    +-- Demo Authentication
    +-- Protected Routes
    |
    +-- Feature Modules
    |   +-- Dashboard
    |   +-- Projects
    |   +-- Tasks
    |   +-- Sprints
    |   |   +-- Sprint Planning
    |   |   +-- Active Sprint Board
    |   |   +-- Sprint History
    |   +-- Backlog
    |   +-- Mini CRM
    |   +-- Team
    |   +-- Settings
    |
    +-- Shared Components
    +-- Validation Schemas
    +-- Domain Types
    +-- Selectors and Utilities
    |
    +-- Zustand Stores
        +-- Auth Store
        +-- Workspace Store
            +-- Browser Local Storage
```

The current architecture uses centralized state management, reusable components, typed domain models, validation schemas, and derived selectors.

Business data is stored locally in the browser during frontend development.

### Target Full-Stack Architecture

The following architecture represents the planned production system.

```text
Next.js Frontend
        |
        v
ASP.NET Core Web API
        |
        +-- Authentication
        +-- Authorization
        +-- Tenant Isolation
        |
        v
Application and Domain Modules
        |
        +-- Projects
        +-- Tasks
        +-- Sprints
        +-- CRM
        +-- Team
        +-- Activity and Audit
        |
        v
Entity Framework Core
        |
        v
PostgreSQL
```

The target backend will enforce authentication, authorization, tenant isolation, domain validation, and relational data integrity.

The planned backend capabilities are not yet implemented as an integrated production system.

## Repository Structure

```text
pulseboard/
|
+-- apps/
|   |
|   +-- marketing/
|   |   +-- src/
|   |   +-- package.json
|   |
|   +-- app/
|       +-- src/
|       |   +-- app/
|       |   +-- components/
|       |   +-- data/
|       |   +-- hooks/
|       |   +-- lib/
|       |   +-- schemas/
|       |   +-- store/
|       |   +-- types/
|       |
|       +-- package.json
|
+-- server/
|   +-- PulseBoard.Api/
|
+-- docs/
|   +-- screenshots/
|
+-- package.json
+-- package-lock.json
+-- README.md
```

| Directory             | Responsibility            |
| --------------------- | ------------------------- |
| apps/marketing        | Public marketing website  |
| apps/app              | Workspace application     |
| server/PulseBoard.Api | ASP.NET Core API scaffold |
| docs/screenshots      | Project screenshots       |

## Getting Started

### Prerequisites

- Git
- Node.js 22 or a compatible supported version
- npm

The frontend can run independently without a database or backend service.

### Clone the Repository

```bash
git clone https://github.com/umutdiyar/pulseboard.git
cd pulseboard
```

### Install Dependencies

```bash
npm ci
npm --prefix apps/marketing ci
npm --prefix apps/app ci
```

### Start Development Servers

```bash
npm run dev
```

| Application           | Local URL             |
| --------------------- | --------------------- |
| Marketing Website     | http://localhost:3000 |
| Workspace Application | http://localhost:3001 |

Applications can also be started independently.

```bash
npm run dev:marketing
npm run dev:app
```

## Testing and Validation

### Unit and Regression Tests

```bash
npm --prefix apps/app run test
```

The workspace test suite covers existing application behavior, including:

- Task status transitions
- CRM pipeline transitions
- Workspace validation
- Activity generation
- State persistence
- Dashboard selectors

The Sprint feature branch additionally contains tests for domain rules, lifecycle transitions, task relationships, backlog behavior, assignment restrictions, and persistence migrations.

### Type Checking

```bash
cd apps/app
npx tsc --noEmit --incremental false
cd ../..

cd apps/marketing
npx tsc --noEmit --incremental false
cd ../..
```

### Linting

```bash
npm run lint:app
npm run lint:marketing
```

### Production Builds

```bash
npm run build:app
npm run build:marketing
```

## Roadmap

### 01 — Frontend Foundation

**Status: Completed — Demo Scope**

The marketing website, workspace shell, shared components, and demo authentication are implemented.

### 02 — Core Workspace Features

**Status: Completed — Demo Scope**

Dashboard, Projects, Tasks, Kanban, Mini CRM, Team, Settings, Activity Feed, and shared workspace functionality are implemented.

### 03 — Frontend Stabilization

**Status: Initial Stabilization Completed**

Remaining improvements:

- [ ] Complete domain relationship normalization
- [ ] Complete derived project metrics
- [ ] Comprehensive persistence error handling
- [ ] Final frontend architecture review

### 04 — Sprint and Backlog Management

**Status: Implemented — Pending Final Validation and Merge**

- [x] Sprint domain and persistence
- [x] Sprint lifecycle business rules
- [x] Sprint management interface
- [x] Project backlog management
- [x] Active Sprint Kanban board
- [x] Historical Sprint metrics
- [x] Dashboard and Activity integration
- [x] Automated regression test coverage
- [ ] Final validation
- [ ] Merge Sprint management into main

**Status: In Progress**

See the Current Development section for detailed Sprint implementation progress.

- [ ] Complete Sprint feature development
- [ ] Validate existing workspace functionality
- [ ] Merge Sprint management into main

### 05 — Backend Foundation

**Status: Planned**

- [ ] Modular backend architecture
- [ ] Domain entities and relationships
- [ ] Entity Framework Core integration
- [ ] PostgreSQL integration
- [ ] Database migrations
- [ ] API endpoints
- [ ] Request validation
- [ ] Global exception handling
- [ ] Structured logging

### 06 — Authentication and Multi-Tenancy

**Status: Planned**

- [ ] Production user registration
- [ ] Secure user authentication
- [ ] JWT access tokens
- [ ] Refresh token rotation
- [ ] Workspace membership
- [ ] Tenant isolation
- [ ] Role-based authorization
- [ ] Server-side audit logging

### 07 — Full-Stack Integration

**Status: Planned**

- [ ] Frontend API integration
- [ ] Replace demo authentication
- [ ] Replace browser-only business data
- [ ] Server-side filtering and pagination
- [ ] Loading and error handling
- [ ] Integration testing
- [ ] End-to-end testing

### 08 — Production Readiness

**Status: Planned**

- [ ] Docker configuration
- [ ] Docker Compose environment
- [ ] GitHub Actions CI
- [ ] Automated quality checks
- [ ] Deployment pipeline
- [ ] Security hardening
- [ ] Production deployment
- [ ] Release documentation

## Current Limitations

- Authentication is currently client-side and intended for demonstration.
- Workspace data is stored in browser local storage.
- Production authentication and tenant isolation are not implemented.
- Team invitations do not send real emails.
- Some legacy domain relationships still require normalization.
- Some dashboard and project metrics use demonstration data.
- Sprint management is implemented in a feature branch and awaits final validation and integration into main.
- Historical Sprint snapshots store aggregate metrics rather than a complete archive of unfinished task details.
- Backend services and PostgreSQL are not yet integrated.
- Automated CI/CD and production deployment are planned.

## Engineering Goals

PulseBoard aims to demonstrate practical experience with:

- Maintainable software architecture
- Type-safe frontend development
- Domain-driven business rules
- Referential data integrity
- Backward-compatible state migrations
- Automated regression testing
- REST API development
- Secure authentication and authorization
- Multi-tenant SaaS architecture
- Relational database design
- Containerized development
- Continuous integration and deployment

## Development Workflow

The project follows incremental, feature-based development.

The main branch contains the integrated project baseline. Larger features are developed in dedicated branches and integrated after implementation and validation.

Existing functionality is preserved during architectural improvements.

## Author

Developed by [Umut Diyar](https://github.com/umutdiyar).

PulseBoard is a full-stack SaaS portfolio project focused on practical software engineering and production-oriented application development.

---

**PulseBoard — One workspace for projects, tasks, sprints, and customers.**
