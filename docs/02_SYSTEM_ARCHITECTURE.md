# 02. System Architecture

## Overview

The SentinelAI-SOC platform consists of a modular architecture with data collection, event processing, analytics, and operator workflows.

## High-level components

- Data sources: endpoints, networks, cloud, identity systems, SIEM, EDR, firewall logs
- Ingestion layer: API gateway, collection agents, stream processors
- Processing layer: enrichment, correlation, rule evaluation, event storage
- Analytics layer: ML models, anomaly detection, scoring, heuristics
- Application layer: SOC dashboard, case management, user authentication
- Deployment layer: containers, orchestration, observability, and scaling

## Architecture principles

- Modular and service-oriented design
- Event-driven processing
- Secure-by-default configuration
- Observability and traceability
- Cloud-native deployment model

## Main services

- Authentication service
- Alert ingestion service
- Event processing service
- Correlation engine
- Case management service
- ML inference service
- Notification service

## Data flow

1. Security events are collected from multiple sources.
2. Events are normalized and validated.
3. Correlation and enrichment enrich context.
4. Alerts are scored and prioritized.
5. Analysts investigate through the SOC dashboard.
6. Response actions can trigger automated playbooks.


# SentinelAI SOC
## System Architecture Document

Version: 1.0
Project: AI-Powered Log Anomaly Detection & SOC Dashboard
Detection Model: Isolation Forest + Behavioral Feature Fusion (BFF)

---

# 1. System Overview

SentinelAI SOC is an AI-powered Security Operations Center platform that detects anomalous user and system behavior by combining:

- System Logs
- Network PCAP Data
- Behavioral Feature Fusion
- Isolation Forest
- SOC Priority Engine
- AI Security Copilot

The system enables analysts to investigate threats through a modern enterprise dashboard.

---

# 2. High-Level Architecture

                    ┌──────────────────────┐
                    │      Frontend        │
                    │      Next.js         │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │      FastAPI API     │
                    │      Gateway         │
                    └──────────┬───────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼

┌────────────────┐   ┌────────────────┐   ┌────────────────┐
│ Authentication │   │ Detection API  │   │ Report Service │
└────────────────┘   └────────────────┘   └────────────────┘

                               │
                               ▼

                    ┌──────────────────────┐
                    │  BFF Detection Core  │
                    └──────────┬───────────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         ▼                     ▼                     ▼

 ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
 │ Log Parser   │   │ PCAP Parser  │   │ ML Engine    │
 └──────────────┘   └──────────────┘   └──────────────┘

                               │
                               ▼

                    ┌──────────────────────┐
                    │ PostgreSQL Database  │
                    └──────────────────────┘

---

# 3. Frontend Architecture

Technology Stack

- Next.js 15
- TypeScript
- Tailwind CSS
- ShadCN UI
- Recharts
- React Query
- Zustand

---

## Frontend Pages

### Authentication

/login
/register
/forgot-password

---

### Dashboard

/dashboard

Components:

- Security Overview
- Threat Summary
- Activity Heatmap
- Threat Timeline
- Alert Distribution
- User Risk Ranking
- Top Hosts

---

### Log Upload

/log-upload

Features:

- Drag & Drop Upload
- Upload History
- Parsing Results
- Statistics

---

### PCAP Upload

/pcap-upload

Features:

- Packet Analysis
- Protocol Breakdown
- Traffic Insights

---

### Alerts

/alerts

Features:

- Alert Table
- Filters
- Search
- Alert Details

---

### Incidents

/incidents

Features:

- Investigation Workspace
- Timeline View
- Notes
- Assignments

---

### Threat Intelligence

/threat-intelligence

Features:

- IOC Lookup
- MITRE Mapping
- Reputation Scores

---

### Reports

/reports

Features:

- PDF Export
- CSV Export
- Executive Reports

---

### AI Copilot

/copilot

Features:

- Natural Language Queries
- Incident Explanation
- Threat Summaries

---

# 4. Backend Architecture

Technology

- FastAPI
- Python 3.12
- PostgreSQL
- Redis
- Celery

Structure

backend/

├── api/
├── services/
├── models/
├── schemas/
├── ml/
├── parsers/
├── auth/
├── reports/
├── database/
├── utils/

---

# 5. Database Architecture

Core Database

PostgreSQL

Tables

1. users
2. logs
3. pcap_files
4. parsed_packets
5. alerts
6. incidents
7. reports
8. threat_intelligence
9. audit_logs
10. copilot_chats

---

# 6. Log Processing Flow

Uploaded Log File

↓

Parser Service

↓

Extract:

- Timestamp
- User
- Host
- Severity
- Message

↓

Keyword Analysis

↓

Feature Extraction

↓

Store in Database

↓

Send to BFF Engine

---

# 7. PCAP Processing Flow

PCAP Upload

↓

Scapy Parser

↓

Extract:

- Source IP
- Destination IP
- Protocol
- Packet Bytes
- Timestamp

↓

Traffic Aggregation

↓

Store Results

↓

Send to BFF Engine

---

# 8. Behavioral Feature Fusion (BFF) Engine

Purpose

Convert raw log and network data into enriched behavioral features.

---

## Input Features

Log Features

- Message Length (mi)
- Keyword Score (ki)
- Severity Level (li)

Network Features

- Packet Bytes (bi)
- IP Entropy (Hip)

Behavioral Features

- Command Entropy (Hcmd)
- Exfiltration Risk (ρexfil)

---

## Fusion Vector

X =

[
mi,
ki,
li,
Hcmd,
ρexfil
]

---

# 9. Command Entropy Service

Purpose

Detect repetitive or abnormal command behavior.

Formula:

Hcmd(u)

=

− Σ p(c|u) log₂ p(c|u)

Output

0 - 100 normalized score

---

# 10. Exfiltration Risk Service

Purpose

Detect possible data exfiltration.

Rule

ρexfil = 1

when

Keyword Score > Threshold

AND

Network Volume > 90th Percentile

Otherwise

ρexfil = 0

---

# 11. Isolation Forest Service

Technology

scikit-learn

Configuration

n_estimators = 100

max_samples = 256

contamination = 0.10

---

Processing

Feature Vector

↓

Scaling

↓

Isolation Forest

↓

Anomaly Score

↓

Priority Engine

---

Output

- Anomaly Score
- Confidence
- Threat Classification

---

# 12. Priority Engine

Priority Rules

Critical

Score > 0.85

AND

ρexfil = 1

---

High

Score > 0.75

---

Medium

Score > 0.60

---

Low

Score <= 0.60

---

# 13. Alert Generation Service

Generates:

- Alert ID
- User
- Host
- Threat Type
- Severity
- Timestamp

Stores alerts in database.

---

# 14. AI Copilot Architecture

Model

OpenAI GPT

Functions

- Explain Alerts
- Explain Hcmd
- Explain IF Score
- Generate Reports
- Root Cause Analysis

Context Sources

- Alerts
- Incidents
- Threat Intelligence
- Detection Results

---

# 15. API Architecture

Authentication API

/api/auth/*

Log API

/api/logs/*

PCAP API

/api/pcap/*

Detection API

/api/detection/*

Alert API

/api/alerts/*

Incident API

/api/incidents/*

Report API

/api/reports/*

Copilot API

/api/copilot/*

---

# 16. Security Architecture

Authentication

JWT

Authorization

RBAC

Roles

- Admin
- Analyst
- Viewer

Additional Controls

- MFA
- Audit Logging
- Password Hashing (bcrypt)
- HTTPS

---

# 17. Deployment Architecture

Frontend

Next.js

Backend

FastAPI

Database

PostgreSQL

Cache

Redis

Storage

MinIO

Containerization

Docker

Orchestration

Docker Compose

---

# 18. Future Enhancements

- Real-Time Streaming Logs
- Kafka Integration
- MITRE ATT&CK Mapping
- Threat Intelligence Feeds
- LLM SOC Assistant
- Multi-Tenant SOC
- Cloud Deployment
