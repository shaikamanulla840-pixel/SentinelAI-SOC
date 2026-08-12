Frontend
   ↓
FastAPI REST API
   ↓
PostgreSQL
   ↓
BFF Detection Engine
   ↓
Isolation Forest
   ↓
Alerts
   ↓
Dashboard


# SentinelAI SOC

## UI/UX Specification Document

**Version:** 1.0
**Project:** AI-Powered Log Anomaly Detection & SOC Dashboard
**Frontend:** Next.js 15 + TypeScript
**Design Source:** SentinelAI SOC v0 Prototype
**Design Type:** Enterprise SOC / SIEM Dashboard

---

# 1. Purpose

This document defines the user interface and user experience requirements for SentinelAI SOC.

The specification converts the existing v0 prototype into an implementation-ready frontend reference.

The UI must preserve the existing SentinelAI SOC visual identity while allowing the frontend to consume real data from the FastAPI backend.

---

# 2. UX Goals

The platform must allow a SOC analyst to:

1. Understand the current security posture quickly.
2. Identify critical threats.
3. Investigate individual alerts.
4. Upload and analyze logs.
5. Upload and analyze PCAP files.
6. Understand behavioral anomaly scores.
7. Investigate user and host behavior.
8. Access threat intelligence.
9. Generate security reports.
10. Interact with the AI Security Copilot.

The interface should prioritize:

* Security visibility
* Information density
* Fast investigation
* Clear severity hierarchy
* Minimal cognitive load
* Professional enterprise SOC aesthetics

---

# 3. Design Direction

The existing v0 design establishes an enterprise cybersecurity/SOC visual language.

The implementation should preserve:

* Dark SOC dashboard appearance
* High information density
* Security-oriented visual hierarchy
* Metric cards
* Data visualization
* Severity indicators
* Timeline visualization
* Heatmaps
* Interactive tables
* Technical terminology
* Professional analyst workflow

The UI must feel like a real SOC platform rather than a generic admin dashboard.

---

# 4. Application Layout

```text
┌─────────────────────────────────────────────────────────────┐
│                         Top Bar                             │
│ Search | Notifications | Analyst Profile                   │
├───────────────┬─────────────────────────────────────────────┤
│               │                                             │
│   Sidebar     │                 Main Content                │
│               │                                             │
│ Dashboard     │                                             │
│ Log Upload    │                                             │
│ PCAP Upload   │                                             │
│ Alerts        │                                             │
│ Incidents     │                                             │
│ Threat Intel  │                                             │
│ Reports       │                                             │
│ AI Copilot    │                                             │
│               │                                             │
└───────────────┴─────────────────────────────────────────────┘
```

---

# 5. Global Navigation

## Sidebar

Primary navigation:

```text
Dashboard
Log Upload
PCAP Upload
Alerts
Incidents
Threat Intelligence
Reports
AI Copilot
```

Administrative navigation may include:

```text
Users
Settings
Audit Logs
```

depending on the authenticated user's role.

---

# 6. Top Navigation

The top navigation contains:

* Global Search
* Notifications
* User Profile
* User Role
* Account Menu

Optional future controls:

* Environment indicator
* System health
* Current ingestion status

---

# 7. Authentication UI

## Login

Route:

```text
/login
```

Components:

* SentinelAI logo
* Email field
* Password field
* Remember session
* Login button
* Forgot password
* Optional OAuth buttons
* MFA challenge when enabled

---

## Register

Route:

```text
/register
```

Fields:

* Full Name
* Email
* Password
* Confirm Password

Role assignment must be controlled by backend authorization.

---

## Forgot Password

Route:

```text
/forgot-password
```

Features:

* Email input
* Reset request
* Confirmation state
* Error state

---

# 8. Dashboard

Route:

```text
/dashboard
```

The dashboard is the primary SOC analyst workspace.

---

# 9. Dashboard Security Overview

The top section contains animated security metric cards.

Required metrics:

```text
Total Logs Processed
Threats Detected
Critical Alerts
Active Incidents
```

Example:

```text
┌──────────────────┐
│ TOTAL LOGS       │
│ 2,847,531        │
│ +12.4%           │
└──────────────────┘
```

Important:

These values must eventually come from:

```text
GET /api/v1/dashboard/overview
```

They must not remain hardcoded.

---

# 10. Dashboard Threat Visualization

The dashboard contains:

### Threat Severity Distribution

Visualization:

* Pie chart / donut chart
* Critical
* High
* Medium
* Low

API:

```text
GET /api/v1/dashboard/threat-distribution
```

---

# 11. Activity Heatmap

Displays security activity across time.

Dimensions:

```text
Day
Hour
Event Count
```

API:

```text
GET /api/v1/dashboard/activity-heatmap
```

Interaction:

* Hover
* Tooltip
* Time filtering

---

# 12. Threat Timeline

Displays security events over time.

Features:

* Zoom
* Hover
* Time filtering
* Severity indication

API:

```text
GET /api/v1/dashboard/timeline
```

---

# 13. Threat Trend

Displays anomaly and alert trends.

Possible metrics:

```text
Total Alerts
Critical Alerts
Anomalies
Resolved Incidents
```

The implementation should allow multiple series where appropriate.

---

# 14. Alert Center

Route:

```text
/alerts
```

The Alert Center provides the primary alert-management interface.

---

# 15. Alert Table

Columns:

```text
Severity
Alert
Threat Type
User
Host
Source IP
Anomaly Score
Status
Detected At
Assigned Analyst
```

Features:

* Search
* Filtering
* Sorting
* Pagination
* Severity filtering
* Status filtering
* Date filtering

API:

```text
GET /api/v1/alerts
```

---

# 16. Alert Severity

Severity must have strong visual differentiation.

Levels:

```text
CRITICAL
HIGH
MEDIUM
LOW
```

Critical alerts must be immediately distinguishable from informational events.

---

# 17. Alert Details

Selecting an alert opens an investigation interface.

The alert details view must contain:

### Alert Summary

* Alert title
* Severity
* Threat type
* Status
* Detection time

### Detection Evidence

* Isolation Forest score
* Confidence
* Command Entropy
* Exfiltration Risk
* Behavioral Feature Vector

### Source Context

* User
* Host
* Source IP
* Related log

### Network Context

* Destination IP
* Traffic volume
* Related PCAP data

### Threat Intelligence

* IOC reputation
* Threat source
* MITRE technique

### Actions

* Assign
* Acknowledge
* Investigate
* Resolve
* Mark False Positive
* Suppress

---

# 18. Behavioral Feature Visualization

This is one of the most important UI sections because it represents the research contribution.

Display:

```text
Command Entropy
Hcmd

Exfiltration Risk
ρexfil

Isolation Forest Score
IF Score

Behavioral Risk Index
```

Example:

```text
┌────────────────────────────────────────────┐
│ Behavioral Analysis                       │
│                                            │
│ Hcmd       0.72                            │
│ ρexfil     HIGH                            │
│ IF Score   0.91                            │
│ Risk       CRITICAL                        │
└────────────────────────────────────────────┘
```

The values must be retrieved from:

```text
GET /api/v1/detection/features/{log_id}
```

and:

```text
GET /api/v1/detection/results/{result_id}
```

---

# 19. Detection Pipeline Visualization

Display the detection workflow:

```text
Logs
  ↓
PCAP
  ↓
BFF
  ↓
Isolation Forest
  ↓
Priority Engine
  ↓
Alerts
```

The visualization should communicate the relationship between raw telemetry and the final SOC alert.

This is primarily an explanatory visualization rather than a live processing monitor.

---

# 20. Research Performance

The dashboard may contain a research/model-performance section.

Display:

```text
Precision
Recall
F1 Score
```

Current research reference:

```text
Precision: 95%
Recall: 88%
F1 Score: 91%
```

These are evaluation results and must not be presented as real-time production detection metrics.

Future implementation should distinguish:

```text
Research Evaluation
```

from:

```text
Live SOC Metrics
```

---

# 21. Log Upload

Route:

```text
/log-upload
```

---

## Upload Interface

Primary interaction:

```text
┌──────────────────────────────────────┐
│                                      │
│        Drag & Drop Log Files         │
│                                      │
│        Browse Files                  │
│                                      │
│  .log .txt .csv .json                │
│                                      │
└──────────────────────────────────────┘
```

Features:

* Drag and drop
* Browse files
* File validation
* File size validation
* Upload progress
* Processing status

---

# 22. Log Processing Status

Display:

```text
Queued
Processing
Completed
Failed
```

Progress:

```text
██████████████░░░░ 67%
```

Show:

* Total entries
* Processed entries
* Anomalies detected
* Processing time

API:

```text
GET /api/v1/logs/jobs/{job_id}
```

---

# 23. Log Analysis Results

After processing, display:

* Total log entries
* Users detected
* Hosts detected
* Severity distribution
* Anomalies
* Alerts generated

Provide navigation to relevant alerts.

---

# 24. PCAP Upload

Route:

```text
/pcap-upload
```

Supported:

```text
.pcap
.pcapng
```

Upload interface should follow the same interaction pattern as Log Upload.

---

# 25. PCAP Processing

Display:

* Processing status
* Packet count
* Processed packets
* Processing progress

API:

```text
GET /api/v1/pcap/jobs/{job_id}
```

---

# 26. PCAP Analytics

Display:

### Packet Statistics

* Total packets
* Total bytes
* Average packet size

### Protocol Distribution

* TCP
* UDP
* ICMP
* Other

### Top Talkers

* Top source IPs
* Top destination IPs

API:

```text
GET /api/v1/pcap/{pcap_file_id}/statistics
```

---

# 27. Incidents

Route:

```text
/incidents
```

The Incident Workspace groups related alerts into an investigation.

Display:

* Incident severity
* Status
* Assigned analyst
* Detection time
* Related alerts
* Investigation timeline

---

# 28. Incident Investigation Workspace

Sections:

```text
Overview
Timeline
Alerts
Evidence
Network
Threat Intelligence
AI Analysis
Notes
```

Actions:

```text
Assign
Contain
Resolve
Close
```

---

# 29. Threat Intelligence

Route:

```text
/threat-intelligence
```

Features:

* IOC search
* IP lookup
* Domain lookup
* Hash lookup
* Reputation
* Confidence
* Threat type
* MITRE ATT&CK mapping

API:

```text
GET /api/v1/threat-intelligence/ioc/{indicator}
```

---

# 30. Reports

Route:

```text
/reports
```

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

Report generation should be asynchronous.

Flow:

```text
Create Report
     ↓
QUEUED
     ↓
GENERATING
     ↓
COMPLETED
     ↓
Download
```

---

# 31. AI Security Copilot

Route:

```text
/copilot
```

The Copilot interface should resemble a professional security investigation assistant rather than a generic chatbot.

---

# 32. Copilot Interface

Layout:

```text
┌────────────────────────────────────────────┐
│ SentinelAI Copilot                        │
├────────────────────────────────────────────┤
│                                            │
│ Conversation                              │
│                                            │
│ Analyst: Why was this alert critical?     │
│                                            │
│ Copilot: The alert was classified...      │
│                                            │
├────────────────────────────────────────────┤
│ Ask SentinelAI...                 [Send]   │
└────────────────────────────────────────────┘
```

Suggested prompts:

```text
Why was this alert generated?

Explain the Isolation Forest score.

Explain the Hcmd value.

Why is the exfiltration risk high?

Show related alerts.

Summarize this incident.

Generate an incident report.
```

API:

```text
POST /api/v1/copilot/chat
```

---

# 33. Copilot Context Panel

When investigating an alert or incident, the UI may display the current context:

```text
Alert
User
Host
Severity
IF Score
Hcmd
ρexfil
Threat Type
```

This helps the analyst understand what information the AI is using.

---

# 34. Search

Global search should support:

* Alerts
* Users
* Hosts
* IP addresses
* Incidents
* Logs
* Threat indicators

Search results should display the resource type.

Example:

```text
Search: 192.168.1.10

ALERT
INCIDENT
LOG
PCAP
IOC
```

---

# 35. Notifications

Notification categories:

* Critical alert
* New incident
* Processing complete
* Report ready
* System warning

Notifications should be linked to the relevant resource.

---

# 36. Loading States

Every asynchronous operation must have a loading state.

Examples:

```text
Dashboard:
Skeleton cards

Alert table:
Skeleton rows

Upload:
Progress indicator

AI Copilot:
Typing/loading indicator

Report:
Generation progress
```

Avoid blank screens during API requests.

---

# 37. Empty States

Examples:

### No Alerts

```text
No security alerts found.

Try adjusting your filters.
```

### No Incidents

```text
No active incidents.

Your environment currently has no open investigations.
```

### No Logs

```text
No logs have been processed yet.

Upload a log file to begin analysis.
```

Empty states should provide an appropriate next action where possible.

---

# 38. Error States

Errors should be clear and actionable.

Example:

```text
Unable to load alerts.

The SOC API is currently unavailable.

[Retry]
```

Upload errors should explain:

* Unsupported format
* File too large
* Upload failure
* Processing failure

---

# 39. Responsive Design

The primary target is desktop SOC operations.

Supported layouts:

```text
Desktop
Tablet
Mobile
```

Desktop should receive the highest optimization priority because SOC analysts typically use large displays.

The dashboard should adapt by:

* Collapsing sidebar
* Reflowing cards
* Stacking charts
* Making tables horizontally scrollable
* Preserving critical information visibility

---

# 40. Accessibility

The UI should support:

* Keyboard navigation
* Visible focus states
* Semantic HTML
* Accessible labels
* Sufficient text contrast
* Screen-reader-compatible controls
* Tooltips for technical abbreviations

Technical values such as:

```text
Hcmd
ρexfil
IF Score
```

should have explanatory tooltips.

---

# 41. Component Architecture

Recommended structure:

```text
frontend/
├── app/
│   ├── login/
│   ├── dashboard/
│   ├── log-upload/
│   ├── pcap-upload/
│   ├── alerts/
│   ├── incidents/
│   ├── threat-intelligence/
│   ├── reports/
│   └── copilot/
│
├── components/
│   ├── layout/
│   ├── dashboard/
│   ├── alerts/
│   ├── incidents/
│   ├── uploads/
│   ├── threat-intelligence/
│   ├── reports/
│   ├── copilot/
│   └── charts/
│
├── lib/
│   ├── api/
│   ├── auth/
│   └── utils/
│
├── hooks/
├── stores/
├── types/
└── styles/
```

---

# 42. State Management

## Server State

Use React Query for:

* Alerts
* Logs
* Incidents
* Dashboard metrics
* Threat intelligence
* Reports
* Copilot conversations

## Client State

Use Zustand for:

* Sidebar state
* UI preferences
* Active filters
* Investigation context
* Modal state

Avoid duplicating server data inside global client state.

---

# 43. API Integration

The frontend must consume the API specification from:

```text
04_API_SPECIFICATION.md
```

Examples:

```text
Dashboard
   ↓
GET /api/v1/dashboard/overview

Alerts
   ↓
GET /api/v1/alerts

Alert Details
   ↓
GET /api/v1/alerts/{alert_id}

Log Upload
   ↓
POST /api/v1/logs/upload

PCAP Upload
   ↓
POST /api/v1/pcap/upload

Copilot
   ↓
POST /api/v1/copilot/chat
```

---

# 44. Data Fetching Strategy

Use:

```text
React Query
```

for API data.

Requirements:

* Loading states
* Error handling
* Cache
* Refetch
* Polling for job status
* Optimistic updates where safe

---

# 45. Real-Time / Polling

The initial implementation may use polling for asynchronous processing.

Example:

```text
POST /logs/upload
        ↓
job_id
        ↓
Poll:
GET /logs/jobs/{job_id}
        ↓
COMPLETED
```

Future version:

```text
WebSocket / Server-Sent Events
```

may replace polling for real-time SOC events.

---

# 46. Design System

The frontend should maintain a centralized design system.

Define:

```text
Typography
Spacing
Border Radius
Shadows
Icons
Cards
Buttons
Inputs
Tables
Badges
Dialogs
Tooltips
Charts
```

Do not hardcode design values independently in every component.

---

# 47. Typography

The interface should use a clean modern sans-serif typeface.

Typography hierarchy:

```text
Page Title
Section Title
Card Title
Body
Metadata
Technical Data
```

Technical values such as:

```text
0.91
Hcmd
ρexfil
192.168.1.10
```

may use a monospace font where it improves readability.

---

# 48. Severity Design

Severity must remain visually consistent throughout the application.

Use consistent indicators for:

```text
CRITICAL
HIGH
MEDIUM
LOW
```

The same severity semantics must be used in:

* Dashboard
* Alerts
* Incidents
* Reports
* Copilot context
* Charts

---

# 49. Interactive Tables

Tables should support:

* Sorting
* Filtering
* Pagination
* Row selection
* Details navigation
* Responsive behavior

Large datasets must use server-side pagination.

Do not load thousands of records into the browser unnecessarily.

---

# 50. Charts

Charts should include:

* Tooltips
* Legends where required
* Accessible labels
* Empty states
* Loading states
* Responsive sizing

Charts must consume real API data.

---

# 51. Security UX

The frontend must never assume authorization based solely on hidden UI elements.

Example:

Hiding an Admin button does not provide security.

The backend must enforce:

```text
Authentication
+
RBAC
```

The frontend only reflects the permissions returned by the backend.

---

# 52. UI-to-API Mapping

| UI Module           | Primary API              |
| ------------------- | ------------------------ |
| Dashboard           | `/dashboard/*`           |
| Log Upload          | `/logs/*`                |
| PCAP Upload         | `/pcap/*`                |
| Detection           | `/detection/*`           |
| Alerts              | `/alerts/*`              |
| Incidents           | `/incidents/*`           |
| Threat Intelligence | `/threat-intelligence/*` |
| Reports             | `/reports/*`             |
| AI Copilot          | `/copilot/*`             |
| Authentication      | `/auth/*`                |

---

# 53. UI Completion Criteria

The frontend is considered production-ready when:

* All documented routes exist.
* Authentication works.
* RBAC-aware navigation works.
* Dashboard metrics are API-driven.
* Charts use real data.
* Log upload works.
* PCAP upload works.
* Processing status is displayed.
* Alerts are searchable and filterable.
* Alert investigation is functional.
* Incidents can be managed.
* Reports can be generated.
* Copilot can query approved context.
* Loading states exist.
* Empty states exist.
* Error states exist.
* Responsive behavior is implemented.
* Accessibility requirements are addressed.

---

# 54. v0 Prototype → Production Frontend

The v0 prototype should be treated as the visual reference.

The production implementation must preserve:

```text
Visual Identity
+
Navigation Structure
+
Dashboard Information Hierarchy
+
Behavioral Feature Visualization
+
SOC Workflow
```

while replacing static/demo data with API-driven data.

Migration path:

```text
v0 Prototype
      ↓
Component Extraction
      ↓
Next.js Production Components
      ↓
API Integration
      ↓
Real Database Data
      ↓
Real ML Results
```

---

# 55. Important UI Principle

The existing dashboard contains demonstration values such as:

```text
2,847,531 logs
127 threats
95% precision
91% F1
```

These values are acceptable for the prototype.

The production application must retrieve operational values from the backend.

Research evaluation values must remain clearly separated from live SOC metrics.

---

# 56. Frontend Implementation Order

```text
1. Application Layout
        ↓
2. Authentication
        ↓
3. Dashboard
        ↓
4. API Client
        ↓
5. Log Upload
        ↓
6. PCAP Upload
        ↓
7. Alerts
        ↓
8. Alert Investigation
        ↓
9. Incidents
        ↓
10. Threat Intelligence
        ↓
11. Reports
        ↓
12. AI Copilot
        ↓
13. Responsive / Accessibility
        ↓
14. Production Polish
```

---

# 57. Source of Truth

The frontend implementation must reference:

```text
01_PRD.md
02_SYSTEM_ARCHITECTURE.md
03_DATABASE_SCHEMA.md
04_API_SPECIFICATION.md
05_UI_UX_SPECIFICATION.md
```

When requirements conflict, the implementation must stop and resolve the conflict rather than silently inventing behavior.

---

# 58. Next Document

The next documentation artifact is:

```text
06_ML_PIPELINE.md
```

It will define the actual detection-engine implementation:

```text
Raw Logs
   ↓
Parsing
   ↓
Feature Extraction
   ↓
Command Entropy
   ↓
Exfiltration Risk
   ↓
Behavioral Feature Fusion
   ↓
Feature Validation
   ↓
Isolation Forest
   ↓
Anomaly Scoring
   ↓
Priority Engine
   ↓
Alert Generation
```

The ML document will be based on the research methodology and will explicitly distinguish the research evaluation pipeline from the production implementation.
