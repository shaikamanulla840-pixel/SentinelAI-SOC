# SentinelAI SOC

## Implementation Roadmap

**Version:** 1.0
**Project:** AI-Powered Log Anomaly Detection & SOC Dashboard
**Implementation Strategy:** Incremental Full-Stack Development
**Primary Frontend:** Next.js 15 + TypeScript
**Primary Backend:** FastAPI + Python 3.12
**Database:** PostgreSQL
**Queue:** Redis + Celery
**Object Storage:** MinIO
**ML:** Behavioral Feature Fusion + Isolation Forest

---

# 1. Purpose

This document converts the SentinelAI SOC product and technical specifications into an executable implementation plan.

The roadmap defines:

* Development order
* Module dependencies
* Repository structure
* Backend implementation
* Database implementation
* ML implementation
* Frontend implementation
* Testing
* Containerization
* Deployment
* Documentation
* Release milestones

The project should be implemented incrementally.

No major subsystem should be developed independently of the documented architecture.

---

# 2. Source-of-Truth Documents

The implementation is based on:

```text
01_PRD.md
02_SYSTEM_ARCHITECTURE.md
03_DATABASE_SCHEMA.md
04_API_SPECIFICATION.md
05_UI_UX_SPECIFICATION.md
06_ML_PIPELINE.md
07_DEPLOYMENT_ARCHITECTURE.md
08_IMPLEMENTATION_ROADMAP.md
```

Dependency relationship:

```text
PRD
 ↓
System Architecture
 ↓
Database Schema
 ↓
API Specification
 ↓
UI/UX Specification
 ↓
ML Pipeline
 ↓
Deployment Architecture
 ↓
Implementation Roadmap
 ↓
Actual Code
```

---

# 3. Implementation Philosophy

The project will follow:

```text
Design
  ↓
Contract
  ↓
Implementation
  ↓
Testing
  ↓
Integration
  ↓
Deployment
```

The following principles apply:

### Principle 1 — Backend Before Frontend Integration

The frontend may initially use mock data.

However, production functionality must eventually use the FastAPI APIs.

---

### Principle 2 — Database Before Business Logic

Database models and migrations must exist before implementing complex services that depend on them.

---

### Principle 3 — ML as an Independent Module

The BFF and Isolation Forest implementation must be independently testable.

---

### Principle 4 — API Contract First

Backend endpoints must follow:

```text
04_API_SPECIFICATION.md
```

The frontend must consume the documented API rather than inventing its own data contracts.

---

### Principle 5 — No Premature Complexity

The initial implementation should prioritize:

```text
Working
Testable
Maintainable
Deployable
```

before introducing:

```text
Kubernetes
Kafka
Microservice proliferation
Distributed ML infrastructure
```

---

# 4. Overall Implementation Roadmap

```text
PHASE 0
Repository & Documentation
        ↓
PHASE 1
Project Foundation
        ↓
PHASE 2
Database & Backend Foundation
        ↓
PHASE 3
Authentication & Authorization
        ↓
PHASE 4
Log Processing
        ↓
PHASE 5
PCAP Processing
        ↓
PHASE 6
BFF Detection Engine
        ↓
PHASE 7
Isolation Forest
        ↓
PHASE 8
Alert & Incident Management
        ↓
PHASE 9
Dashboard API Integration
        ↓
PHASE 10
Frontend Production Integration
        ↓
PHASE 11
Threat Intelligence
        ↓
PHASE 12
Reports
        ↓
PHASE 13
AI Copilot
        ↓
PHASE 14
Testing & Security
        ↓
PHASE 15
Docker & Deployment
        ↓
PHASE 16
Production Release
```

---

# 5. Phase 0 — Documentation & Repository

## Status

```text
COMPLETE
```

Completed documents:

```text
01_PRD.md
02_SYSTEM_ARCHITECTURE.md
03_DATABASE_SCHEMA.md
04_API_SPECIFICATION.md
05_UI_UX_SPECIFICATION.md
06_ML_PIPELINE.md
07_DEPLOYMENT_ARCHITECTURE.md
08_IMPLEMENTATION_ROADMAP.md
```

Purpose:

Create a stable technical foundation before implementation.

---

# 6. Phase 1 — Repository Foundation

## Objective

Create the actual source-code repository structure.

Recommended repository:

```text
SentinelAI-SOC/
│
├── docs/
│
├── frontend/
│
├── backend/
│
├── ml-engine/
│
├── tests/
│
├── deployment/
│
├── scripts/
│
├── .github/
│
├── .gitignore
├── README.md
└── docker-compose.yml
```

---

# 7. Git Repository

Initialize:

```text
GitHub
   ↓
SentinelAI-SOC repository
   ↓
Local clone
   ↓
VS Code
```

Recommended branches:

```text
main
develop
feature/*
```

Initial development should occur through feature branches.

---

# 8. Repository README

The root `README.md` should eventually contain:

* Project overview
* Architecture
* Features
* Technology stack
* Screenshots
* Installation
* Development
* API documentation
* ML pipeline
* Docker instructions
* Research information
* Deployment instructions

---

# 9. Phase 2 — Project Foundation

## Objective

Create the frontend and backend skeleton.

---

## Backend

Initialize:

```text
backend/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── api/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   ├── database/
│   ├── auth/
│   ├── parsers/
│   ├── ml/
│   └── utils/
│
├── tests/
├── requirements.txt
└── Dockerfile
```

---

## Frontend

Initialize:

```text
frontend/
├── app/
├── components/
├── hooks/
├── lib/
├── stores/
├── types/
├── public/
├── package.json
└── Dockerfile
```

---

# 10. Backend Bootstrap

Implement:

```text
FastAPI application
CORS
Configuration
Logging
Exception handling
Health endpoint
API versioning
```

Initial endpoint:

```text
GET /health
```

Expected:

```json
{
  "status": "healthy"
}
```

---

# 11. Frontend Bootstrap

Implement:

```text
Next.js application
TypeScript
Tailwind
ShadCN
Global layout
Sidebar
Top navigation
Theme
Routing
```

The existing v0 design should serve as the visual reference.

Do not discard the established SentinelAI SOC design unnecessarily.

---

# 12. Phase 3 — Database Implementation

## Objective

Implement the PostgreSQL schema defined in:

```text
03_DATABASE_SCHEMA.md
```

---

## Database Tasks

Implement:

```text
SQLAlchemy models
Alembic migrations
Indexes
Relationships
Constraints
Timestamps
UUID identifiers
```

---

# 13. Initial Tables

The initial database implementation should cover:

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

Additional supporting tables may be introduced when required by the implementation.

Any schema change must be reflected in:

```text
03_DATABASE_SCHEMA.md
```

---

# 14. Database Testing

Verify:

```text
Database connection
Migrations
Insert
Update
Delete
Foreign keys
Indexes
Constraints
Transactions
```

No business module should proceed until the database foundation is stable.

---

# 15. Phase 4 — Authentication & Authorization

## Objective

Implement secure access to SentinelAI SOC.

---

## Authentication

Implement:

```text
Register
Login
Logout
Token refresh
Forgot password
Password reset
```

Authentication mechanism:

```text
JWT
```

---

# 16. RBAC

Roles:

```text
ADMIN
ANALYST
VIEWER
```

Example:

| Capability         | Admin | Analyst | Viewer |
| ------------------ | ----: | ------: | -----: |
| Dashboard          |     ✅ |       ✅ |      ✅ |
| Upload Logs        |     ✅ |       ✅ |      ❌ |
| Upload PCAP        |     ✅ |       ✅ |      ❌ |
| Investigate Alerts |     ✅ |       ✅ |   View |
| Manage Incidents   |     ✅ |       ✅ |      ❌ |
| Reports            |     ✅ |       ✅ |   View |
| User Management    |     ✅ |       ❌ |      ❌ |
| Settings           |     ✅ | Limited |      ❌ |

The backend must enforce permissions.

Frontend visibility alone is not security.

---

# 17. MFA

MFA is an architectural requirement.

Initial implementation may begin with:

```text
Email + Password
```

followed by MFA implementation before production hardening.

---

# 18. Phase 5 — Log Processing

## Objective

Create the complete log ingestion pipeline.

```text
Upload
 ↓
Storage
 ↓
Job
 ↓
Parser
 ↓
Structured Logs
 ↓
Feature Extraction
```

---

# 19. Log Upload

Implement:

```text
POST /api/v1/logs/upload
```

Features:

* Multipart upload
* File validation
* Size limits
* Filename sanitization
* MinIO storage
* Job creation

---

# 20. Log Parser

Implement:

```text
Timestamp
User
Host
Source IP
Process
Severity
Message
Command
```

The parser must be independently unit tested.

---

# 21. Log Processing Job

Use:

```text
FastAPI
 ↓
Celery
 ↓
Redis
 ↓
Worker
```

Processing states:

```text
QUEUED
PROCESSING
COMPLETED
FAILED
```

---

# 22. Phase 6 — PCAP Processing

## Objective

Implement network telemetry processing.

Flow:

```text
PCAP Upload
 ↓
MinIO
 ↓
Celery
 ↓
Scapy
 ↓
Packet Records
 ↓
Network Features
```

---

# 23. PCAP Parser

Extract:

```text
Source IP
Destination IP
Protocol
Timestamp
Packet Bytes
```

Calculate:

```text
Traffic Volume
Source IP Distribution
IP Entropy
```

---

# 24. PCAP Analytics

Implement:

```text
Packet count
Total bytes
Protocol distribution
Top source IPs
Top destination IPs
Traffic timeline
```

---

# 25. Phase 7 — Behavioral Feature Fusion

## Objective

Implement the core research contribution.

Feature pipeline:

```text
Logs
 ↓
mi
ki
ℓi

PCAP
 ↓
bi
Hip

Commands
 ↓
Hcmd

Combined
 ↓
ρexfil
```

Final vector:

```text
X = [
    mi,
    ki,
    ℓi,
    Hcmd,
    ρexfil
]
```

---

# 26. Command Entropy

Implement:

```text
Hcmd(u)
```

with:

```text
p(c|u)
```

and Laplace smoothing where required.

Unit tests must cover:

```text
Repeated commands
Diverse commands
Single command
Insufficient history
Empty command history
```

---

# 27. Exfiltration Risk

Implement:

```text
ρexfil
```

using:

```text
Keyword Score
+
90th percentile traffic baseline
```

The percentile baseline must not leak information from held-out evaluation data.

---

# 28. BFF Testing

Test:

```text
Normal behavior
Exfiltration behavior
Privilege escalation behavior
Missing PCAP
Missing command history
High network volume
Low network volume
High keyword count
```

---

# 29. Phase 8 — Isolation Forest

## Objective

Integrate the BFF vector with Isolation Forest.

```text
BFF Vector
   ↓
Preprocessor
   ↓
Isolation Forest
   ↓
Anomaly Score
```

---

# 30. Model Configuration

Initial research-inspired configuration:

```text
n_estimators = 100
max_samples = 256
```

Contamination must remain configurable.

Do not automatically treat:

```text
10%
```

as the true production anomaly rate.

---

# 31. Training Pipeline

Implement:

```text
Dataset
 ↓
Validation
 ↓
Feature Extraction
 ↓
BFF
 ↓
Preprocessing
 ↓
Isolation Forest
 ↓
Evaluation
 ↓
Model Artifact
```

---

# 32. Model Artifacts

Store:

```text
model.joblib
preprocessor.joblib
metadata.json
feature_schema.json
```

Each model receives a version.

Example:

```text
bff-iforest-v1.0
```

---

# 33. Inference Pipeline

Production inference:

```text
New Telemetry
 ↓
BFF
 ↓
Stored Preprocessor
 ↓
Stored Model
 ↓
Anomaly Score
 ↓
Priority Engine
```

The inference service must not retrain the model automatically.

---

# 34. Phase 9 — Priority Engine & Alerts

## Objective

Convert model output into actionable SOC alerts.

---

# 35. Priority Engine

Initial rules:

```text
CRITICAL:
score > 0.85 AND ρexfil = 1

HIGH:
score > 0.75

MEDIUM:
score > 0.60

LOW:
score <= 0.60
```

Thresholds must be configurable.

---

# 36. Alert Creation

Create:

```text
alert_id
log_id
user
host
source_ip
threat_type
severity
anomaly_score
confidence_score
Hcmd
ρexfil
model_version
timestamp
```

---

# 37. Alert API

Implement:

```text
GET    /api/v1/alerts
GET    /api/v1/alerts/{id}
PATCH  /api/v1/alerts/{id}
POST   /api/v1/alerts/{id}/assign
POST   /api/v1/alerts/{id}/acknowledge
POST   /api/v1/alerts/{id}/resolve
```

Follow:

```text
04_API_SPECIFICATION.md
```

exactly.

---

# 38. Phase 10 — Incident Management

## Objective

Allow analysts to group and investigate alerts.

Implement:

```text
Create Incident
Update Incident
Assign Analyst
Add Notes
Add Alerts
Change Status
Resolve Incident
Close Incident
```

---

# 39. Incident Workflow

```text
Alert
 ↓
Investigation
 ↓
Incident
 ↓
Assignment
 ↓
Evidence Collection
 ↓
Containment
 ↓
Resolution
 ↓
Closure
```

---

# 40. Phase 11 — Dashboard Backend

## Objective

Replace v0 demo values with real backend data.

---

# 41. Dashboard Metrics

Implement:

```text
Total Logs Processed
Threats Detected
Critical Alerts
Active Incidents
```

API:

```text
GET /api/v1/dashboard/overview
```

---

# 42. Dashboard Charts

Implement API-driven:

```text
Threat Severity Distribution
Activity Heatmap
Threat Timeline
Anomaly Trend
Alert Distribution
```

The frontend must not hardcode operational metrics.

---

# 43. Research Metrics

Display separately:

```text
Research Evaluation
```

Example:

```text
Precision
Recall
F1
```

Do not mix these with:

```text
Live SOC Metrics
```

---

# 44. Phase 12 — Frontend Production Integration

## Objective

Connect the existing v0-inspired frontend to the real APIs.

---

# 45. Integration Order

```text
Authentication
 ↓
Layout
 ↓
Dashboard
 ↓
Log Upload
 ↓
PCAP Upload
 ↓
Alerts
 ↓
Alert Investigation
 ↓
Incidents
 ↓
Threat Intelligence
 ↓
Reports
 ↓
AI Copilot
```

---

# 46. API Client

Create:

```text
frontend/lib/api/
```

Recommended organization:

```text
api/
├── auth.ts
├── dashboard.ts
├── logs.ts
├── pcap.ts
├── alerts.ts
├── incidents.ts
├── threat-intelligence.ts
├── reports.ts
└── copilot.ts
```

---

# 47. React Query

Use React Query for:

```text
Dashboard
Alerts
Incidents
Threat Intelligence
Reports
Job Status
```

Implement:

```text
Caching
Refetching
Loading
Errors
Polling
```

---

# 48. Log Upload UI

Connect the existing UI to:

```text
POST /api/v1/logs/upload
```

Then poll:

```text
GET /api/v1/logs/jobs/{job_id}
```

Display:

```text
Upload
 ↓
Queued
 ↓
Processing
 ↓
Completed
 ↓
Results
```

---

# 49. PCAP Upload UI

Connect to:

```text
POST /api/v1/pcap/upload
```

Then:

```text
GET /api/v1/pcap/jobs/{job_id}
```

Display:

```text
Packet count
Protocol distribution
Traffic statistics
```

---

# 50. Alert Investigation UI

Connect alert rows to:

```text
GET /api/v1/alerts/{alert_id}
```

Display:

```text
IF Score
Hcmd
ρexfil
Threat Type
Evidence
User
Host
Network Context
```

---

# 51. Behavioral Visualization

The existing v0 BFF visualization should become API-driven.

Display:

```text
Command Entropy
Exfiltration Risk
Isolation Forest Score
Behavioral Risk Index
```

The visual design should remain consistent with the established prototype.

---

# 52. Phase 13 — Threat Intelligence

## Objective

Implement threat-intelligence enrichment.

Initial features:

```text
IOC lookup
IP reputation
Domain reputation
Hash lookup
MITRE mapping
```

---

# 53. Threat Intelligence Architecture

```text
Alert
 ↓
Extract IOC
 ↓
Threat Intelligence Service
 ↓
External Provider
 ↓
Normalize Result
 ↓
Store
 ↓
Display
```

External providers should be abstracted behind a service interface.

This allows providers to be replaced later.

---

# 54. Phase 14 — Reports

## Objective

Generate downloadable security reports.

Report types:

```text
Executive Report
Incident Report
Analyst Report
Technical Report
```

Formats:

```text
PDF
CSV
```

---

# 55. Report Pipeline

```text
Report Request
 ↓
FastAPI
 ↓
Celery
 ↓
Report Generator
 ↓
MinIO
 ↓
Report Record
 ↓
Download
```

---

# 56. Phase 15 — AI Security Copilot

## Objective

Implement a security-focused AI assistant.

---

# 57. Copilot Capabilities

Initial capabilities:

```text
Explain Alert
Explain Hcmd
Explain IF Score
Explain Exfiltration Risk
Summarize Incident
Find Related Alerts
Generate Incident Report
Root Cause Analysis
```

---

# 58. Copilot Context

The Copilot may access only approved application context:

```text
Alerts
Incidents
Detection Results
Threat Intelligence
Relevant Logs
```

It must not receive unrestricted database access.

---

# 59. Copilot Architecture

```text
Analyst
 ↓
Next.js
 ↓
FastAPI
 ↓
Copilot Service
 ↓
Context Builder
 ↓
AI Provider
 ↓
Response
 ↓
Analyst
```

---

# 60. Copilot Security

Requirements:

* Server-side API keys
* Authentication
* RBAC
* Context filtering
* Prompt injection defenses
* Sensitive-data filtering
* Audit logging

---

# 61. Phase 16 — Testing

Testing must happen continuously rather than only at the end.

---

# 62. Backend Unit Tests

Test:

```text
Authentication
Authorization
Validation
Database services
Log parser
PCAP parser
Alert service
Incident service
Report service
```

---

# 63. ML Unit Tests

Test:

```text
Message length
Keyword score
Severity
Command entropy
Exfiltration risk
BFF vector
Feature preprocessing
Isolation Forest
Score normalization
Priority engine
```

---

# 64. API Tests

Test:

```text
Authentication
Logs
PCAP
Detection
Alerts
Incidents
Threat Intelligence
Reports
Copilot
```

Verify:

```text
Status codes
Request validation
Response schema
Authentication
Authorization
Pagination
Errors
```

---

# 65. Frontend Tests

Test:

```text
Navigation
Authentication
Upload
Dashboard
Alert table
Filters
Investigation
Forms
Error states
Loading states
```

---

# 66. End-to-End Test

The most important end-to-end workflow:

```text
User Login
   ↓
Upload Log
   ↓
Upload PCAP
   ↓
Processing
   ↓
Feature Extraction
   ↓
BFF
   ↓
Isolation Forest
   ↓
Priority Engine
   ↓
Alert
   ↓
Dashboard
   ↓
Investigation
   ↓
Incident
   ↓
AI Copilot
   ↓
Report
```

This workflow should eventually be executable in an automated test environment.

---

# 67. Security Testing

Test:

```text
Authentication bypass
Authorization bypass
JWT validation
SQL injection
File upload abuse
Path traversal
XSS
CSRF where applicable
Rate limiting
Sensitive information exposure
```

Uploaded files must be treated as untrusted.

---

# 68. Performance Testing

Measure:

```text
API latency
Log processing throughput
PCAP processing throughput
ML inference latency
Database query performance
Dashboard load time
Report generation time
```

Performance targets should be established after obtaining baseline measurements.

---

# 69. Phase 17 — Dockerization

## Objective

Containerize the complete application.

Services:

```text
frontend
backend
worker
postgres
redis
minio
```

---

# 70. Docker Validation

Verify:

```text
docker compose up
```

starts the entire system.

Test:

```text
Frontend
API
Database
Queue
Worker
Storage
ML
```

---

# 71. Phase 18 — CI/CD

Implement GitHub Actions.

Initial workflow:

```text
Push / Pull Request
        ↓
Lint
        ↓
Unit Tests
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

# 72. CI Security

Add:

```text
Dependency scanning
Secret detection
Container scanning
```

Potential tools:

```text
Dependabot
Trivy
pip-audit
npm audit
```

---

# 73. Phase 19 — Deployment

Initial target:

```text
Docker Compose
```

Deployment sequence:

```text
Build Images
 ↓
Configure Environment
 ↓
Provision Database
 ↓
Run Migrations
 ↓
Start Redis
 ↓
Start MinIO
 ↓
Start Worker
 ↓
Start FastAPI
 ↓
Start Frontend
 ↓
Health Checks
```

---

# 74. Production Hardening

Before public deployment:

```text
HTTPS
Secure cookies
CORS restrictions
Rate limiting
Secret management
Database backups
Object storage backups
Audit logging
Monitoring
Container security
File upload limits
```

---

# 75. Phase 20 — Documentation During Implementation

Documentation must evolve with the code.

Whenever implementation changes:

```text
Code
 ↓
Documentation Update
```

Examples:

If an API changes:

```text
04_API_SPECIFICATION.md
```

must change.

If a database table changes:

```text
03_DATABASE_SCHEMA.md
```

must change.

If the ML pipeline changes:

```text
06_ML_PIPELINE.md
```

must change.

---

# 76. Git Commit Strategy

Commits should represent meaningful changes.

Examples:

```text
docs: add implementation roadmap

feat(auth): implement JWT authentication

feat(logs): add log upload pipeline

feat(ml): implement command entropy

feat(ml): implement BFF fusion

feat(detection): integrate isolation forest

feat(alerts): add alert investigation API

feat(ui): connect dashboard to API

test(ml): add BFF regression tests

chore(docker): add compose deployment
```

Avoid large commits containing unrelated changes.

---

# 77. Milestone Structure

## Milestone 1

```text
Repository
+
Backend
+
Frontend
+
Database
```

---

## Milestone 2

```text
Authentication
+
Log Upload
+
PCAP Upload
```

---

## Milestone 3

```text
BFF
+
Isolation Forest
+
Alert Generation
```

---

## Milestone 4

```text
Dashboard
+
Alerts
+
Incidents
```

---

## Milestone 5

```text
Threat Intelligence
+
Reports
+
AI Copilot
```

---

## Milestone 6

```text
Testing
+
Security
+
Docker
+
CI/CD
+
Deployment
```

---

# 78. Definition of Done

A feature is considered complete only when:

```text
Code
+
Tests
+
API Integration
+
Error Handling
+
Documentation
```

are complete.

For example, "Log Upload Complete" means:

```text
Frontend Upload
      +
FastAPI Endpoint
      +
File Validation
      +
MinIO Storage
      +
Celery Job
      +
Parser
      +
Database Record
      +
Processing Status
      +
Tests
```

---

# 79. MVP Definition

The first SentinelAI SOC MVP should include:

```text
Authentication
        +
Dashboard
        +
Log Upload
        +
PCAP Upload
        +
BFF
        +
Isolation Forest
        +
Alert Center
        +
Incident Management
```

The MVP should produce a complete detection workflow:

```text
Telemetry
   ↓
Detection
   ↓
Alert
   ↓
Investigation
```

---

# 80. Version 1.0 Definition

Version 1.0 should additionally include:

```text
Threat Intelligence
Reports
AI Copilot
RBAC
Audit Logging
Docker
CI/CD
Production Deployment
```

---

# 81. Future Version

Potential future features:

```text
Real-time log streaming
Kafka
WebSockets
Advanced threat intelligence
MITRE ATT&CK automation
Advanced model monitoring
Model drift detection
Kubernetes
Multi-tenancy
Cloud-native deployment
Advanced LLM agents
```

These are not required for the initial implementation.

---

# 82. Research Reproducibility

The project should maintain a dedicated research/evaluation workflow separate from production inference.

```text
Research
   ↓
Synthetic Dataset
   ↓
Cross Validation
   ↓
Metrics
   ↓
Paper Results
```

Production:

```text
Real Telemetry
   ↓
BFF
   ↓
Production Model
   ↓
SOC Alerts
```

The two workflows must not be confused.

---

# 83. Research Dataset

The research evaluation currently references:

```text
Normal: 9,000
Exfiltration: 540
Privilege Escalation: 540
Total: 10,080
```

This dataset should be preserved separately from production telemetry.

---

# 84. Research Baseline

The project should preserve the ability to compare:

```text
Log-only IF
Network-only IF
Full BFF
```

This allows future researchers/developers to reproduce the reported ablation comparisons.

---

# 85. Model Evaluation Gate

A candidate ML model should not automatically become production.

Required:

```text
Candidate Model
      ↓
Evaluation
      ↓
Regression Tests
      ↓
Performance Comparison
      ↓
Security Review
      ↓
Approval
      ↓
Production
```

---

# 86. Implementation Priority Matrix

| Feature             | Priority | Dependency         |
| ------------------- | -------- | ------------------ |
| Repository          | P0       | None               |
| Database            | P0       | Architecture       |
| FastAPI             | P0       | Architecture       |
| Authentication      | P0       | Database           |
| Log Upload          | P0       | Backend + Storage  |
| PCAP Upload         | P0       | Backend + Storage  |
| BFF                 | P0       | Log + PCAP         |
| Isolation Forest    | P0       | BFF                |
| Alerts              | P0       | Detection          |
| Dashboard           | P0       | APIs               |
| Incidents           | P1       | Alerts             |
| Threat Intelligence | P1       | Alerts             |
| Reports             | P1       | Database           |
| AI Copilot          | P1       | Alerts + Incidents |
| MFA                 | P1       | Authentication     |
| Advanced Monitoring | P2       | Deployment         |
| Kafka               | P2       | Streaming          |
| Kubernetes          | P2       | Scaling            |

---

# 87. Recommended Coding Order

The actual coding sequence should be:

```text
01. Repository Setup
        ↓
02. Backend Bootstrap
        ↓
03. PostgreSQL + Alembic
        ↓
04. Authentication
        ↓
05. MinIO
        ↓
06. Redis + Celery
        ↓
07. Log Upload
        ↓
08. Log Parser
        ↓
09. PCAP Upload
        ↓
10. PCAP Parser
        ↓
11. Feature Extraction
        ↓
12. Command Entropy
        ↓
13. Exfiltration Risk
        ↓
14. BFF
        ↓
15. Isolation Forest
        ↓
16. Priority Engine
        ↓
17. Alert Service
        ↓
18. Incident Service
        ↓
19. Dashboard APIs
        ↓
20. Frontend API Integration
        ↓
21. Threat Intelligence
        ↓
22. Reports
        ↓
23. AI Copilot
        ↓
24. Testing
        ↓
25. Docker
        ↓
26. CI/CD
        ↓
27. Deployment
```

---

# 88. First Implementation Target

The first coding milestone should NOT be the AI Copilot.

It should be:

```text
A user can log in,
upload a log file,
have SentinelAI process it,
run the BFF + Isolation Forest pipeline,
generate an alert,
and see that alert in the dashboard.
```

This establishes the core value proposition.

---

# 89. First Complete Vertical Slice

The first complete end-to-end slice should be:

```text
             SENTINELAI SOC
                  │
                  ▼
              Login
                  │
                  ▼
            Upload Log
                  │
                  ▼
              FastAPI
                  │
                  ▼
               MinIO
                  │
                  ▼
              Celery
                  │
                  ▼
             Log Parser
                  │
                  ▼
           Feature Extraction
                  │
                  ▼
                 BFF
                  │
                  ▼
          Isolation Forest
                  │
                  ▼
            Priority Engine
                  │
                  ▼
                Alert
                  │
                  ▼
             PostgreSQL
                  │
                  ▼
           Dashboard API
                  │
                  ▼
             Next.js UI
                  │
                  ▼
             SOC Analyst
```

Once this works, SentinelAI SOC has its first genuinely functional security-detection workflow.

---

# 90. Final Implementation Architecture

The completed system should ultimately look like:

```text
                         SENTINELAI SOC
                               │
                 ┌─────────────┴─────────────┐
                 │                           │
                 ▼                           ▼
             Next.js                     FastAPI
             Frontend                     Backend
                 │                           │
                 │             ┌─────────────┼─────────────┐
                 │             │             │             │
                 │             ▼             ▼             ▼
                 │         PostgreSQL      Redis          MinIO
                 │             │             │             │
                 │             │             ▼             │
                 │             │          Celery            │
                 │             │             │              │
                 │             │             ▼              │
                 │             │       ML / BFF Engine      │
                 │             │             │              │
                 │             │             ▼              │
                 │             │     Isolation Forest       │
                 │             │             │              │
                 │             └─────────────┼──────────────┘
                 │                           │
                 └───────────────────────────┘
                               │
                               ▼
                         SOC Analyst
```

---

# 91. Final Success Criteria

SentinelAI SOC reaches the first production-ready milestone when an analyst can:

```text
1. Authenticate
        ↓
2. Upload logs
        ↓
3. Upload PCAP
        ↓
4. Process telemetry
        ↓
5. Generate behavioral features
        ↓
6. Run Isolation Forest
        ↓
7. Generate anomaly scores
        ↓
8. Generate prioritized alerts
        ↓
9. Investigate alerts
        ↓
10. Create/manage incidents
        ↓
11. View dashboard analytics
        ↓
12. Query threat intelligence
        ↓
13. Generate reports
        ↓
14. Ask AI Copilot for explanations
```

while the system maintains:

```text
Authentication
Authorization
Auditability
Data persistence
Model versioning
Testing
Security
Observability
Reproducibility
```

---

# 92. Documentation Phase Completion

At this point the SentinelAI SOC planning/documentation layer is complete:

```text
01_PRD.md
        ↓
02_SYSTEM_ARCHITECTURE.md
        ↓
03_DATABASE_SCHEMA.md
        ↓
04_API_SPECIFICATION.md
        ↓
05_UI_UX_SPECIFICATION.md
        ↓
06_ML_PIPELINE.md
        ↓
07_DEPLOYMENT_ARCHITECTURE.md
        ↓
08_IMPLEMENTATION_ROADMAP.md
```

The project is now ready to transition from:

```text
DESIGN
```

to:

```text
IMPLEMENTATION
```

---

# 93. Next Step

The next action should be:

```text
CREATE THE REPOSITORY CODEBASE
```

Before writing the application logic, initialize:

```text
frontend/
backend/
ml-engine/
tests/
deployment/
scripts/
```

Then implement the first vertical slice:

```text
Authentication
        ↓
Database
        ↓
Log Upload
        ↓
Log Parser
        ↓
BFF
        ↓
Isolation Forest
        ↓
Alert
        ↓
Dashboard
```

This becomes the foundation on which the remaining SentinelAI SOC modules are built.
