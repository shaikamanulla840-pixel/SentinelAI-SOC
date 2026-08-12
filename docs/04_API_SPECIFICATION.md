# 04. API Specification









# SentinelAI SOC

## API Specification Document

**Version:** 1.0
**Project:** AI-Powered Log Anomaly Detection & SOC Dashboard
**Backend:** FastAPI
**Database:** PostgreSQL
**API Style:** REST
**API Version:** `/api/v1`

---

# 1. API Overview

The SentinelAI SOC API provides the communication layer between the Next.js frontend, FastAPI backend, PostgreSQL database, BFF detection engine, Isolation Forest service, threat-intelligence services, reporting engine, and AI Security Copilot.

```text
Frontend
    │
    ▼
FastAPI REST API
    │
    ├── Authentication
    ├── Dashboard
    ├── Logs
    ├── PCAP
    ├── Detection
    ├── Alerts
    ├── Incidents
    ├── Threat Intelligence
    ├── Reports
    ├── Copilot
    └── Audit
            │
            ▼
      Service Layer
            │
     ┌──────┼────────┐
     ▼      ▼        ▼
 PostgreSQL Redis   ML Engine
                    │
                    ├── BFF
                    └── Isolation Forest
```

---

# 2. Base URL

Development:

```text
http://localhost:8000/api/v1
```

Production:

```text
https://<domain>/api/v1
```

The production URL must be configured through environment variables and must never be hardcoded into the frontend.

---

# 3. API Conventions

## HTTP Methods

| Method | Purpose                     |
| ------ | --------------------------- |
| GET    | Retrieve resources          |
| POST   | Create/process resources    |
| PUT    | Replace/update resources    |
| PATCH  | Partial update              |
| DELETE | Delete/deactivate resources |

---

# 4. Authentication

Authentication uses JWT access tokens.

```http
Authorization: Bearer <access_token>
```

Access tokens must not be stored in insecure browser storage.

Recommended production approach:

* Secure HTTP-only cookies
* Short-lived access tokens
* Refresh-token rotation

---

# 5. Standard Response Format

## Success

```json
{
  "success": true,
  "data": {},
  "message": "Request completed successfully"
}
```

## Error

```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "The requested resource was not found",
    "details": {}
  }
}
```

---

# 6. HTTP Status Codes

| Status | Meaning                            |
| ------ | ---------------------------------- |
| 200    | Successful request                 |
| 201    | Resource created                   |
| 202    | Processing accepted asynchronously |
| 204    | Successful request with no content |
| 400    | Invalid request                    |
| 401    | Authentication required/invalid    |
| 403    | Insufficient permissions           |
| 404    | Resource not found                 |
| 409    | Resource conflict                  |
| 413    | File too large                     |
| 422    | Validation error                   |
| 429    | Rate limit exceeded                |
| 500    | Internal server error              |
| 503    | Service unavailable                |

---

# 7. Pagination

Collection endpoints use:

```text
?page=1&page_size=25
```

Maximum page size:

```text
100
```

Standard response:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "page_size": 25,
    "total": 250,
    "total_pages": 10
  }
}
```

---

# 8. Filtering and Sorting

Collection endpoints may support:

```text
?severity=CRITICAL
?status=NEW
?threat_type=EXFILTRATION
?sort_by=detected_at
?sort_order=desc
```

Filters must be validated against an allowlist of supported fields.

---

# 9. Authentication API

## 9.1 Login

```http
POST /api/v1/auth/login
```

Authentication:

**Public**

Request:

```json
{
  "email": "analyst@example.com",
  "password": "password"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "access_token": "<jwt>",
    "token_type": "bearer",
    "expires_in": 1800,
    "user": {
      "id": "uuid",
      "email": "analyst@example.com",
      "full_name": "SOC Analyst",
      "role": "ANALYST"
    }
  }
}
```

Validation:

* Valid email required
* Password required
* Account must be active

Errors:

* `401 INVALID_CREDENTIALS`
* `403 ACCOUNT_DISABLED`
* `429 RATE_LIMIT_EXCEEDED`

Database:

```text
users
audit_logs
```

---

# 10. Current User

## Get Current User

```http
GET /api/v1/auth/me
```

Authentication:

**Required**

Response:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "analyst@example.com",
    "full_name": "SOC Analyst",
    "role": "ANALYST",
    "mfa_enabled": true
  }
}
```

Database:

```text
users
```

---

# 11. Logout

```http
POST /api/v1/auth/logout
```

Authentication:

**Required**

Response:

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

The server must invalidate the refresh session/token where applicable.

---

# 12. Dashboard API

## 12.1 Security Overview

```http
GET /api/v1/dashboard/overview
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST
* VIEWER

Response:

```json
{
  "success": true,
  "data": {
    "total_logs": 2847531,
    "threats_detected": 127,
    "critical_alerts": 12,
    "active_incidents": 4,
    "logs_processed_today": 18240
  }
}
```

Values must be calculated from database records.

They must not be hardcoded.

Database:

```text
logs
anomaly_results
alerts
incidents
```

---

# 13. Dashboard Threat Distribution

```http
GET /api/v1/dashboard/threat-distribution
```

Authentication:

**Required**

Optional query:

```text
?from=<timestamp>&to=<timestamp>
```

Response:

```json
{
  "success": true,
  "data": {
    "critical": 12,
    "high": 38,
    "medium": 51,
    "low": 26
  }
}
```

Database:

```text
alerts
```

---

# 14. Dashboard Timeline

```http
GET /api/v1/dashboard/timeline
```

Authentication:

**Required**

Query:

```text
?from=<timestamp>
&to=<timestamp>
&interval=hour
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "timestamp": "2026-08-12T18:00:00Z",
      "alerts": 8,
      "critical": 1,
      "high": 3
    }
  ]
}
```

---

# 15. Dashboard Activity Heatmap

```http
GET /api/v1/dashboard/activity-heatmap
```

Authentication:

**Required**

Response:

```json
{
  "success": true,
  "data": [
    {
      "day": "Monday",
      "hour": 14,
      "event_count": 120
    }
  ]
}
```

---

# 16. Log Upload API

## Upload Log

```http
POST /api/v1/logs/upload
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST

Content type:

```text
multipart/form-data
```

Request:

```text
file=<log-file>
```

Supported initial formats:

```text
.log
.txt
.csv
.json
```

Validation:

* File required
* Maximum file size configured through environment
* Extension must be supported
* MIME type must be validated
* Filename must be sanitized
* SHA-256 checksum generated

Response:

```json
{
  "success": true,
  "data": {
    "job_id": "uuid",
    "file_id": "uuid",
    "status": "QUEUED"
  },
  "message": "Log processing queued"
}
```

Status:

**202 Accepted**

Database:

```text
users
logs
```

Storage:

```text
MinIO
```

Processing:

```text
Upload
 ↓
MinIO
 ↓
Celery Job
 ↓
Log Parser
 ↓
Feature Extraction
 ↓
BFF
 ↓
Isolation Forest
 ↓
Alerts
```

---

# 17. Log Processing Status

```http
GET /api/v1/logs/jobs/{job_id}
```

Authentication:

**Required**

Response:

```json
{
  "success": true,
  "data": {
    "job_id": "uuid",
    "status": "PROCESSING",
    "progress": 67,
    "total_entries": 10000,
    "processed_entries": 6700,
    "anomalies_detected": 42
  }
}
```

Possible states:

```text
QUEUED
PROCESSING
COMPLETED
FAILED
```

---

# 18. List Logs

```http
GET /api/v1/logs
```

Authentication:

**Required**

Query parameters:

```text
page
page_size
from
to
user_name
host
severity
source_ip
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "timestamp": "2026-08-12T18:30:00Z",
      "user_name": "admin",
      "host": "server-01",
      "severity": 3,
      "message": "authentication failure"
    }
  ],
  "pagination": {
    "page": 1,
    "page_size": 25,
    "total": 1000,
    "total_pages": 40
  }
}
```

Database:

```text
logs
```

---

# 19. Get Log

```http
GET /api/v1/logs/{log_id}
```

Authentication:

**Required**

Response includes:

* Raw log
* Parsed fields
* Features
* Detection result
* Related alert

Database:

```text
logs
log_features
anomaly_results
alerts
```

---

# 20. PCAP Upload API

```http
POST /api/v1/pcap/upload
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST

Content type:

```text
multipart/form-data
```

Supported formats:

```text
.pcap
.pcapng
```

Response:

```json
{
  "success": true,
  "data": {
    "job_id": "uuid",
    "pcap_file_id": "uuid",
    "status": "QUEUED"
  }
}
```

Status:

**202 Accepted**

Storage:

```text
MinIO
```

Processing:

```text
PCAP
 ↓
Scapy
 ↓
Packet Extraction
 ↓
Traffic Aggregation
 ↓
BFF
```

Database:

```text
pcap_files
parsed_packets
```

---

# 21. PCAP Processing Status

```http
GET /api/v1/pcap/jobs/{job_id}
```

Response:

```json
{
  "success": true,
  "data": {
    "job_id": "uuid",
    "status": "PROCESSING",
    "progress": 75,
    "packet_count": 100000,
    "processed_packets": 75000
  }
}
```

---

# 22. PCAP Statistics

```http
GET /api/v1/pcap/{pcap_file_id}/statistics
```

Authentication:

**Required**

Response:

```json
{
  "success": true,
  "data": {
    "packet_count": 100000,
    "total_bytes": 84000000,
    "protocols": {
      "TCP": 72000,
      "UDP": 24000,
      "ICMP": 4000
    },
    "top_source_ips": [],
    "top_destination_ips": []
  }
}
```

Database:

```text
pcap_files
parsed_packets
```

---

# 23. Detection API

## Run Detection

```http
POST /api/v1/detection/run
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST

Request:

```json
{
  "log_source_id": "uuid",
  "pcap_file_id": "uuid",
  "model_version": "bff-iforest-v1.0"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "job_id": "uuid",
    "status": "QUEUED",
    "model_version": "bff-iforest-v1.0"
  }
}
```

Status:

**202 Accepted**

---

# 24. Detection Job Status

```http
GET /api/v1/detection/jobs/{job_id}
```

Response:

```json
{
  "success": true,
  "data": {
    "job_id": "uuid",
    "status": "COMPLETED",
    "processed_logs": 10000,
    "anomalies_detected": 910
  }
}
```

---

# 25. Detection Result

```http
GET /api/v1/detection/results/{result_id}
```

Authentication:

**Required**

Response:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "log_id": "uuid",
    "model_version": "bff-iforest-v1.0",
    "anomaly_score": 0.91,
    "predicted_anomaly": true,
    "confidence_score": 0.94,
    "threat_type": "EXFILTRATION"
  }
}
```

Database:

```text
anomaly_results
logs
log_features
```

---

# 26. BFF Feature API

## Get Features

```http
GET /api/v1/detection/features/{log_id}
```

Authentication:

**Required**

Response:

```json
{
  "success": true,
  "data": {
    "message_length": 148,
    "keyword_score": 3,
    "severity_level": 2,
    "command_entropy": 0.72,
    "exfiltration_risk": 1,
    "packet_bytes": 8420000,
    "ip_entropy": 1.42
  }
}
```

---

# 27. Alerts API

## List Alerts

```http
GET /api/v1/alerts
```

Authentication:

**Required**

Query parameters:

```text
page
page_size
severity
status
threat_type
host
user_name
source_ip
from
to
sort_by
sort_order
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Potential Data Exfiltration",
      "severity": "CRITICAL",
      "threat_type": "EXFILTRATION",
      "anomaly_score": 0.91,
      "exfiltration_risk": true,
      "status": "NEW",
      "detected_at": "2026-08-12T18:40:00Z"
    }
  ],
  "pagination": {}
}
```

Database:

```text
alerts
```

---

# 28. Get Alert

```http
GET /api/v1/alerts/{alert_id}
```

Authentication:

**Required**

Response should include:

* Alert metadata
* Detection score
* BFF features
* Source log
* Related network information
* Threat intelligence
* Related incident
* Investigation history

Database:

```text
alerts
anomaly_results
log_features
logs
parsed_packets
threat_intelligence
incidents
```

---

# 29. Update Alert Status

```http
PATCH /api/v1/alerts/{alert_id}
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST

Request:

```json
{
  "status": "INVESTIGATING"
}
```

Allowed transitions must be validated by the backend.

Response:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "INVESTIGATING"
  }
}
```

Audit:

```text
audit_logs
```

---

# 30. Assign Alert

```http
POST /api/v1/alerts/{alert_id}/assign
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST

Request:

```json
{
  "analyst_id": "uuid"
}
```

Validation:

* Analyst must exist
* Analyst must be active
* User must have ANALYST or ADMIN role

---

# 31. Incidents API

## List Incidents

```http
GET /api/v1/incidents
```

Authentication:

**Required**

Query:

```text
page
page_size
status
severity
assigned_to
from
to
```

---

# 32. Create Incident

```http
POST /api/v1/incidents
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST

Request:

```json
{
  "title": "Potential Insider Exfiltration",
  "description": "Multiple suspicious transfer events detected",
  "severity": "CRITICAL",
  "alert_ids": [
    "uuid"
  ]
}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "OPEN"
  }
}
```

Database:

```text
incidents
alerts
audit_logs
```

---

# 33. Get Incident

```http
GET /api/v1/incidents/{incident_id}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Potential Insider Exfiltration",
    "severity": "CRITICAL",
    "status": "INVESTIGATING",
    "alerts": [],
    "timeline": [],
    "assigned_to": {}
  }
}
```

---

# 34. Update Incident

```http
PATCH /api/v1/incidents/{incident_id}
```

Authentication:

**Required**

Request:

```json
{
  "status": "CONTAINED"
}
```

Allowed statuses:

```text
OPEN
INVESTIGATING
CONTAINED
RESOLVED
CLOSED
```

---

# 35. Threat Intelligence API

## IOC Lookup

```http
GET /api/v1/threat-intelligence/ioc/{indicator}
```

Authentication:

**Required**

Response:

```json
{
  "success": true,
  "data": {
    "indicator": "203.0.113.10",
    "indicator_type": "IP",
    "reputation": "SUSPICIOUS",
    "confidence": 0.91,
    "sources": [],
    "mitre_techniques": []
  }
}
```

The actual external intelligence provider integrations are implementation-dependent.

---

# 36. Store Threat Intelligence Result

```http
POST /api/v1/threat-intelligence
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST

Request:

```json
{
  "indicator": "203.0.113.10",
  "indicator_type": "IP",
  "source": "external-provider",
  "reputation": "SUSPICIOUS",
  "confidence": 0.91
}
```

Database:

```text
threat_intelligence
```

---

# 37. Reports API

## Generate Report

```http
POST /api/v1/reports
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST

Request:

```json
{
  "report_type": "INCIDENT",
  "format": "PDF",
  "incident_id": "uuid"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "report_id": "uuid",
    "status": "QUEUED"
  }
}
```

Status:

**202 Accepted**

Processing should occur asynchronously.

---

# 38. Report Status

```http
GET /api/v1/reports/{report_id}
```

Response:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "COMPLETED",
    "format": "PDF",
    "download_url": "/api/v1/reports/uuid/download"
  }
}
```

---

# 39. Download Report

```http
GET /api/v1/reports/{report_id}/download
```

Authentication:

**Required**

Authorization:

The user must have permission to access the associated report.

---

# 40. AI Copilot API

## Send Message

```http
POST /api/v1/copilot/chat
```

Authentication:

**Required**

Roles:

* ADMIN
* ANALYST

Request:

```json
{
  "message": "Why was this alert classified as critical?",
  "alert_id": "uuid",
  "incident_id": "uuid"
}
```

Response:

```json
{
  "success": true,
  "data": {
    "chat_id": "uuid",
    "response": "The alert was classified as critical because...",
    "model": "configured-model"
  }
}
```

The Copilot service may use:

* Alert data
* BFF features
* Isolation Forest results
* Incident data
* Threat intelligence

as contextual information.

---

# 41. Copilot Conversation History

```http
GET /api/v1/copilot/chats/{chat_id}
```

Authentication:

**Required**

Response:

```json
{
  "success": true,
  "data": {
    "chat_id": "uuid",
    "messages": [
      {
        "role": "user",
        "message": "Explain this alert"
      },
      {
        "role": "assistant",
        "message": "The alert was triggered because..."
      }
    ]
  }
}
```

Database:

```text
copilot_chats
```

---

# 42. Audit API

## Get Audit Logs

```http
GET /api/v1/audit-logs
```

Authentication:

**Required**

Role:

**ADMIN**

Query:

```text
page
page_size
user_id
action
resource_type
from
to
```

Response:

```json
{
  "success": true,
  "data": [],
  "pagination": {}
}
```

Database:

```text
audit_logs
```

---

# 43. API-to-Database Mapping

| API Domain          | Primary Tables                           |
| ------------------- | ---------------------------------------- |
| Authentication      | users, audit_logs                        |
| Dashboard           | logs, anomaly_results, alerts, incidents |
| Logs                | logs, log_features                       |
| PCAP                | pcap_files, parsed_packets               |
| Detection           | log_features, anomaly_results            |
| Alerts              | alerts, anomaly_results                  |
| Incidents           | incidents, alerts                        |
| Threat Intelligence | threat_intelligence                      |
| Reports             | reports, incidents                       |
| Copilot             | copilot_chats, alerts, incidents         |
| Audit               | audit_logs                               |

---

# 44. Asynchronous Processing

The following operations must use background jobs:

```text
Large Log Upload
PCAP Processing
BFF Feature Extraction
Isolation Forest Processing
Threat Intelligence Bulk Enrichment
PDF Report Generation
Large Dataset Export
```

Architecture:

```text
FastAPI
   │
   ▼
Redis
   │
   ▼
Celery Worker
   │
   ├── Log Parser
   ├── PCAP Parser
   ├── BFF Engine
   ├── Isolation Forest
   └── Report Generator
```

---

# 45. Job Lifecycle

Every asynchronous operation follows:

```text
QUEUED
   ↓
PROCESSING
   ↓
COMPLETED
```

Failure:

```text
PROCESSING
   ↓
FAILED
```

Job status responses must provide enough information for the frontend to display progress.

---

# 46. Validation Rules

## UUID

All resource identifiers must be valid UUIDs.

## Email

Valid RFC-compatible email format.

## Severity

```text
CRITICAL
HIGH
MEDIUM
LOW
```

## Roles

```text
ADMIN
ANALYST
VIEWER
```

## File Upload

* Extension validation
* MIME validation
* File size validation
* Filename sanitization
* SHA-256 checksum

## Scores

Anomaly and confidence scores must be validated against the expected numerical range used by the implementation.

---

# 47. Authorization Matrix

| Resource     |   Admin |            Analyst |                 Viewer |
| ------------ | ------: | -----------------: | ---------------------: |
| Dashboard    |    Read |               Read |                   Read |
| Logs         |    CRUD |        Read/Create |                   Read |
| PCAP         |    CRUD |        Read/Create |                   Read |
| Detection    | Execute |            Execute |                   Read |
| Alerts       |    CRUD |        Update/Read |                   Read |
| Incidents    |    CRUD | Create/Update/Read |                   Read |
| Threat Intel |    CRUD |        Create/Read |                   Read |
| Reports      |    CRUD |        Create/Read |                   Read |
| Copilot      |     Use |                Use | Read-only/Configurable |
| Users        |    CRUD |               Read |                     No |
| Audit Logs   |    Read |                 No |                     No |

The backend must enforce authorization regardless of frontend UI restrictions.

---

# 48. Rate Limiting

Rate limiting should be applied to:

* Login
* Authentication endpoints
* File uploads
* Copilot requests
* Threat-intelligence queries
* Report generation

Example initial limits:

```text
Login:
10 requests/minute/IP

Copilot:
30 requests/minute/user

IOC Lookup:
60 requests/minute/user
```

Exact production limits should be configurable.

---

# 49. API Security

The API must implement:

* JWT authentication
* RBAC authorization
* HTTPS
* Input validation
* File validation
* SQL injection protection through ORM/parameterized queries
* Rate limiting
* CORS restrictions
* Secure headers
* Audit logging
* Secrets through environment variables
* No sensitive credentials in API responses

---

# 50. Error Handling

FastAPI validation errors must be converted into the standard API error structure.

Example:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {
      "field": "email",
      "reason": "Invalid email address"
    }
  }
}
```

Internal exceptions must not expose:

* Stack traces
* Database credentials
* Internal filesystem paths
* Secret keys
* Infrastructure details

---

# 51. API Documentation

FastAPI should automatically expose development documentation:

```text
/docs
/redoc
/openapi.json
```

Production access to interactive API documentation should be configurable or restricted according to deployment security requirements.

The OpenAPI specification should remain synchronized with this document.

---

# 52. API Versioning

Initial version:

```text
/api/v1
```

Future breaking changes should use:

```text
/api/v2
```

Existing API versions should remain supported during migration periods where required.

---

# 53. Backend Service Boundaries

The implementation should separate responsibilities into services:

```text
AuthService
LogService
PCAPService
FeatureService
DetectionService
AlertService
IncidentService
ThreatIntelService
ReportService
CopilotService
AuditService
DashboardService
```

Services should not contain direct frontend-specific logic.

---

# 54. Detection Request Flow

```text
POST /api/v1/detection/run
              │
              ▼
        DetectionService
              │
              ▼
       FeatureService
              │
              ▼
          BFF Engine
              │
              ▼
      Isolation Forest
              │
              ▼
       Priority Engine
              │
              ▼
       Alert Generation
              │
              ▼
          PostgreSQL
```

---

# 55. Alert Investigation Flow

```text
GET /api/v1/alerts/{alert_id}
              │
              ▼
        AlertService
              │
       ┌──────┼─────────┐
       ▼      ▼         ▼
      Log    BFF       PCAP
       │      │         │
       └──────┼─────────┘
              ▼
       Threat Intelligence
              │
              ▼
       Investigation View
```

---

# 56. AI Copilot Context Flow

```text
User Question
      │
      ▼
Copilot API
      │
      ▼
Context Builder
      │
      ├── Alert
      ├── Incident
      ├── BFF Features
      ├── Detection Result
      └── Threat Intelligence
      │
      ▼
AI Model
      │
      ▼
Security Explanation
      │
      ▼
copilot_chats
```

The Copilot must not invent security evidence. Its responses should be grounded in the retrieved SentinelAI SOC context.

---

# 57. API Implementation Order

Implementation should follow this sequence:

```text
1. Authentication
        ↓
2. Users / RBAC
        ↓
3. Logs
        ↓
4. PCAP
        ↓
5. Feature Extraction
        ↓
6. BFF Engine
        ↓
7. Isolation Forest
        ↓
8. Alerts
        ↓
9. Incidents
        ↓
10. Dashboard Metrics
        ↓
11. Threat Intelligence
        ↓
12. Reports
        ↓
13. AI Copilot
        ↓
14. Audit / Security Hardening
```

---

# 58. Definition of API Completion

The API layer is considered ready for frontend integration when:

* All documented endpoints exist.
* Request validation is implemented.
* Response schemas are defined.
* Authentication is enforced.
* RBAC is enforced.
* PostgreSQL relationships are implemented.
* Pagination works.
* Filtering and sorting work where documented.
* Async processing returns job IDs.
* Errors follow the standard format.
* Audit events are generated for sensitive operations.
* OpenAPI documentation is generated.
* Automated API tests cover critical workflows.

---

# 59. Next Document

After this API specification is approved, the next documentation artifact should be:

```text
05_UI_UX_SPECIFICATION.md
```

This document will translate the existing v0 design into an implementation specification for the Next.js frontend.

It will define:

* Page hierarchy
* Navigation
* Components
* Dashboard widgets
* Alert investigation UI
* Upload interfaces
* Design tokens
* State management
* API-to-UI data mapping
* Loading states
* Empty states
* Error states
* Responsive behavior

The frontend implementation can then be built against the API contract defined in this document.
