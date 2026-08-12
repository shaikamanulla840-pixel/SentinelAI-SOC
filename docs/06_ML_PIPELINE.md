# SentinelAI SOC

## Machine Learning & Behavioral Feature Fusion Pipeline

**Version:** 1.0
**Project:** AI-Powered Log Anomaly Detection & SOC Dashboard
**Primary Model:** Isolation Forest
**Behavioral Layer:** Behavioral Feature Fusion (BFF)
**ML Framework:** scikit-learn
**Data Processing:** pandas / NumPy / Scapy

---

# 1. Purpose

This document defines the machine-learning and behavioral analytics pipeline used by SentinelAI SOC.

The objective is to detect anomalous system and user behavior by combining:

* System log features
* Network traffic features
* User command behavior
* Behavioral feature fusion
* Isolation Forest anomaly scoring
* Deterministic SOC priority rules

The design is based on the research work:

**"Efficient Isolation Forest for Anomaly Detection in System Logs Using Behavioral Feature Fusion."**

The research identified a limitation of conventional Isolation Forest applied to individual log records: it lacks behavioral context about the user generating those events. BFF addresses this by introducing command entropy and a combined log/network exfiltration indicator.

---

# 2. ML Pipeline Overview

```text
                    ┌─────────────────┐
                    │   Log Sources   │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │   Log Parser    │
                    └────────┬────────┘
                             │
                   mi, ki, ℓi
                             │
                             │
                    ┌────────▼────────┐
                    │  Feature Engine │
                    └────────┬────────┘
                             │
             ┌───────────────┼────────────────┐
             │               │                │
             ▼               ▼                ▼
        Command          Network         Behavioral
        Analysis         Analysis         Context
             │               │                │
             ▼               ▼                ▼
           Hcmd        bi, Hip          ρexfil
             │               │                │
             └───────────────┼────────────────┘
                             ▼
                 ┌─────────────────────┐
                 │ Behavioral Feature  │
                 │ Fusion (BFF)        │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │   Feature Matrix X  │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │   Isolation Forest  │
                 └──────────┬──────────┘
                            │
                            ▼
                    Anomaly Score
                            │
                            ▼
                 ┌─────────────────────┐
                 │   Priority Engine   │
                 └──────────┬──────────┘
                            │
                            ▼
                      SOC Alert
```

The research pipeline uses two offline inputs—syslog and PCAP—and fuses the resulting behavioral information before Isolation Forest scoring.

---

# 3. Detection Philosophy

SentinelAI SOC uses an unsupervised anomaly-detection approach.

The system should not depend on a large collection of manually labeled attacks for normal operation.

Instead, it establishes a behavioral baseline and identifies observations that are unusual within that baseline.

The detection model therefore focuses on:

```text
What does normal behavior look like?
                    ↓
How far does this observation deviate?
                    ↓
Is the deviation security-relevant?
                    ↓
What SOC priority should be assigned?
```

---

# 4. Input Data

The ML pipeline accepts two primary telemetry sources.

## 4.1 System Logs

Initial supported source:

```text
Syslog
```

Examples:

```text
/var/log/syslog
```

Future sources:

```text
Windows Event Logs
Application Logs
Authentication Logs
Cloud Logs
```

---

## 4.2 Network Traffic

Initial supported source:

```text
PCAP / PCAPNG
```

Processed using:

```text
Scapy
```

The research implementation uses tcpdump-generated PCAP captures and Scapy for packet parsing.

---

# 5. Log Parsing

The log parser converts raw log lines into structured records.

Each parsed event should contain:

```text
event_id
timestamp
user
host
source_ip
process
severity
message
command
```

The research implementation uses a regex tokenizer following the RFC 5424 field layout to extract structured log information.

---

# 6. Base Log Features

The initial BFF pipeline uses three primary log features.

---

## 6.1 Message Length

Symbol:

```text
mi
```

Definition:

The length of the log message body.

Purpose:

Long or unusual messages may contain payload information, while repeated short messages can characterize automated or brute-force activity.

The research defines `mi` as the message-body byte count.

---

## 6.2 Keyword Score

Symbol:

```text
ki
```

Definition:

Number of high-risk keywords appearing in the event.

Initial vocabulary:

```text
unauthorized
failure
denied
invalid
error
rejected
```

Occurrences are counted rather than treated only as binary presence/absence.

Example:

```text
"authentication failure denied"
```

would produce:

```text
ki = 2
```

if both `failure` and `denied` are counted.

The keyword vocabulary must be configurable.

---

## 6.3 Severity Level

Symbol:

```text
ℓi
```

Range:

```text
0 – 7
```

Based on RFC 5424 severity numbering.

```text
0 Emergency
1 Alert
2 Critical
3 Error
4 Warning
5 Notice
6 Informational
7 Debug
```

The research identifies levels 0–3 as high-severity conditions.

---

# 7. Network Feature Extraction

Scapy processes the uploaded PCAP.

For each relevant event, the pipeline extracts:

```text
source_ip
destination_ip
protocol
timestamp
packet_length
```

The pipeline aggregates traffic associated with the source IP within a behavioral time window.

---

# 8. Packet Byte Volume

Symbol:

```text
bi
```

Definition:

Total packet bytes associated with a source IP during the configured observation window.

Purpose:

Detect unusually large network transfers.

The research associates packets with a log event using source IP and a temporal window.

---

# 9. Source IP Entropy

Symbol:

```text
Hip
```

Definition:

Shannon entropy of the source-IP distribution within the observation window.

Interpretation:

```text
High Hip
    ↓
Many distinct source IPs
    ↓
Possible scanning/lateral movement
```

Whereas:

```text
Low Hip + High bi
        ↓
Large transfer from a concentrated source
        ↓
Possible exfiltration pattern
```

`Hip` is an intermediate network feature and is **not part of the final five-dimensional BFF vector in the current research design**.

---

# 10. Behavioral Observation Window

Initial research configuration:

```text
T = 60 seconds
```

The research evaluated windows of:

```text
10 seconds
30 seconds
60 seconds
120 seconds
300 seconds
```

The 60-second configuration produced the strongest reported result on the experimental dataset:

```text
Precision = 0.95
Recall = 0.88
F1 = 0.91
```

However, the research explicitly identifies the 60-second window as requiring tuning for real deployments.

Therefore:

```text
BEHAVIOR_WINDOW_SECONDS=60
```

must be configurable.

---

# 11. Command Entropy

## Feature

```text
Hcmd
```

Purpose:

Measure command diversity for a user within the observation window.

The feature addresses a limitation of conventional log-level anomaly detection: a user can suddenly execute a highly repetitive command sequence without any individual log entry necessarily appearing anomalous.

---

# 12. Command Entropy Formula

For user `u`, let:

```text
Cu = {c1, c2, ..., cn}
```

represent commands observed during the window.

The entropy is:

```text
Hcmd(u) = - Σ p(c|u) log₂ p(c|u)
```

where:

```text
p(c|u) = count(c, Cu) / |Cu|
```

The research applies Laplace smoothing with:

```text
α = 0.01
```

to reduce sensitivity to rare commands in small observation windows.

---

# 13. Command Entropy Interpretation

Low entropy:

```text
Repeated commands
      ↓
Low behavioral diversity
      ↓
Potential automated loop / suspicious activity
```

Higher entropy:

```text
Diverse commands
      ↓
Broader user activity
```

The research dataset observed:

```text
Normal users:
approximately 2.1 – 3.8 bits

Exfiltration scenario:
< 1.0 bit

Privilege escalation scenario:
approximately 0.5 bit
```

These values are **research observations**, not universal production thresholds.

---

# 14. Insufficient Command History

A user may have too few commands within a window to produce a reliable behavioral estimate.

The production implementation should therefore support:

```text
minimum_command_count
```

Example configuration:

```text
MIN_COMMAND_COUNT=3
```

If insufficient history exists:

```text
Hcmd = NULL
```

or the system should use a defined fallback strategy.

The fallback must be explicitly represented rather than silently treating missing behavioral evidence as normal behavior.

---

# 15. Exfiltration Risk

Feature:

```text
ρexfil
```

Type:

```text
Binary
```

Possible values:

```text
0 = inactive
1 = active
```

The feature combines:

```text
Suspicious log activity
        +
High network transfer volume
```

The research found that this conjunction was more useful than either signal independently.

---

# 16. Exfiltration Risk Formula

The research defines:

```text
ρexfil(i) =
1[ki > 1] × 1[bi > b̂90]
```

where:

```text
b̂90
```

is the 90th percentile of packet-byte volumes.

Therefore:

```text
ρexfil = 1
```

when:

```text
ki > 1
AND
bi > 90th percentile traffic volume
```

Otherwise:

```text
ρexfil = 0
```

The research reports that the double-keyword threshold improved precision compared with a single-keyword trigger.

---

# 17. Percentile Calculation

The 90th percentile must be calculated from the appropriate behavioral baseline.

For production:

```text
Current observation
        ↓
Compare against established traffic baseline
        ↓
90th percentile threshold
```

The threshold must not be calculated using future evaluation/test observations.

For offline evaluation, percentile statistics must be calculated independently inside the training portion of each fold.

This prevents information from the validation/test data from leaking into the feature-generation process.

---

# 18. Final BFF Feature Vector

The current research architecture feeds a five-feature vector into Isolation Forest:

```text
X = [
    mi,
    ki,
    ℓi,
    Hcmd,
    ρexfil
]
```

Therefore:

```text
X ∈ R⁵
```

The research feature diagram explicitly identifies this as the final fusion vector.

Important:

```text
bi
Hip
```

are network-derived intermediate features used to compute behavioral context, but they are **not directly included in the current five-feature IF input**.

---

# 19. Feature Matrix

For `n` observations:

```text
X =
[
 x1
 x2
 ...
 xn
]
```

where:

```text
xi = [
    mi,
    ki,
    ℓi,
    Hcmd,
    ρexfil
]
```

Example:

```text
[
  [120, 0, 6, 3.2, 0],
  [85,  2, 3, 0.7, 1],
  [240, 1, 2, 0.5, 0]
]
```

The actual implementation must normalize/transform features as required by the chosen training pipeline and preserve the exact transformation parameters.

---

# 20. Feature Validation

Before ML inference, validate:

* Missing values
* Infinite values
* Invalid severity values
* Negative message lengths
* Invalid entropy values
* Invalid binary flags
* Duplicate events
* Timestamp inconsistencies

Invalid records should be:

```text
Rejected
OR
Quarantined
```

rather than silently entering the model.

---

# 21. Feature Scaling

The final feature vector contains features with different numerical scales:

```text
mi
ki
ℓi
Hcmd
ρexfil
```

The production implementation must define a deterministic preprocessing strategy.

If scaling is used:

```text
Fit scaler
     ↓
Training baseline only
     ↓
Persist scaler
     ↓
Apply same scaler during inference
```

The scaler must never be fitted independently on incoming inference data.

---

# 22. Isolation Forest

## Algorithm

```text
Isolation Forest
```

Library:

```text
scikit-learn
```

Purpose:

Identify observations that are easier to isolate from the normal behavioral population.

The research selected Isolation Forest because it is computationally practical and works without requiring large labeled datasets.

---

# 23. Model Parameters

Research configuration:

```text
n_estimators = 100
max_samples = 256
```

These values should be the initial production defaults.

Configuration:

```text
IF_N_ESTIMATORS=100
IF_MAX_SAMPLES=256
```

---

# 24. Contamination Parameter

The research experiment used:

```text
η = 0.10
```

because its synthetic dataset was constructed with approximately 10% anomalous observations.

However, the production implementation must **not automatically assume that exactly 10% of incoming data is anomalous**.

Therefore:

```text
IF_CONTAMINATION
```

must be configurable.

More importantly, production threshold selection must be based on a documented baseline/calibration strategy rather than blindly copying the known anomaly rate from a synthetic evaluation dataset.

---

# 25. Training vs Inference

The production ML system must distinguish between:

```text
Model Training
```

and:

```text
Model Inference
```

---

## Training

```text
Baseline Data
      ↓
Parsing
      ↓
Feature Extraction
      ↓
BFF
      ↓
Preprocessing
      ↓
Isolation Forest
      ↓
Model Artifact
```

Store:

```text
model
preprocessor
feature configuration
threshold configuration
model version
training metadata
```

---

## Inference

```text
New Logs / PCAP
      ↓
Parsing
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

The inference path must never retrain the model automatically unless an explicit retraining operation is requested.

---

# 26. Model Versioning

Every model must have a unique version.

Example:

```text
bff-iforest-v1.0
```

Model metadata:

```text
model_version
training_timestamp
training_dataset
feature_schema_version
preprocessor_version
parameters
threshold_configuration
```

Every `anomaly_result` must store the model version used.

---

# 27. Data Leakage Prevention

This is a mandatory requirement.

No information from validation or test data may influence:

* Feature scaling
* Vocabulary construction
* Traffic percentile thresholds
* Behavioral baselines
* Model fitting
* Decision threshold selection

For evaluation:

```text
Training Fold
     ↓
Fit feature preprocessing
     ↓
Calculate baseline statistics
     ↓
Calculate traffic percentile
     ↓
Fit Isolation Forest
     ↓
Apply to validation fold
```

The validation fold must remain unseen during fitting.

---

# 28. Cross-Validation Architecture

For research evaluation:

```text
Dataset
   ↓
Stratified K-Fold
   │
   ├── Fold 1
   ├── Fold 2
   ├── Fold 3
   ├── Fold 4
   └── Fold 5
```

For every fold:

```text
Training partition
        ↓
Fit preprocessing
        ↓
Fit behavioral baseline
        ↓
Fit Isolation Forest
        ↓
Determine permitted threshold/calibration
        ↓
Evaluate on held-out partition
```

The paper reports five-fold stratified cross-validation for its evaluation.

---

# 29. Production Baseline

Production deployment should establish a baseline from data believed to represent normal activity.

Example:

```text
Baseline Collection Period
        ↓
Normal Logs
        +
Normal Network Activity
        ↓
Feature Extraction
        ↓
BFF
        ↓
Model Training
```

The baseline period must be configurable.

Example:

```text
BASELINE_DAYS=7
```

The actual value should be validated experimentally.

---

# 30. Anomaly Score

Isolation Forest produces an anomaly-related score.

The research formulation uses:

```text
s(x, ψ) = 2^(-E[h(x)] / c(ψ))
```

where:

```text
h(x)
```

is the isolation path length and:

```text
c(ψ)
```

is the expected path length for the sample size.

The research describes higher scores as more anomalous, with approximately `0.5` corresponding to nominal behavior in its formulation.

The production implementation must standardize the score representation exposed by the API so the frontend and priority engine use one consistent interpretation.

---

# 31. Score Normalization

If the underlying library returns a score orientation different from the product's anomaly-score convention, the ML service must explicitly transform it.

Example conceptual mapping:

```text
Raw Model Score
       ↓
Score Adapter
       ↓
SentinelAI Anomaly Score
       ↓
0 – 1
```

The transformation must be documented and unit-tested.

---

# 32. Confidence Score

The system may expose:

```text
confidence_score
```

but this must not be described as a calibrated probability unless a calibration procedure has actually been implemented.

Initial interpretation:

```text
Model anomaly strength
```

rather than:

```text
Probability that an attack occurred
```

This distinction is important for analyst trust.

---

# 33. Threat Classification

Isolation Forest itself identifies anomalous observations.

It does not inherently provide semantic attack classes.

Therefore SentinelAI should separate:

```text
Anomaly Detection
```

from:

```text
Threat Classification
```

Initial threat classification may use behavioral evidence:

```text
ρexfil = 1
        ↓
Potential Exfiltration

Low Hcmd + suspicious privilege-related keywords
        ↓
Potential Privilege Escalation

Anomalous behavior without specific evidence
        ↓
Behavioral Anomaly
```

Classification logic must be transparent and explainable.

---

# 34. Priority Engine

The Priority Engine converts detection results into SOC action levels.

Initial research rules:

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

These rules are derived from the research priority layer.

---

# 35. Priority Engine Design

```text
Isolation Forest
       │
       ├── anomaly_score
       │
       └── ρexfil
              │
              ▼
       Priority Engine
              │
       ┌──────┼──────┐
       ▼      ▼      ▼
   Critical  High  Medium/Low
```

The priority layer is deterministic and requires no additional ML training.

---

# 36. Alert Generation

When an observation crosses the configured detection/priority criteria:

```text
Anomaly Result
      ↓
Priority Engine
      ↓
SOC Alert
```

Alert fields:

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
detected_at
```

---

# 37. Explainability

Every alert should retain the evidence used to generate it.

Example:

```text
Why was this alert generated?

IF Score:
0.91

Hcmd:
0.72 bits

Exfiltration Risk:
1

Keyword Score:
3

Traffic Volume:
Above 90th percentile

Priority:
CRITICAL
```

This evidence can later be supplied to the AI Copilot.

---

# 38. Research Evaluation Pipeline

The research evaluation uses:

```text
Synthetic Dataset
        ↓
5-Fold Stratified CV
        ↓
BFF
        ↓
Isolation Forest
        ↓
Metrics
```

The reported dataset contains:

```text
Normal: 9,000
Exfiltration: 540
Privilege Escalation: 540
Total: 10,080
```

The research reports BFF:

```text
Precision = 0.95 ± 0.02
Recall = 0.88 ± 0.02
F1 = 0.91 ± 0.02
```

compared with:

```text
Log-only IF:
F1 = 0.78 ± 0.03

Network-only IF:
F1 = 0.75 ± 0.04
```

These are research evaluation results, not guaranteed production performance.

---

# 39. Production Evaluation

Production performance must be measured separately.

Required metrics:

```text
Precision
Recall
F1
False Positive Rate
False Negative Rate
Detection Latency
Processing Throughput
```

Additional SOC-specific metrics:

```text
Critical Alert Precision
Alert Volume per Hour
Mean Time to Acknowledge
Mean Time to Resolve
```

---

# 40. Ablation Testing

The research reports:

```text
Full BFF:
F1 = 0.91

Without ρexfil:
F1 = 0.84

Without Hcmd:
F1 = 0.85

Without both:
F1 = 0.78
```

This demonstrates the contribution of both behavioral features in the research evaluation.

The production ML repository should preserve an evaluation mode that can reproduce this comparison.

---

# 41. Error Analysis

The research identified:

### False Positives

Examples:

* Cron backup jobs
* Administrative diagnostic bursts

### False Negatives

Examples:

* Privilege escalation events with insufficient keyword count
* Compressed transfers with reduced network byte volume

The research explicitly identifies these as limitations.

These cases should become regression tests for future versions.

---

# 42. Known Model Limitations

## Fixed Command Vocabulary

A newly installed tool may produce unfamiliar commands and affect Hcmd behavior.

The research identifies this as an unresolved limitation.

---

## Fixed Observation Window

The 60-second window may not be optimal for every environment.

---

## Compression Evasion

Compressed transfers may reduce byte volume enough to prevent `ρexfil` activation.

---

## Cron / Scheduled Jobs

Legitimate automated activity may resemble suspicious behavior.

---

## Low-and-Slow Attacks

Slow exfiltration may remain below threshold-based detection.

---

# 43. Future ML Improvements

Potential future versions:

```text
Incremental Hcmd
       ↓
Streaming Detection
```

```text
Cron-aware Baselines
       ↓
Reduced Scheduled-job False Positives
```

```text
Compression-aware Traffic Features
       ↓
Improved Exfiltration Detection
```

These improvements are consistent with the research's stated future-work directions.

---

# 44. ML Service Architecture

Recommended structure:

```text
ml-engine/
│
├── preprocessing/
│   ├── log_features.py
│   ├── network_features.py
│   └── transformers.py
│
├── behavioral/
│   ├── command_entropy.py
│   └── exfiltration_risk.py
│
├── bff/
│   └── fusion.py
│
├── models/
│   ├── isolation_forest.py
│   └── model_registry.py
│
├── scoring/
│   ├── anomaly_score.py
│   └── priority_engine.py
│
├── evaluation/
│   ├── metrics.py
│   ├── cross_validation.py
│   └── ablation.py
│
├── schemas/
│   └── features.py
│
└── tests/
```

---

# 45. ML Pipeline Execution

Production processing:

```text
1. Receive parsed telemetry
        ↓
2. Build behavioral windows
        ↓
3. Extract log features
        ↓
4. Extract network features
        ↓
5. Calculate Hcmd
        ↓
6. Calculate ρexfil
        ↓
7. Construct five-feature vector
        ↓
8. Validate features
        ↓
9. Apply stored preprocessing
        ↓
10. Run Isolation Forest
        ↓
11. Generate anomaly score
        ↓
12. Apply priority rules
        ↓
13. Persist anomaly result
        ↓
14. Generate alert if required
```

---

# 46. Model Artifact Storage

Model artifacts should be stored separately from source code.

Recommended structure:

```text
models/
└── bff-iforest-v1.0/
    ├── model.joblib
    ├── preprocessor.joblib
    ├── metadata.json
    └── feature_schema.json
```

Production object storage:

```text
MinIO
```

or another configured object-storage service.

---

# 47. Model Metadata

Example:

```json
{
  "model_version": "bff-iforest-v1.0",
  "algorithm": "IsolationForest",
  "n_estimators": 100,
  "max_samples": 256,
  "feature_schema": [
    "message_length",
    "keyword_score",
    "severity_level",
    "command_entropy",
    "exfiltration_risk"
  ]
}
```

Additional metadata should include:

```text
training_dataset
training_timestamp
preprocessor_version
baseline_period
threshold_configuration
```

---

# 48. Retraining Strategy

Retraining must be explicit.

Possible workflow:

```text
Collect Baseline
       ↓
Validate Data Quality
       ↓
Feature Generation
       ↓
Train Candidate Model
       ↓
Evaluate
       ↓
Compare With Current Model
       ↓
Approve
       ↓
Register New Version
       ↓
Deploy
```

A failed candidate model must never automatically replace the production model.

---

# 49. Model Registry

The system should maintain:

```text
Model Version
Status
Training Dataset
Metrics
Created At
Approved By
Deployment Status
```

Example:

```text
bff-iforest-v1.0
    ACTIVE

bff-iforest-v1.1
    TESTING

bff-iforest-v0.9
    RETIRED
```

---

# 50. Monitoring

The ML service should monitor:

### Data Quality

* Missing feature rate
* Invalid feature rate
* Feature distribution changes

### Model Behavior

* Anomaly rate
* Alert volume
* Score distribution
* False-positive feedback

### Performance

* Processing latency
* Throughput
* CPU usage
* Memory usage

---

# 51. Drift Detection

Future implementation should monitor whether production feature distributions differ significantly from the training baseline.

Important features:

```text
message_length
keyword_score
severity_level
Hcmd
packet_bytes
ρexfil
```

If significant drift occurs:

```text
Drift Detected
      ↓
Analyst Review
      ↓
Potential Retraining
```

Retraining must not be automatic without validation.

---

# 52. Security Requirements for ML

The ML pipeline must:

* Validate all uploaded data
* Reject malformed files
* Sandbox file processing where appropriate
* Prevent arbitrary code execution from uploaded data
* Protect model artifacts
* Authenticate ML-service requests
* Log model execution events
* Never expose internal model files through the frontend

---

# 53. Performance Reference

The research implementation reported a total pipeline runtime of approximately:

```text
3.7 seconds
```

for its 10,000-entry experimental workload on a single CPU core.

Reported stages:

```text
Syslog parsing:          0.6 s
PCAP parsing:            1.8 s
Feature fusion:          0.3 s
Isolation Forest:        0.9 s
Priority assignment:     0.1 s
Total:                   3.7 s
```

These numbers are a research reference point and must not be treated as a production SLA.

---

# 54. Testing Strategy

The ML implementation must include:

## Unit Tests

* Keyword extraction
* Severity extraction
* Command entropy
* Exfiltration risk
* Feature fusion
* Score conversion
* Priority assignment

## Integration Tests

```text
Log
 ↓
Parser
 ↓
BFF
 ↓
Isolation Forest
 ↓
Alert
```

## Regression Tests

Include known research error cases:

* Cron backup
* Diagnostic command burst
* Compressed transfer
* Low keyword-count privilege escalation

## Evaluation Tests

* Cross-validation
* Ablation
* Baseline comparison
* Threshold sensitivity

---

# 55. Explainability Contract

Every detection result must be explainable using stored evidence.

Minimum explanation fields:

```text
model_version
anomaly_score
message_length
keyword_score
severity_level
command_entropy
exfiltration_risk
source_ip
packet_bytes
priority
```

This allows:

```text
SOC Analyst
      ↓
Alert
      ↓
Evidence
      ↓
AI Copilot
      ↓
Human-readable explanation
```

---

# 56. ML-to-Backend Contract

The ML engine should return a structured result:

```json
{
  "model_version": "bff-iforest-v1.0",
  "anomaly_score": 0.91,
  "predicted_anomaly": true,
  "confidence_score": 0.94,
  "features": {
    "message_length": 148,
    "keyword_score": 3,
    "severity_level": 2,
    "command_entropy": 0.72,
    "exfiltration_risk": 1
  },
  "threat_type": "EXFILTRATION",
  "priority": "CRITICAL"
}
```

The backend persists this result into:

```text
anomaly_results
alerts
```

as appropriate.

---

# 57. ML-to-Dashboard Flow

```text
ML Engine
    ↓
Anomaly Result
    ↓
FastAPI
    ↓
PostgreSQL
    ↓
Dashboard API
    ↓
Next.js
    ↓
SOC Analyst
```

The dashboard must never directly access the ML model or database.

---

# 58. Research vs Production Separation

The project must maintain a clear distinction:

```text
Research Pipeline
        │
        ├── Synthetic dataset
        ├── Controlled evaluation
        ├── 5-fold CV
        ├── Reported metrics
        └── Experimental configurations
```

versus:

```text
Production Pipeline
        │
        ├── Real uploaded telemetry
        ├── Baseline training
        ├── Versioned model
        ├── Configurable thresholds
        ├── Monitoring
        └── Analyst feedback
```

Research results must never be presented as guaranteed production performance.

---

# 59. Definition of ML Completion

The ML pipeline is considered implementation-ready when:

* Log parser is implemented.
* PCAP parser is implemented.
* `mi`, `ki`, and `ℓi` are extracted.
* `Hcmd` is implemented.
* `ρexfil` is implemented.
* Five-feature BFF vector is generated.
* Feature validation is implemented.
* Preprocessing is reproducible.
* Isolation Forest is versioned.
* Anomaly scores are standardized.
* Priority rules are implemented.
* Detection results are persisted.
* Model metadata is stored.
* Training and inference are separated.
* Evaluation prevents data leakage.
* Unit and integration tests exist.
* Research evaluation can be reproduced.
* Production metrics are separated from research metrics.

---

# 60. Next Document

The next documentation artifact is:

```text
07_DEPLOYMENT_ARCHITECTURE.md
```

It will define how the complete SentinelAI SOC system runs as a deployable application:

```text
Next.js
    ↓
FastAPI
    ↓
Redis / Celery
    ↓
ML Engine
    ↓
PostgreSQL
    ↓
MinIO
```

It will cover:

* Docker architecture
* Docker Compose
* Environment variables
* Network configuration
* Volumes
* Secrets
* Development environment
* Production environment
* CI/CD
* Health checks
* Logging
* Backups
* Monitoring
* Deployment to cloud
