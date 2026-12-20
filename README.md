# SkyGuard AI

SkyGuard AI is an edge-to-cloud monitoring and anomaly detection system designed for Automatic Weather Station (AWS) networks. It tracks live environmental readings such as temperature, barometric pressure, humidity, wind, and rainfall to catch sensor drift, stuck values, hardware failures, and corrupted data in real time, while separating actual equipment faults from genuine severe weather.

Deployed URLs:
https://skyguard-web-6ynr.onrender.com
Cloud portal

https://skyguard-web-6ynr.onrender.com/receiver/
Receiver portal

https://skyguard-web-6ynr.onrender.com/sender/
sender portal

## Key Features

* **Real-Time Anomaly Scoring:** Uses a Deep Autoencoder to reconstruct expected weather patterns and flag spikes, frozen readings, and calibration drift via Mean Squared Error (MSE).
* **Software Edge Validation:** Simulates low-latency edge preprocessing with spike filtering, boundary checks, and missing-packet imputation prior to cloud ingestion.
* **Spatial-Temporal Cross-Validation:** Compares flagged readings against neighboring stations in the regional grid to reduce false alarms during extreme weather.
* **Multi-Surface Web Interface:** Separates sender simulation/handshakes, receiver monitoring, and cloud command dashboards.
* **Analytics & Exports:** Provides regional maps, live telemetry/MSE charts, activity logs, and client-side CSV/Excel exports.
* **Continuous Retraining Pipeline:** Supports retraining workflows to adapt as seasonal conditions shift.

## Tech Stack

* **Languages & Data:** Python, NumPy, Pandas, Scikit-learn, JavaScript, HTML, CSS
* **Machine Learning:** TensorFlow / Keras (Deep Autoencoder)
* **Backend & Database:** FastAPI, Uvicorn, SQLite
* **Frontend & Visualization:** Leaflet.js, Chart.js, SheetJS
* **Hosting & Local Dev:** Render (cloud deployment), Python `http.server` (local static hosting)

## Project Structure

```text
skyguard-web/
├── cloud/                  # FastAPI backend, SQLite DB, static cloud dashboard
│   ├── cloud_main.py
│   ├── cloud_data.sqlite
│   └── static/
├── ml/                     # Machine learning models & training pipelines
├── receiver/               # Receiver console UI (dashboard, map, logs)
│   ├── css/
│   ├── js/
│   ├── dashboard.html
│   ├── index.html
│   └── map.html
├── sender/                 # Sender simulator & BroadcastChannel handshake UI
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── station-detail.html
│   └── stations.html
├── shared/                 # Shared frontend utilities
└── requirements.txt

Prerequisites
Python 3.x
A modern web browser (Chrome, Edge, etc.)
git clone [https://github.com/](https://github.com/)<your-username>/skyguard-web.git
cd skyguard-web
2. Run the Cloud Backend

Option A: Local Cloud Server

Create and activate a fresh virtual environment, then install dependencies:
python -m venv .venv

Windows (PowerShell):
.venv\Scripts\activate

Mac / Linux:
source .venv/bin/activate

Install the required packages and start FastAPI with Uvicorn:
pip install -r requirements.txt
uvicorn cloud.cloud_main:app --reload --port 8000

Open http://localhost:8000 in your browser. Keep this terminal running.

Option B: Hosted Render Cloud

If you are using the deployed Render backend, update any hardcoded http://localhost:8000 URLs in sender/js/ and receiver/js/ to your https://<your-app-name>.onrender.com URL (and use wss:// if WebSockets are used). Ensure CORS is enabled on the backend for your local origins.

3. Run the Sender and Receiver

Open two separate terminals in the project root folder:

Terminal 2 (Sender):

cd sender
python -m http.server 5501

Terminal 3 (Receiver):

cd receiver
python -m http.server 5502

Open http://localhost:5501 for the Sender Console and http://localhost:5502 for the Receiver Console.

Note: Always serve sender and receiver over HTTP rather than opening .html files directly via file://. For tab-to-tab BroadcastChannel ping tests, both tabs must be opened on the exact same origin (scheme, host, and port) and use the same channel name.

Applications
Cleaning regional AWS feeds for meteorological and AgTech forecasting models
Predictive maintenance to spot drifting or failing field sensors early
Storm and disaster monitoring with fewer false hardware alerts
Limitations
Demo environment relies on software-simulated edge validation rather than physical microcontroller hardware
Field deployments still face physical sensor issues (dust, condensation, power brownouts, radiation-shield heating)
Production meteorological networks require formal calibration certificates, auditable QC flags, and secure OTA updates
