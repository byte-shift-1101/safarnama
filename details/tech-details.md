# 1. SYSTEM ARCHITECTURE BLUEPRINT

## 1.1 Architecture Style

Start with:

> **Modular Monolith (Microservices-ready)**

Do NOT start with microservices.

Why?

* You don’t need distributed complexity at MVP.
* You need velocity.
* You need transactional consistency (expenses + chat + memberships).

Design it so services can be extracted later.



## 1.2 High-Level Architecture

```
Clients
  ├── Web (React)
  ├── Mobile (React Native)
        ↓
API Gateway (Next.js API layer)
        ↓
Core Backend (Node.js - Modular)
        ↓
PostgreSQL
Redis
S3
```



# 2. TECH STACK (Finalized)

## 2.1 Frontend

### Web

* React 18
* Next.js (App Router)
* TypeScript
* TailwindCSS
* React Query (server state)
* Zustand (client state)
* Socket.io-client

### Mobile

* React Native (Expo)
* TypeScript
* React Navigation
* React Query
* Socket.io-client



## 2.2 Backend

* Node.js (18+)
* Next.js API routes (initially)
* TypeScript
* Prisma ORM
* PostgreSQL
* Redis
* Socket.io (WebSocket layer)
* BullMQ (background jobs)



## 2.3 Infrastructure

* AWS EC2 or ECS
* RDS (Postgres)
* ElastiCache (Redis)
* S3 for media
* CloudFront (CDN)
* GitHub Actions (CI/CD)
* Docker



# 3. BACKEND STRUCTURE (Clean Architecture)

Structure your backend like this:

```
/src
  /modules
      /auth
      /users
      /trips
      /membership
      /chat
      /expenses
      /blogs
      /notifications
      /admin
  /lib
  /middlewares
  /config
  /types
```

Each module must contain:

```
controller.ts
service.ts
repository.ts
dto.ts
validator.ts
```

Separation of concerns is non-negotiable.



# 4. DATABASE DESIGN (PRODUCTION LEVEL)

## 4.1 Core Tables

### Users

* id (UUID)
* email (unique, indexed)
* password_hash
* provider (google/apple/local)
* is_verified
* role (USER / ADMIN)
* is_suspended
* created_at

Indexes:

* email
* role



### Trips

* id (UUID)
* organizer_id (FK)
* title
* description
* visibility (PUBLIC/PRIVATE)
* max_participants
* start_date
* end_date
* cover_image_url
* created_at

Indexes:

* visibility
* start_date
* organizer_id



### TripMembers

* id
* trip_id
* user_id
* status (PENDING/APPROVED)
* joined_at

Composite unique:
(trip_id, user_id)



### Messages

* id
* trip_id
* sender_id
* content
* type (TEXT/IMAGE)
* created_at

Index:

* trip_id + created_at



### Expenses

* id
* trip_id
* paid_by
* title
* amount
* currency
* created_at



### ExpenseSplits

* id
* expense_id
* user_id
* share_amount



### Settlements

* id
* trip_id
* from_user
* to_user
* amount
* is_settled



### Blogs

* id
* trip_id
* author_id
* title
* content (rich text JSON)
* is_flagged
* created_at



### Notifications

* id
* user_id
* type
* payload (JSON)
* is_read



# 5. AUTHENTICATION DESIGN

## JWT Strategy

* Access token: 15 minutes
* Refresh token: 7 days
* Store refresh token hashed in DB
* Rotate on every refresh

Never store tokens in localStorage.
Use:

* HTTP-only cookies (Web)
* Secure storage (Mobile)



# 6. AUTHORIZATION (CRITICAL)

Implement Role-Based Access Control (RBAC).

Create middleware:

```
requireAuth
requireRole
requireTripMember
requireTripOrganizer
```

Every trip-based route must validate membership server-side.

Never trust frontend.



# 7. CHAT IMPLEMENTATION

## 7.1 WebSocket Architecture

Use Socket.io with:

```
namespace: /chat
room: trip:<trip_id>
```

When user connects:

* Verify JWT
* Validate trip membership
* Join room



## 7.2 Message Flow

1. Client sends message
2. Server validates membership
3. Save in DB (transaction)
4. Emit to room
5. Push notification if offline



## 7.3 Scaling Strategy

For scaling:

* Redis Adapter for Socket.io
* Sticky sessions
* Horizontal scaling ready



# 8. EXPENSE CALCULATION ENGINE

This must be atomic.

When adding expense:

1. Begin DB transaction
2. Insert expense
3. Insert splits
4. Recalculate net balances
5. Commit

Balance calculation:

For each user:

```
Net = TotalPaid - TotalOwed
```

Settlement suggestions:

Minimize transactions using greedy matching algorithm.



# 9. BLOG SYSTEM (MISINFORMATION CONTROL)

You must design a moderation pipeline.

Add:

* ReportBlog table
* Flag count threshold
* Admin review queue

Optional:

* Reputation score
* Verified badge

Do NOT auto-delete. Always review.



# 10. NOTIFICATIONS SYSTEM

Use event-driven pattern.

When:

* Expense added
* Message received
* Join request
* Blog published

Push event to:

* Redis queue
* Worker processes
* Send push notification

Mobile:

* Firebase Cloud Messaging (FCM)



# 11. PERFORMANCE STRATEGY

To meet SRS NFR:

API < 300ms

Implement:

* DB indexing
* Query optimization
* Caching trip discovery (Redis)
* Paginated queries
* Lazy load chat history



# 12. SECURITY HARDENING

Mandatory:

* Helmet.js
* Rate limiting (per IP + per user)
* Input validation (Zod)
* Output encoding
* CSP headers
* S3 signed URLs
* Virus scanning for uploads (ClamAV optional)



# 13. DEVOPS PIPELINE

## 13.1 CI/CD

GitHub Actions:

* Lint
* Typecheck
* Unit tests
* Build Docker image
* Push to registry
* Deploy



## 13.2 Environments

* Dev
* Staging
* Prod

Separate DB for each.



# 14. TESTING STRATEGY

Backend:

* Jest
* 80% coverage minimum
* Integration tests (Supertest)

Frontend:

* React Testing Library
* Detox (Mobile E2E)

Load Testing:

* k6 (chat stress testing)



# 15. SCALABILITY ROADMAP

When you reach 100K+ users:

Extract:

* Chat service
* Notification service
* Blog service

Add:

* Kafka
* Event-driven architecture
* Read replicas



# 16. DEVELOPMENT PHASE PLAN

## Phase 1 (Core)

* Auth
* Trip CRUD
* Membership
* Expense system
* Basic chat
* Blog CRUD
* Admin moderation

## Phase 2

* Push notifications
* Caching
* Performance tuning
* Reporting system

## Phase 3

* AI
* Payments
* Maps



# 17. RISKS YOU MUST MANAGE EARLY

1. Expense disputes → add immutable audit logs
2. Chat abuse → implement rate limiting
3. Data breach → encrypt sensitive data
4. Blog misinformation → structured moderation



# 18. What You Do Next

1. Finalize DB schema in Prisma
2. Setup monorepo
3. Implement Auth first
4. Then Trip system
5. Then Expense system
6. Then Chat
7. Then Blogs
8. Then Notifications

Do NOT build everything at once.

Build vertical slices.