# SentinelAI-SOC
### AI-Powered Log Anomaly Detection & Security Operations Dashboard

SentinelAI-SOC is a final-year academic and personal project that combines system-log processing, Behavioral Feature Fusion (BFF), and Isolation Forest anomaly detection with a web-based Security Operations dashboard.

The project aims to help security analysts examine system-log activity, identify potentially anomalous behavior, and investigate security events through a centralized interface.

## Overview

SentinelAI-SOC combines a Python-based backend with a Next.js frontend to provide a practical environment for log analysis and security-event investigation.

The detection approach uses behavioral features extracted from log entries and an Isolation Forest model to identify unusual patterns.

### Key Features

- **User Authentication:** Analyst registration, login, and JWT-based authentication.
- **Log Management:** Upload and process supported log files (`.log`, `.txt`, and `.csv`).
- **Behavioral Feature Fusion:** Extract and combine behavioral features from processed log entries.
- **Anomaly Detection:** Apply an Isolation Forest model to identify potentially anomalous log activity.
- **Alert Management:** Backend APIs and dashboard components for security alerts.
- **Incident Management:** Backend APIs and frontend interface for incident investigation.
- **Threat Intelligence:** Threat-intelligence API and dashboard interface.
- **PCAP File Management:** Upload and manage PCAP/PCAPNG files in object storage.
- **SOC Dashboard:** Visualize log activity, anomalies, alerts, incidents, and security-related information.

> **Implementation note:** PCAP upload and storage are implemented; automated packet parsing and network anomaly detection are not currently claimed as completed features. The dashboard also includes visual areas that may remain under active integration.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Charts | Recharts |
| Backend | Python 3.13, FastAPI |
| Database | PostgreSQL |
| ORM and Migrations | SQLAlchemy, Alembic |
| Machine Learning | Scikit-learn, NumPy, SciPy |
| Anomaly Detection | Isolation Forest |
| Authentication | JWT, Argon2 password hashing |
| Object Storage | MinIO |
| Frontend Package Manager | pnpm |

## System Architecture

```text
             SOC Analyst
                  |
                  v
       Next.js Web Dashboard
                  |
                  v
            FastAPI Backend
                  |
       +----------+-----------+
       |          |           |
       v          v           v
 Authentication  Log       SOC APIs
                 Processing  |
                    |        |
                    v        v
              Behavioral   Alerts
              Feature      Incidents
              Fusion       Threat Intel
                    |
                    v
              Feature Matrix
                    |
                    v
              Isolation Forest
                    |
                    v
              Anomaly Results
                    |
                    v
               PostgreSQL

       MinIO: Uploaded file storage
```

## Repository Structure

```text
SentinelAI-SOC/
│
├── backend/
│   ├── app/
│   │   ├── api/              # FastAPI route handlers
│   │   ├── auth/               # Authentication and authorization
│   │   ├── database/         # Database connection and sessions
│   │   ├── ml/               # BFF and Isolation Forest modules
│   │   ├── models/           # SQLAlchemy database models
│   │   ├── parsers/          # Parsing-related modules
│   │   ├── schemas/          # API request and response schemas
│   │   ├── services/         # Application and processing services
│   │   ├── utils/            # Utility modules
│   │   ├── config.py         # Application configuration
│   │   └── main.py           # FastAPI application entry point
│   │
│   ├── alembic/              # Database migration scripts
│   ├── .env.example
│   ├── alembic.ini
│   ├── requirements.txt
│   └── test_*.py             # Standalone test scripts
│
├── frontend/
│   ├── app/                  # Next.js application pages
│   ├── components/           # Dashboard and UI components
│   ├── lib/                  # Frontend utilities
│   ├── package.json
│   └── pnpm-lock.yaml
│
├── docs/                     # Project documentation
├── .env.example
├── .gitignore
├── docker-compose.yml        # MinIO service
├── LICENSE
└── README.md
```

## Getting Started

Follow these instructions to run SentinelAI-SOC locally.

### Prerequisites

Install the following software:

- Python 3.13
- Node.js compatible with Next.js 16
- pnpm
- PostgreSQL
- Docker Desktop (for MinIO object storage)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/shaikamanulla840-pixel/SentinelAI-SOC.git

cd SentinelAI-SOC
```

### 2. Configure environment variables

Create local environment files from the provided examples.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
Copy-Item backend\.env.example backend\.env
```

**macOS/Linux:**

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

Update the configuration values in both files.

Configure:

- PostgreSQL connection URL.
- A strong JWT secret key.
- MinIO endpoint and credentials.
- The MinIO root password.

The `MINIO_SECRET_KEY` in `backend/.env` must match the `MINIO_ROOT_PASSWORD` in the root `.env`.

Keep actual `.env` files private. Do not commit them to GitHub.

### 3. Configure PostgreSQL

Create a PostgreSQL user and database for SentinelAI-SOC.

Connect to PostgreSQL using psql or pgAdmin and execute:

```sql
CREATE USER sentinelai WITH PASSWORD 'your_password';
CREATE DATABASE sentinelai OWNER sentinelai;
```

Update `DATABASE_URL` in `backend/.env` with the same username, password, host, and database name.

Example:

```env
DATABASE_URL=postgresql://sentinelai:your_password@localhost:5432/sentinelai
```

Make sure PostgreSQL is running before applying the database migrations.

### 4. Start MinIO

Start Docker Desktop, then run this command from the repository root:

```bash
docker compose up -d minio
```

MinIO services:

- API: `http://localhost:9000`
- Web Console: `http://localhost:9001`

Use the credentials configured in the root `.env` file.

### 5. Set up the Python backend

Create and activate a virtual environment from the repository root.

**Windows PowerShell:**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```powershell
python -m pip install -r backend\requirements.txt
```

Move into the backend directory:

```powershell
cd backend
```

Apply database migrations:

```powershell
alembic upgrade head
```

Start the FastAPI server:

```powershell
python -m uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

Health endpoint:

`http://127.0.0.1:8000/health`

### 6. Set up the frontend

Open a second terminal from the repository root.

Install frontend dependencies:

```bash
cd frontend
pnpm install
```

Start the development server:

```bash
pnpm dev
```

Frontend URL:

`http://localhost:3000`

The frontend communicates with the local backend at `http://127.0.0.1:8000`.

## Machine Learning Approach

The anomaly-detection workflow uses Behavioral Feature Fusion (BFF) and Isolation Forest.

### Processing Workflow

1. Upload a supported system-log file.
2. Process and parse the log entries.
3. Extract behavioral features.
4. Build the feature matrix.
5. Apply feature scaling.
6. Fit and execute the Isolation Forest detector.
7. Store the generated anomaly results.

### Behavioral Features

The current detection vector uses:

- Message Length
- Keyword Score
- Severity Level
- Command Entropy
- Exfiltration Risk

The Isolation Forest implementation uses Scikit-learn.

**Important:** The current application fits preprocessing and the Isolation Forest model on the uploaded log batch during processing. It should be understood as an initial batch-based detection implementation, not a persistent, pre-trained SOC model.

## API Overview

The backend exposes versioned REST API routes.

| Module | Base route |
|---|---|
| Authentication | `/api/v1/auth` |
| Logs | `/api/v1/logs` |
| Alerts | `/api/v1/alerts` |
| Incidents | `/api/v1/incidents` |
| PCAP | `/api/v1/pcaps` |
| Threat Intelligence | `/api/v1/threat-intelligence` |
| Dashboard | `/api/v1/dashboard` |

For available endpoints, request parameters, and response schemas, start the backend and visit `/docs`.

## Testing

The repository currently contains standalone backend test scripts:

- `backend/test_login.py`
- `backend/test_pipeline.py`
- `backend/test_heatmap.py`

These scripts are not a substitute for a complete automated test suite. Run them individually according to their contents and verify the required services and configuration first.

## Research Background

This project is associated with the research work:

**"Efficient Isolation Forest for Anomaly Detection in System Logs Using Behavioral Feature Fusion."**

The research explores the use of behavioral feature fusion and Isolation Forest for identifying anomalous system-log activity.

Experimental results reported in the research paper belong to that research evaluation and should be distinguished from independently verified performance measurements of the current web application.

## Project Status

SentinelAI-SOC is an academic project under development.

The repository contains the frontend dashboard, FastAPI backend, authentication, log-processing workflow, initial anomaly-detection implementation, database models, and supporting APIs.

Some proposed capabilities and dashboard sections may remain incomplete or require further integration.

## Future Improvements

- Improve anomaly-detection evaluation using independent datasets.
- Develop persistent model training and inference.
- Extend network traffic analysis beyond PCAP file storage.
- Improve alert correlation and incident investigation.
- Expand automated testing and application validation.
- Complete additional dashboard modules.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Author

**Shaik Amanulla**

GitHub: [shaikamanulla840-pixel](https://github.com/shaikamanulla840-pixel)

Project Repository: [SentinelAI-SOC](https://github.com/shaikamanulla840-pixel/SentinelAI-SOC)
