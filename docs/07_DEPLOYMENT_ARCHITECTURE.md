# SentinelAI SOC

## Deployment Architecture Document

**Version:** 1.0
**Project:** AI-Powered Log Anomaly Detection & SOC Dashboard
**Architecture:** Containerized Full-Stack Application
**Primary Deployment:** Docker Compose
**Frontend:** Next.js 15
**Backend:** FastAPI
**Database:** PostgreSQL
**Cache / Queue:** Redis
**Background Workers:** Celery
**Object Storage:** MinIO
**ML Engine:** Python / scikit-learn

---

# 1. Purpose

This document defines the deployment architecture for SentinelAI SOC.

The objective is to provide a reproducible environment in which all major SentinelAI SOC components can run together:

* Next.js frontend
* FastAPI backend
* PostgreSQL database
* Redis
* Celery workers
* ML/BFF engine
* Log parser
* PCAP parser
* MinIO object storage
* Report generation service

The initial deployment target is Docker Compose.

Kubernetes and other orchestration platforms remain future scaling options.

---

# 2. Deployment Philosophy

SentinelAI SOC follows a container-first architecture.

```text
Source Code
    ↓
Docker Images
    ↓
Docker Compose
    ↓
Complete SentinelAI SOC Environment
```

The same service boundaries should be usable across:

```text
Development
    ↓
Testing
    ↓
Production
```

Environment-specific configuration must be supplied through environment variables and deployment configuration rather than modifying application source code.

---

# 3. High-Level Deployment Architecture

```text
                         Internet
                            │
                            ▼
                  ┌───────────────────┐
                  │ Reverse Proxy /   │
                  │ HTTPS Gateway     │
                  └─────────┬─────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
                ▼                       ▼
       ┌─────────────────┐    ┌─────────────────┐
       │    Next.js      │    │    FastAPI      │
       │    Frontend     │    │    API Server   │
       └─────────────────┘    └────────┬────────┘
                                       │
                 ┌─────────────────────┼──────────────────┐
                 │                     │                  │
                 ▼                     ▼                  ▼
        ┌────────────────┐    ┌────────────────┐  ┌──────────────┐
        │  PostgreSQL    │    │     Redis      │  │    MinIO     │
        │   Database     │    │ Queue / Cache  │  │ Object Store │
        └────────────────┘    └───────┬────────┘  └──────────────┘
                                      │
                                      ▼
                              ┌─────────────────┐
                              │ Celery Workers  │
                              └────────┬────────┘
                                       │
                          ┌────────────┼─────────────┐
                          ▼            ▼             ▼
                     Log Parser    PCAP Parser    ML Engine
                                                   │
                                             ┌─────┴─────┐
                                             ▼           ▼
                                            BFF    Isolation Forest
```

---

# 4. Core Services

The initial Docker deployment consists of:

```text
frontend
backend
worker
postgres
redis
minio
```

Optional services:

```text
scheduler
reverse-proxy
monitoring
```

---

# 5. Service Responsibilities

## 5.1 Frontend

Technology:

```text
Next.js 15
TypeScript
Tailwind CSS
ShadCN UI
```

Responsibilities:

* SOC dashboard
* Authentication interface
* Log upload
* PCAP upload
* Alert investigation
* Incident management
* Threat intelligence
* Reports
* AI Copilot

The frontend must communicate with the backend through the REST API.

It must not directly connect to:

```text
PostgreSQL
Redis
MinIO
ML Engine
```

---

# 6. Backend

Technology:

```text
FastAPI
Python 3.12
```

Responsibilities:

* Authentication
* Authorization
* API routing
* Request validation
* Database access
* File upload handling
* Job creation
* Detection orchestration
* Alert management
* Incident management
* Report management
* Copilot orchestration

The backend acts as the primary application gateway.

---

# 7. Celery Worker

Technology:

```text
Celery
Redis
Python
```

Responsibilities:

* Large log processing
* PCAP parsing
* Feature extraction
* BFF processing
* Isolation Forest inference
* Report generation
* Background enrichment

The worker must not expose public HTTP endpoints.

---

# 8. PostgreSQL

Purpose:

Primary relational database.

Stores:

```text
users
logs
log_features
pcap_files
parsed_packets
anomaly_results
alerts
incidents
reports
threat_intelligence
audit_logs
copilot_chats
```

PostgreSQL must use a persistent Docker volume.

---

# 9. Redis

Redis is used for:

* Celery task queue
* Job state
* Short-lived cache
* Rate limiting where appropriate

Redis must not be exposed publicly.

---

# 10. MinIO

MinIO provides S3-compatible object storage.

Used for:

```text
Uploaded log files
Uploaded PCAP files
Generated reports
ML model artifacts
```

Example buckets:

```text
sentinel-logs
sentinel-pcaps
sentinel-reports
sentinel-models
```

MinIO should be accessible only through trusted application services.

---

# 11. ML Engine

The ML engine is initially deployed as part of the worker environment.

Responsibilities:

```text
Log Features
     ↓
Network Features
     ↓
BFF
     ↓
Isolation Forest
     ↓
Anomaly Score
     ↓
Priority Engine
```

The first implementation does not require a separate ML microservice.

A dedicated ML service may be introduced later if scaling requirements justify it.

---

# 12. Why the Initial ML Engine Is Inside the Worker

For the first production-ready version:

```text
FastAPI
   ↓
Celery
   ↓
Worker
   ├── Log Parser
   ├── PCAP Parser
   ├── BFF
   └── Isolation Forest
```

Advantages:

* Lower infrastructure complexity
* Easier local development
* Lower resource requirements
* Easier debugging
* Simple deployment

Future architecture:

```text
FastAPI
   ↓
ML API
   ↓
Dedicated ML Workers
```

may be introduced when model inference needs independent scaling.

---

# 13. Docker Network

All internal services should communicate through a private Docker network.

Example:

```text
sentinel-network
```

Internal service names:

```text
frontend
backend
worker
postgres
redis
minio
```

Example:

```text
backend → postgres:5432
backend → redis:6379
backend → minio:9000
worker  → postgres:5432
worker  → redis:6379
worker  → minio:9000
```

No service should depend on hardcoded container IP addresses.

---

# 14. Public Ports

Only required services should be exposed publicly.

Development:

```text
Frontend:
3000

FastAPI:
8000

PostgreSQL:
5432
```

Production:

```text
HTTPS:
443
```

PostgreSQL, Redis, and internal MinIO APIs should not be publicly exposed.

---

# 15. Development Architecture

```text
Developer Laptop
       │
       ▼
Docker Compose
       │
 ┌─────┼─────────────────────────────┐
 ▼     ▼       ▼       ▼      ▼      ▼
Next  FastAPI Postgres Redis  MinIO Worker
```

The developer should be able to start the complete system with:

```bash
docker compose up --build
```

---

# 16. Development URLs

Typical local configuration:

```text
Frontend:
http://localhost:3000

FastAPI:
http://localhost:8000

API Documentation:
http://localhost:8000/docs

PostgreSQL:
localhost:5432

MinIO:
http://localhost:9001
```

Production URLs must be configured separately.

---

# 17. Docker Compose Architecture

The initial `docker-compose.yml` should define:

```text
services:

  frontend

  backend

  worker

  postgres

  redis

  minio
```

Optional:

```text
  scheduler

  reverse-proxy

  monitoring
```

---

# 18. Service Dependencies

Logical dependency order:

```text
PostgreSQL
    │
Redis
    │
MinIO
    │
    ├───────────────┐
    ▼               ▼
 FastAPI          Worker
    │               │
    └───────┬───────┘
            ▼
         Frontend
```

Docker health checks should be used rather than relying only on startup order.

---

# 19. Health Checks

Every critical service should provide or support health verification.

## FastAPI

```text
GET /health
```

Response:

```json
{
  "status": "healthy"
}
```

## Database

Check PostgreSQL connectivity.

## Redis

Check Redis connectivity.

## MinIO

Check object-storage availability.

## Worker

Worker health should be monitored through Celery/queue status.

---

# 20. Readiness vs Liveness

The deployment should distinguish:

```text
Liveness
```

from:

```text
Readiness
```

### Liveness

Determines whether the service process is alive.

### Readiness

Determines whether the service is ready to accept traffic.

For example:

```text
FastAPI process alive
        ≠
PostgreSQL connection ready
```

The backend should only be considered ready when its required dependencies are available.

---

# 21. Environment Configuration

Application configuration must use environment variables.

Example:

```text
APP_ENV
APP_SECRET_KEY
DATABASE_URL
REDIS_URL
MINIO_ENDPOINT
MINIO_ACCESS_KEY
MINIO_SECRET_KEY
JWT_SECRET_KEY
JWT_ACCESS_TOKEN_EXPIRE_MINUTES
OPENAI_API_KEY
```

Secrets must never be committed to Git.

---

# 22. Environment Files

Development:

```text
.env.development
```

Production:

```text
.env.production
```

Example:

```text
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
MINIO_ENDPOINT=minio:9000
```

Actual secrets must not be placed in the documentation repository.

---

# 23. Secret Management

Production secrets should eventually be stored using a dedicated secret-management mechanism.

Possible solutions:

```text
Cloud Secret Manager
Vault
Docker Secrets
Platform-managed secrets
```

For local development, `.env` may be used.

The `.env` file must be included in:

```text
.gitignore
```

---

# 24. Docker Volumes

Persistent services require persistent storage.

Recommended:

```text
postgres_data
minio_data
```

Optional:

```text
redis_data
```

The system must not depend on container-local storage for permanent data.

---

# 25. Database Persistence

PostgreSQL data must survive container restarts.

```text
PostgreSQL Container
        │
        ▼
postgres_data volume
```

Database backups must be independent of the Docker volume.

---

# 26. Object Storage Persistence

Uploaded files must survive MinIO restarts.

```text
MinIO
  │
  ▼
minio_data
```

Important files:

```text
logs
pcaps
reports
model artifacts
```

must never exist only inside a temporary container filesystem.

---

# 27. Database Migrations

Database schema changes must be managed using migrations.

Recommended tool:

```text
Alembic
```

Migration flow:

```text
03_DATABASE_SCHEMA.md
        ↓
SQLAlchemy Models
        ↓
Alembic Migration
        ↓
PostgreSQL
```

The production database must never be modified manually without a corresponding migration.

---

# 28. Application Startup

Backend startup:

```text
Container Start
      ↓
Load Environment
      ↓
Initialize Application
      ↓
Connect PostgreSQL
      ↓
Connect Redis
      ↓
Connect MinIO
      ↓
Register Routes
      ↓
Health Check
      ↓
Ready
```

---

# 29. File Processing Architecture

Log upload:

```text
Browser
   ↓
FastAPI
   ↓
MinIO
   ↓
Create Celery Job
   ↓
Redis
   ↓
Worker
   ↓
Log Parser
   ↓
BFF
   ↓
Isolation Forest
   ↓
PostgreSQL
```

PCAP upload follows the same architecture.

---

# 30. Report Generation

```text
Frontend
    ↓
POST /reports
    ↓
FastAPI
    ↓
Redis
    ↓
Celery Worker
    ↓
Generate PDF/CSV
    ↓
MinIO
    ↓
Report Record
    ↓
Frontend
```

---

# 31. AI Copilot Deployment

The AI Copilot is accessed through the backend.

```text
Browser
   ↓
FastAPI
   ↓
Copilot Service
   ↓
Approved Context
   ├── Alerts
   ├── Incidents
   ├── Detection Results
   └── Threat Intelligence
   ↓
Configured AI Provider
   ↓
FastAPI
   ↓
Browser
```

The browser must never contain the AI provider API key.

---

# 32. AI Provider Configuration

AI provider credentials must be stored server-side.

Example:

```text
OPENAI_API_KEY
```

The frontend communicates only with:

```text
/api/v1/copilot/*
```

---

# 33. Production Reverse Proxy

Production deployment should use a reverse proxy or managed ingress.

Responsibilities:

* HTTPS termination
* Routing
* Security headers
* Request limits
* Compression
* Static asset delivery where appropriate

Conceptual flow:

```text
Internet
   ↓
HTTPS
   ↓
Reverse Proxy
   ├── /       → Next.js
   └── /api    → FastAPI
```

---

# 34. HTTPS

Production traffic must use HTTPS.

Required:

```text
TLS
Secure cookies
HSTS
```

HTTP should redirect to HTTPS.

---

# 35. CORS

CORS must allow only trusted frontend origins.

Development example:

```text
http://localhost:3000
```

Production example:

```text
https://soc.example.com
```

Wildcard production CORS:

```text
*
```

must not be used for authenticated APIs.

---

# 36. Container Security

Containers should follow least privilege.

Requirements:

* Minimal base images
* Non-root application users
* No unnecessary Linux capabilities
* Read-only filesystem where practical
* Pinned dependency versions
* Regular image updates
* No secrets baked into images

---

# 37. File Upload Security

Uploaded files are untrusted input.

The system must implement:

```text
Extension validation
MIME validation
Size limits
Filename sanitization
Checksum generation
Safe parser execution
```

PCAP and log processing must not allow uploaded content to execute arbitrary system commands.

---

# 38. Resource Limits

Containers should have configurable resource limits.

Important for:

```text
PCAP parsing
Large log processing
ML inference
Report generation
```

Example resource controls:

```text
CPU limit
Memory limit
Maximum upload size
Maximum task duration
```

---

# 39. Worker Scaling

Initially:

```text
1 Celery Worker
```

Future:

```text
                Redis
                  │
        ┌─────────┼─────────┐
        ▼         ▼         ▼
    Worker 1  Worker 2  Worker 3
```

Different queues may eventually be introduced:

```text
log-processing
pcap-processing
ml-inference
report-generation
```

---

# 40. Horizontal Scaling

When traffic increases:

```text
              Load Balancer
                    │
          ┌─────────┼─────────┐
          ▼         ▼         ▼
      FastAPI 1 FastAPI 2 FastAPI 3
          │         │         │
          └─────────┼─────────┘
                    ▼
                PostgreSQL
```

Celery workers can scale independently.

---

# 41. PostgreSQL Scaling

Initial deployment:

```text
Single PostgreSQL instance
```

Future options:

```text
Read replicas
Managed PostgreSQL
Connection pooling
Partitioning
```

Database optimization should be performed before introducing unnecessary distributed complexity.

---

# 42. Redis Scaling

Initial deployment:

```text
Single Redis instance
```

Future:

```text
Redis Sentinel
Redis Cluster
Managed Redis
```

Redis should be treated as a performance and queueing component, not the primary source of persistent application data.

---

# 43. MinIO Scaling

Initial deployment:

```text
Single-node MinIO
```

Future:

```text
Distributed MinIO
Cloud Object Storage
```

The application should communicate through an S3-compatible interface so storage can be replaced later.

---

# 44. Logging Architecture

Application logs should be emitted to stdout/stderr.

Example:

```text
FastAPI
Worker
Frontend
```

should produce structured logs.

Recommended fields:

```text
timestamp
service
level
request_id
user_id
event
message
```

---

# 45. Request Correlation

Every API request should receive a request/correlation ID.

Example:

```text
X-Request-ID: uuid
```

The ID should be propagated through relevant backend and worker operations.

This allows analysts/developers to trace:

```text
API Request
   ↓
Job
   ↓
Worker
   ↓
ML Processing
   ↓
Database
```

---

# 46. Audit Logging

Security-sensitive operations must generate audit records.

Examples:

```text
Login
Logout
Failed Login
Alert Assignment
Incident Update
Report Generation
User Changes
Configuration Changes
Model Deployment
```

Stored in:

```text
audit_logs
```

---

# 47. Monitoring

Initial monitoring should track:

### Application

* API latency
* API errors
* Request count

### Database

* Connections
* Query latency
* Storage

### Redis

* Queue length
* Memory

### Celery

* Task count
* Failed tasks
* Processing duration

### ML

* Detection latency
* Anomaly rate
* Processing throughput

---

# 48. Health Dashboard

Future SentinelAI SOC versions may include infrastructure health in the dashboard:

```text
API       ● Healthy
Database  ● Healthy
Redis     ● Healthy
Workers   ● Healthy
Storage   ● Healthy
ML Engine ● Healthy
```

This should remain separate from threat-detection metrics.

---

# 49. Backup Strategy

Critical data:

```text
PostgreSQL
MinIO
ML Models
Configuration
```

must be backed up.

Database backup:

```text
Scheduled PostgreSQL backup
```

Object storage:

```text
Replication / backup
```

Model artifacts:

```text
Versioned object storage
```

---

# 50. Recovery

Recovery procedure:

```text
Provision Infrastructure
        ↓
Restore Secrets
        ↓
Start PostgreSQL
        ↓
Restore Database
        ↓
Start Redis
        ↓
Restore MinIO
        ↓
Restore Model Artifacts
        ↓
Start Backend
        ↓
Start Workers
        ↓
Start Frontend
        ↓
Run Health Checks
```

---

# 51. Disaster Recovery

The system should define:

```text
RPO
Recovery Point Objective

RTO
Recovery Time Objective
```

Initial project targets should be documented after measuring actual deployment capabilities rather than claiming enterprise SLA guarantees.

---

# 52. CI/CD Architecture

GitHub should act as the source-code repository.

Recommended workflow:

```text
Developer
    ↓
Git Commit
    ↓
GitHub
    ↓
Pull Request
    ↓
Automated Tests
    ↓
Build Docker Images
    ↓
Security Checks
    ↓
Deploy
```

---

# 53. CI Pipeline

Every pull request should run:

```text
Lint
    ↓
Unit Tests
    ↓
API Tests
    ↓
ML Tests
    ↓
Frontend Build
    ↓
Backend Build
    ↓
Docker Build
```

---

# 54. ML CI Tests

The ML pipeline should additionally test:

```text
Feature extraction
BFF calculations
Isolation Forest inference
Priority engine
Regression cases
```

Research evaluation can run as a separate workflow because it may be more computationally expensive.

---

# 55. Container Image Strategy

Recommended images:

```text
sentinelai-frontend
sentinelai-backend
sentinelai-worker
```

Images should be tagged using immutable versions.

Example:

```text
sentinelai-backend:1.0.0
```

and optionally:

```text
sentinelai-backend:<git-sha>
```

Avoid relying exclusively on:

```text
latest
```

for production deployment.

---

# 56. Deployment Environments

The project should maintain:

```text
Development
Testing
Production
```

Conceptually:

```text
feature branch
      ↓
Development
      ↓
Pull Request
      ↓
Testing
      ↓
Release
      ↓
Production
```

---

# 57. Development Environment

Characteristics:

* Docker Compose
* Local PostgreSQL
* Local Redis
* Local MinIO
* Development API
* Development frontend
* Debug logging

---

# 58. Testing Environment

Characteristics:

* Production-like containers
* Test database
* Test object storage
* Automated tests
* Seeded test data
* No production secrets

---

# 59. Production Environment

Characteristics:

* HTTPS
* Secure secrets
* Restricted network access
* Persistent storage
* Monitoring
* Backups
* Production database
* Production model artifacts
* Production logging

---

# 60. Deployment Configuration

The application must not hardcode:

```text
Database host
Redis host
MinIO host
AI provider keys
JWT secrets
API URLs
```

Configuration should be environment-driven.

---

# 61. Database Initialization

Production database setup:

```text
Start PostgreSQL
       ↓
Run Alembic migrations
       ↓
Create required indexes
       ↓
Create initial administrative configuration
       ↓
Start application
```

Database initialization scripts must be idempotent where possible.

---

# 62. Initial Admin Account

The production system must not ship with a hardcoded default password.

Recommended process:

```text
Deploy
   ↓
Secure initialization
   ↓
Create Admin
   ↓
Force credential configuration
```

---

# 63. Frontend Build

Production Next.js flow:

```text
Install dependencies
       ↓
Type checking
       ↓
Lint
       ↓
Build
       ↓
Production container
```

The frontend must use production API configuration.

---

# 64. Backend Build

Production FastAPI flow:

```text
Install dependencies
       ↓
Run tests
       ↓
Build image
       ↓
Run migrations
       ↓
Start application
```

---

# 65. Worker Build

The worker image should contain:

```text
Python
Celery
scikit-learn
pandas
NumPy
Scapy
ML dependencies
```

The worker image should not expose unnecessary public ports.

---

# 66. Deployment Rollback

Every production deployment must be reversible.

Example:

```text
Version 1.1
   ↓
Problem detected
   ↓
Rollback
   ↓
Version 1.0
```

Database migrations must be designed carefully so application rollback does not corrupt data.

---

# 67. Zero-Downtime Considerations

Future production deployments should support:

```text
New Version
     ↓
Health Check
     ↓
Traffic Migration
     ↓
Old Version Removed
```

This becomes more important when multiple backend replicas are introduced.

---

# 68. Security Boundaries

The deployment should follow:

```text
PUBLIC
  │
  ▼
Reverse Proxy
  │
  ├──────────────┐
  ▼              ▼
Frontend       FastAPI
                  │
        ┌─────────┼─────────┐
        ▼         ▼         ▼
    PostgreSQL  Redis      MinIO
                  │
                  ▼
               Workers
```

Only the minimum required interfaces should be exposed between layers.

---

# 69. Dependency Management

All dependencies must be version controlled.

Backend:

```text
requirements.txt
```

or:

```text
pyproject.toml
```

Frontend:

```text
package.json
package-lock.json
```

Docker base images should use controlled versions.

---

# 70. Vulnerability Scanning

CI should eventually scan:

```text
Python dependencies
Node dependencies
Docker images
```

Potential tools:

```text
Trivy
Dependabot
pip-audit
npm audit
```

The exact security tooling may evolve.

---

# 71. Resource Observability

The deployment should monitor:

```text
CPU
Memory
Disk
Network
Container restarts
Queue depth
Database connections
```

Resource exhaustion should generate operational alerts separately from security alerts.

---

# 72. Operational Alerts vs Security Alerts

These concepts must remain separate.

### Security Alert

Example:

```text
Potential Data Exfiltration
```

### Operational Alert

Example:

```text
Celery Queue Backlog High
```

The SOC dashboard may eventually expose both, but they should use separate classifications.

---

# 73. Local Full-Stack Startup

The target developer experience is:

```bash
git clone <repository>
cd SentinelAI-SOC
docker compose up --build
```

Then:

```text
Frontend → localhost:3000
API      → localhost:8000
API Docs → localhost:8000/docs
```

The complete application should be usable without manually installing PostgreSQL, Redis, or MinIO on the host machine.

---

# 74. Production Deployment Principle

The first production deployment should prioritize:

```text
Reproducibility
Security
Observability
Backup
Simplicity
```

rather than premature infrastructure complexity.

---

# 75. Future Kubernetes Architecture

Kubernetes is a future scaling option.

Conceptually:

```text
                    Ingress
                       │
              ┌────────┴────────┐
              ▼                 ▼
         Frontend Pods      API Pods
                                │
                 ┌──────────────┼──────────────┐
                 ▼              ▼              ▼
              Redis         PostgreSQL       Storage
                 │
                 ▼
             Worker Pods
                 │
          ┌──────┴──────┐
          ▼             ▼
         BFF       ML Workers
```

Kubernetes should only be introduced when there is a real requirement for:

* Horizontal scaling
* High availability
* Multi-node workloads
* Independent service scaling
* Production operational maturity

---

# 76. Cloud Deployment

The architecture should remain portable across cloud providers.

Potential deployment targets:

```text
AWS
Azure
Google Cloud
```

Possible managed replacements:

```text
Managed PostgreSQL
Managed Redis
Object Storage
Container Registry
Container Platform
Secret Manager
Monitoring
```

The application should avoid unnecessary provider-specific coupling.

---

# 77. Deployment Checklist

Before production:

```text
[ ] HTTPS configured
[ ] Secrets configured
[ ] Database migrations tested
[ ] PostgreSQL backups configured
[ ] Object storage persistence configured
[ ] Redis secured
[ ] CORS restricted
[ ] Upload limits configured
[ ] Authentication enabled
[ ] RBAC enabled
[ ] Audit logging enabled
[ ] Health checks working
[ ] Worker monitoring enabled
[ ] ML model version registered
[ ] Docker images scanned
[ ] CI pipeline passing
[ ] Rollback procedure tested
```

---

# 78. Deployment Completion Criteria

The deployment architecture is considered implementation-ready when:

* Docker Compose can start all required services.
* Services communicate through internal networking.
* PostgreSQL persistence works.
* Redis/Celery processing works.
* MinIO persistence works.
* Backend health checks work.
* Worker processing works.
* Environment variables are documented.
* Secrets are excluded from Git.
* Database migrations are automated.
* File uploads survive service restarts.
* ML model artifacts are versioned.
* CI can build and test the application.
* Production deployment has a documented rollback strategy.

---

# 79. Next Document

The next documentation artifact is:

```text
08_IMPLEMENTATION_ROADMAP.md
```

This document will convert all previous specifications into an executable development plan.

It will define:

```text
Documentation
      ↓
Repository Setup
      ↓
Database
      ↓
Backend Foundation
      ↓
Authentication
      ↓
Log Processing
      ↓
PCAP Processing
      ↓
BFF
      ↓
Isolation Forest
      ↓
Alerts
      ↓
Dashboard Integration
      ↓
Threat Intelligence
      ↓
Reports
      ↓
AI Copilot
      ↓
Testing
      ↓
Docker
      ↓
Deployment
```

After `08_IMPLEMENTATION_ROADMAP.md`, the architecture/documentation phase will be complete and we can move into **actual implementation**.
