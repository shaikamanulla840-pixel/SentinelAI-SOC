# SentinelAI SOC

## Database Schema Document

**Version:** 1.0
**Project:** AI-Powered Log Anomaly Detection & SOC Dashboard
**Database:** PostgreSQL
**ORM:** SQLAlchemy
**Backend:** FastAPI

---

# 1. Database Overview

SentinelAI SOC uses PostgreSQL as the primary relational database for storing:

* User accounts
* System logs
* PCAP processing metadata
* Parsed network traffic
* Behavioral features
* Anomaly detection results
* SOC alerts
* Security incidents
* Threat intelligence
* Generated reports
* AI Copilot conversations
* Audit events

The database is designed to support both the real-time SOC dashboard and offline anomaly-analysis workflows.

---

# 2. Database Architecture

```text
                         PostgreSQL
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
   Identity Layer       Detection Layer       Investigation
        │                     │                     │
      users                 logs                alerts
      audit_logs            features            incidents
                            pcap_files
                            parsed_packets
                            anomaly_results
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                              ▼
                    Intelligence & AI
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
      threat_intelligence   reports      copilot_chats
```

---

# 3. Core Tables

The initial database consists of the following core tables:

1. `users`
2. `logs`
3. `pcap_files`
4. `parsed_packets`
5. `anomaly_results`
6. `alerts`
7. `incidents`
8. `threat_intelligence`
9. `reports`
10. `copilot_chats`
11. `audit_logs`

An additional `log_features` table is included to persist the behavioral and ML features generated from logs.

---

# 4. Users Table

## Table

```text
users
```

## Purpose

Stores authenticated SentinelAI SOC users and their RBAC roles.

## Columns

| Column        | Type         | Constraints      | Description            |
| ------------- | ------------ | ---------------- | ---------------------- |
| id            | UUID         | PK               | Unique user identifier |
| email         | VARCHAR(255) | UNIQUE, NOT NULL | User email             |
| password_hash | TEXT         | NULL             | Hashed password        |
| full_name     | VARCHAR(150) | NOT NULL         | Display name           |
| role          | VARCHAR(30)  | NOT NULL         | Admin, Analyst, Viewer |
| is_active     | BOOLEAN      | DEFAULT TRUE     | Account status         |
| mfa_enabled   | BOOLEAN      | DEFAULT FALSE    | MFA status             |
| last_login_at | TIMESTAMP    | NULL             | Last login             |
| created_at    | TIMESTAMP    | NOT NULL         | Account creation       |
| updated_at    | TIMESTAMP    | NOT NULL         | Last update            |

## Roles

```text
ADMIN
ANALYST
VIEWER
```

---

# 5. Logs Table

## Table

```text
logs
```

## Purpose

Stores normalized system-log entries after parsing.

## Columns

| Column         | Type         | Constraints | Description                |
| -------------- | ------------ | ----------- | -------------------------- |
| id             | UUID         | PK          | Log identifier             |
| source_file    | VARCHAR(255) | NULL        | Original log file          |
| timestamp      | TIMESTAMP    | NOT NULL    | Event timestamp            |
| user_name      | VARCHAR(150) | NULL        | User associated with event |
| host           | VARCHAR(255) | NULL        | Source host                |
| source_ip      | INET         | NULL        | Source IP                  |
| process_name   | VARCHAR(150) | NULL        | Process/daemon             |
| severity       | INTEGER      | NULL        | RFC-style severity level   |
| message        | TEXT         | NOT NULL    | Raw log message            |
| message_length | INTEGER      | NULL        | Message length `mi`        |
| keyword_score  | INTEGER      | DEFAULT 0   | Keyword score `ki`         |
| command        | TEXT         | NULL        | Extracted command          |
| created_at     | TIMESTAMP    | NOT NULL    | Record creation            |

## Severity

The system follows the severity representation used in the research pipeline:

```text
0 - Emergency
1 - Alert
2 - Critical
3 - Error
4 - Warning
5 - Notice
6 - Informational
7 - Debug
```

---

# 6. PCAP Files Table

## Table

```text
pcap_files
```

## Purpose

Stores uploaded PCAP file metadata.

## Columns

| Column            | Type         | Constraints   | Description           |
| ----------------- | ------------ | ------------- | --------------------- |
| id                | UUID         | PK            | PCAP identifier       |
| filename          | VARCHAR(255) | NOT NULL      | Original filename     |
| storage_path      | TEXT         | NOT NULL      | Object storage path   |
| file_size         | BIGINT       | NULL          | File size in bytes    |
| format            | VARCHAR(20)  | NULL          | PCAP/PCAPNG           |
| uploaded_by       | UUID         | FK → users.id | Uploading user        |
| packet_count      | BIGINT       | NULL          | Number of packets     |
| processing_status | VARCHAR(30)  | NOT NULL      | Processing state      |
| started_at        | TIMESTAMP    | NULL          | Processing start      |
| completed_at      | TIMESTAMP    | NULL          | Processing completion |
| created_at        | TIMESTAMP    | NOT NULL      | Upload time           |

## Processing Status

```text
UPLOADED
PROCESSING
COMPLETED
FAILED
```

---

# 7. Parsed Packets Table

## Table

```text
parsed_packets
```

## Purpose

Stores network information extracted from PCAP files using Scapy.

## Columns

| Column           | Type        | Constraints | Description      |
| ---------------- | ----------- | ----------- | ---------------- |
| id               | BIGSERIAL   | PK          | Packet record    |
| pcap_file_id     | UUID        | FK          | Associated PCAP  |
| timestamp        | TIMESTAMP   | NOT NULL    | Packet timestamp |
| source_ip        | INET        | NULL        | Source IP        |
| destination_ip   | INET        | NULL        | Destination IP   |
| source_port      | INTEGER     | NULL        | Source port      |
| destination_port | INTEGER     | NULL        | Destination port |
| protocol         | VARCHAR(30) | NULL        | Protocol         |
| packet_length    | INTEGER     | NULL        | Packet size      |
| payload_bytes    | BIGINT      | NULL        | Payload size     |
| created_at       | TIMESTAMP   | NOT NULL    | Record creation  |

---

# 8. Log Features Table

## Table

```text
log_features
```

## Purpose

Stores the feature vector generated by the Behavioral Feature Fusion pipeline.

## Columns

| Column            | Type      | Description                 |
| ----------------- | --------- | --------------------------- |
| id                | UUID      | Feature record ID           |
| log_id            | UUID      | Associated log              |
| message_length    | FLOAT     | `mi`                        |
| keyword_score     | FLOAT     | `ki`                        |
| severity_level    | FLOAT     | `li`                        |
| command_entropy   | FLOAT     | `Hcmd`                      |
| exfiltration_risk | INTEGER   | `ρexfil`                    |
| packet_bytes      | BIGINT    | Network traffic volume `bi` |
| ip_entropy        | FLOAT     | Source-IP entropy `Hip`     |
| window_start      | TIMESTAMP | Behavioral window start     |
| window_end        | TIMESTAMP | Behavioral window end       |
| created_at        | TIMESTAMP | Feature generation time     |

---

# 9. Behavioral Feature Definitions

## Message Length

```text
mi
```

Number of bytes/characters represented by the parsed message according to the implementation.

---

## Keyword Score

```text
ki
```

Counts high-risk keywords appearing in the log message.

Initial vocabulary:

```text
unauthorized
failure
denied
invalid
error
rejected
```

---

## Severity

```text
li
```

Severity level associated with the log entry.

---

## Command Entropy

```text
Hcmd
```

Measures command diversity for a user within the configured behavioral window.

Formula:

```text
Hcmd(u) = - Σ p(c|u) log₂ p(c|u)
```

The research implementation uses a 60-second observation window and Laplace smoothing.

---

## Exfiltration Risk

```text
ρexfil
```

Binary behavioral feature.

```text
ρexfil = 1
```

when:

```text
keyword_score > 1
AND
packet_bytes > 90th percentile traffic threshold
```

Otherwise:

```text
ρexfil = 0
```

---

# 10. Detection / Anomaly Results Table

## Table

```text
anomaly_results
```

## Purpose

Stores Isolation Forest results for processed feature vectors.

## Columns

| Column            | Type         | Description               |
| ----------------- | ------------ | ------------------------- |
| id                | UUID         | Result ID                 |
| log_id            | UUID         | Associated log            |
| feature_id        | UUID         | Associated feature vector |
| model_version     | VARCHAR(50)  | ML model version          |
| anomaly_score     | FLOAT        | Isolation Forest score    |
| predicted_anomaly | BOOLEAN      | Anomaly classification    |
| confidence_score  | FLOAT        | Detection confidence      |
| threat_type       | VARCHAR(100) | Threat classification     |
| processed_at      | TIMESTAMP    | Detection timestamp       |

---

# 11. Isolation Forest Model Metadata

The database should preserve the model version used to produce each result.

Example:

```text
model_version:
bff-iforest-v1.0
```

Model configuration:

```text
n_estimators = 100
max_samples = 256
contamination = 0.10
```

This allows future model versions to coexist without invalidating historical alerts.

---

# 12. Alerts Table

## Table

```text
alerts
```

## Purpose

Stores actionable SOC alerts generated by the Priority Engine.

## Columns

| Column            | Type         | Description                |
| ----------------- | ------------ | -------------------------- |
| id                | UUID         | Alert ID                   |
| anomaly_result_id | UUID         | Detection result           |
| user_name         | VARCHAR(150) | Associated user            |
| host              | VARCHAR(255) | Affected host              |
| source_ip         | INET         | Source IP                  |
| threat_type       | VARCHAR(100) | Threat category            |
| severity          | VARCHAR(20)  | Critical/High/Medium/Low   |
| anomaly_score     | FLOAT        | Detection score            |
| exfiltration_risk | BOOLEAN      | Whether `ρexfil` triggered |
| title             | VARCHAR(255) | Alert title                |
| description       | TEXT         | Alert explanation          |
| status            | VARCHAR(30)  | Alert status               |
| assigned_to       | UUID         | Analyst                    |
| detected_at       | TIMESTAMP    | Detection time             |
| resolved_at       | TIMESTAMP    | Resolution time            |
| created_at        | TIMESTAMP    | Creation time              |

## Alert Status

```text
NEW
ACKNOWLEDGED
INVESTIGATING
RESOLVED
FALSE_POSITIVE
SUPPRESSED
```

---

# 13. Priority Rules

The Priority Engine uses the following initial rules:

## Critical

```text
anomaly_score > 0.85
AND
exfiltration_risk = TRUE
```

## High

```text
anomaly_score > 0.75
```

## Medium

```text
anomaly_score > 0.60
```

## Low

```text
anomaly_score <= 0.60
```

These thresholds are stored as application/model configuration rather than hardcoded into database records.

---

# 14. Incidents Table

## Table

```text
incidents
```

## Purpose

Groups related alerts into a security incident.

## Columns

| Column      | Type         | Description          |
| ----------- | ------------ | -------------------- |
| id          | UUID         | Incident ID          |
| title       | VARCHAR(255) | Incident title       |
| description | TEXT         | Incident description |
| severity    | VARCHAR(20)  | Incident severity    |
| status      | VARCHAR(30)  | Incident status      |
| assigned_to | UUID         | Responsible analyst  |
| created_by  | UUID         | Creating user        |
| detected_at | TIMESTAMP    | First detection      |
| resolved_at | TIMESTAMP    | Resolution time      |
| created_at  | TIMESTAMP    | Creation time        |
| updated_at  | TIMESTAMP    | Last update          |

## Incident Status

```text
OPEN
INVESTIGATING
CONTAINED
RESOLVED
CLOSED
```

---

# 15. Incident-Alert Relationship

An incident can contain multiple alerts.

```text
Incident
   │
   ├── Alert 1
   ├── Alert 2
   ├── Alert 3
   └── Alert N
```

Recommended relationship:

```text
incidents 1 ─────── N alerts
```

If an alert must participate in multiple incidents in a future multi-case workflow, an association table can be introduced.

---

# 16. Threat Intelligence Table

## Table

```text
threat_intelligence
```

## Purpose

Stores IOC enrichment and threat-intelligence information.

## Columns

| Column          | Type         | Description                 |
| --------------- | ------------ | --------------------------- |
| id              | UUID         | IOC ID                      |
| indicator       | VARCHAR(500) | IP/domain/hash/URL          |
| indicator_type  | VARCHAR(30)  | IP/domain/hash/URL          |
| source          | VARCHAR(100) | Intelligence provider       |
| reputation      | VARCHAR(30)  | Malicious/Suspicious/Benign |
| confidence      | FLOAT        | Confidence score            |
| threat_type     | VARCHAR(100) | Associated threat           |
| mitre_technique | VARCHAR(50)  | ATT&CK technique            |
| first_seen      | TIMESTAMP    | First observed              |
| last_seen       | TIMESTAMP    | Last observed               |
| raw_data        | JSONB        | Provider response           |
| created_at      | TIMESTAMP    | Record creation             |

---

# 17. Reports Table

## Table

```text
reports
```

## Purpose

Stores generated SOC reports.

## Columns

| Column       | Type         | Description                 |
| ------------ | ------------ | --------------------------- |
| id           | UUID         | Report ID                   |
| report_type  | VARCHAR(50)  | Executive/Analyst/Technical |
| title        | VARCHAR(255) | Report title                |
| generated_by | UUID         | User                        |
| incident_id  | UUID         | Related incident            |
| file_path    | TEXT         | Generated file              |
| format       | VARCHAR(20)  | PDF/CSV                     |
| status       | VARCHAR(30)  | Generation status           |
| created_at   | TIMESTAMP    | Creation time               |

---

# 18. AI Copilot Chats Table

## Table

```text
copilot_chats
```

## Purpose

Stores AI Copilot conversations and investigation context.

## Columns

| Column      | Type         | Description           |
| ----------- | ------------ | --------------------- |
| id          | UUID         | Chat ID               |
| user_id     | UUID         | User                  |
| incident_id | UUID         | Related incident      |
| alert_id    | UUID         | Related alert         |
| role        | VARCHAR(20)  | User/Assistant/System |
| message     | TEXT         | Message content       |
| model       | VARCHAR(100) | AI model              |
| metadata    | JSONB        | Context information   |
| created_at  | TIMESTAMP    | Message time          |

---

# 19. Audit Logs Table

## Table

```text
audit_logs
```

## Purpose

Tracks security-sensitive actions performed inside SentinelAI SOC.

## Columns

| Column        | Type         | Description         |
| ------------- | ------------ | ------------------- |
| id            | BIGSERIAL    | Audit ID            |
| user_id       | UUID         | Performing user     |
| action        | VARCHAR(100) | Action performed    |
| resource_type | VARCHAR(100) | Resource            |
| resource_id   | UUID         | Resource identifier |
| ip_address    | INET         | Client IP           |
| user_agent    | TEXT         | Client information  |
| metadata      | JSONB        | Additional details  |
| created_at    | TIMESTAMP    | Event time          |

Examples:

```text
LOGIN
LOG_UPLOAD
PCAP_UPLOAD
ALERT_VIEW
ALERT_ASSIGN
ALERT_RESOLVE
INCIDENT_CREATE
REPORT_GENERATE
COPILOT_QUERY
USER_UPDATE
```

---

# 20. Entity Relationship Overview

```text
users
 │
 ├─────────────── logs
 │                  │
 │                  ▼
 │             log_features
 │                  │
 │                  ▼
 │            anomaly_results
 │                  │
 │                  ▼
 │                alerts
 │                  │
 │                  ▼
 │              incidents
 │
 ├─────────────── pcap_files
 │                  │
 │                  ▼
 │             parsed_packets
 │
 ├─────────────── reports
 │
 ├─────────────── copilot_chats
 │
 └─────────────── audit_logs


alerts ───────────── threat_intelligence
```

---

# 21. Primary Relationships

```text
users
  │
  ├──< logs
  ├──< pcap_files
  ├──< alerts
  ├──< incidents
  ├──< reports
  ├──< copilot_chats
  └──< audit_logs

logs
  │
  ├──< log_features
  └──< anomaly_results

pcap_files
  │
  └──< parsed_packets

log_features
  │
  └──< anomaly_results

anomaly_results
  │
  └──< alerts

incidents
  │
  └──< alerts

incidents
  │
  └──< reports
```

---

# 22. Indexing Strategy

The following indexes should be created for SOC query performance.

## Logs

```text
idx_logs_timestamp
idx_logs_user
idx_logs_host
idx_logs_source_ip
idx_logs_severity
```

## PCAP

```text
idx_packets_timestamp
idx_packets_source_ip
idx_packets_destination_ip
idx_packets_protocol
```

## Anomaly Results

```text
idx_anomaly_score
idx_anomaly_threat_type
idx_anomaly_processed_at
```

## Alerts

```text
idx_alerts_severity
idx_alerts_status
idx_alerts_detected_at
idx_alerts_assigned_to
idx_alerts_source_ip
```

## Incidents

```text
idx_incidents_status
idx_incidents_severity
idx_incidents_detected_at
```

---

# 23. JSONB Usage

PostgreSQL `JSONB` should be used only where the structure is expected to evolve.

Recommended fields:

```text
threat_intelligence.raw_data
copilot_chats.metadata
audit_logs.metadata
```

Core security and detection fields should remain strongly typed relational columns.

---

# 24. Data Retention

Recommended initial retention policy:

```text
Raw Logs:
90 days

Parsed Packets:
30 days

Anomaly Results:
180 days

Alerts:
1 year

Incidents:
1 year+

Audit Logs:
1 year+

AI Copilot Conversations:
90 days
```

Retention periods should be configurable by an administrator.

---

# 25. Storage Architecture

Large files should NOT be stored directly inside PostgreSQL.

Use object storage for:

```text
PCAP files
Generated reports
Original uploaded log files
Large evidence files
```

Recommended storage:

```text
MinIO
```

PostgreSQL stores only:

```text
storage_path
file_name
file_size
checksum
metadata
```

---

# 26. File Integrity

Uploaded files should have a SHA-256 checksum.

Example:

```text
sha256_hash
```

This allows:

* Duplicate detection
* Evidence integrity
* File verification
* Incident investigation

---

# 27. Dashboard Metrics

Dashboard metrics should be calculated from database records rather than hardcoded values.

Examples:

### Total Logs

```sql
COUNT(logs.id)
```

### Threats Detected

```sql
COUNT(anomaly_results.id)
WHERE predicted_anomaly = TRUE
```

### Critical Alerts

```sql
COUNT(alerts.id)
WHERE severity = 'CRITICAL'
```

### Active Incidents

```sql
COUNT(incidents.id)
WHERE status IN ('OPEN', 'INVESTIGATING', 'CONTAINED')
```

### Threat Distribution

Group alerts by:

```text
severity
threat_type
status
```

---

# 28. Research Metrics

The research dashboard may display:

```text
Precision
Recall
F1 Score
```

The current research reference reports:

```text
Precision = 0.95
Recall = 0.88
F1 = 0.91
```

These values describe the evaluated research configuration and should not be treated as live production performance metrics.

Production evaluation metrics should eventually be stored separately with:

```text
evaluation_run_id
model_version
dataset
precision
recall
f1_score
evaluation_date
```

---

# 29. Database Security

Required controls:

* PostgreSQL authentication
* Least-privilege database users
* Encrypted database connections
* Secrets stored outside source code
* Regular backups
* Migration versioning
* Restricted network access
* Audit logging

The application must never expose database credentials to the frontend.

---

# 30. Database Migration Strategy

Use Alembic for schema migrations.

Example:

```text
alembic/
├── versions/
├── env.py
└── script.py.mako
```

Migration workflow:

```text
Schema Change
      ↓
Alembic Migration
      ↓
Review
      ↓
Apply Migration
      ↓
PostgreSQL
```

---

# 31. Development Environment

Recommended local services:

```text
Frontend
Next.js

Backend
FastAPI

Database
PostgreSQL

Cache / Queue
Redis

Task Worker
Celery

Object Storage
MinIO
```

Docker Compose should be used to run these services consistently.

---

# 32. Production Considerations

The initial implementation should support:

* Database connection pooling
* PostgreSQL indexes
* Pagination
* Background processing
* File streaming
* Async API endpoints
* Database transactions
* Soft deletion where appropriate
* Structured logging

Large log and PCAP processing should be performed asynchronously rather than blocking API requests.

---

# 33. Schema Design Principles

The database follows these principles:

1. Security-critical data is strongly typed.
2. Detection results are versioned.
3. Raw files are stored outside PostgreSQL.
4. Dashboard metrics are derived from real database data.
5. Historical detection results must remain reproducible.
6. User actions are auditable.
7. ML model versions are preserved.
8. Relationships use UUID identifiers.
9. Large datasets require indexing and pagination.
10. Future schema changes must use migrations.

---

# 34. Implementation Order

The database implementation should proceed in this order:

```text
1. users
      ↓
2. logs
      ↓
3. pcap_files
      ↓
4. parsed_packets
      ↓
5. log_features
      ↓
6. anomaly_results
      ↓
7. alerts
      ↓
8. incidents
      ↓
9. threat_intelligence
      ↓
10. reports
      ↓
11. copilot_chats
      ↓
12. audit_logs
```

---

# 35. Next Document

After this database schema is approved, the next architecture document will be:

```text
04_API_SPECIFICATION.md
```

It will define the FastAPI contract for:

* Authentication
* Users
* Log Upload
* PCAP Upload
* Feature Extraction
* Anomaly Detection
* Alerts
* Incidents
* Threat Intelligence
* Reports
* AI Copilot
* Dashboard Metrics

The API specification must use this database schema as its source of truth.
