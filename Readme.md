# **Green Light Software — Reflex AI Traffic Management System**

### Smart India Hackathon 2025 — Team Void Pointers (DBS Global University)

---

## **Problem Statement (Aligned with SIH Theme)**

Urban intersections in India rely heavily on static, timer-based traffic signals that do not adapt to real-time traffic conditions. This results in long queues, unpredictable congestion, delayed emergency response, and economic losses.
The SIH theme calls for intelligent, real-time, automated decision-making systems. Green Light Software directly addresses this by enabling adaptive traffic signal control driven by AI.

---

## **Real-World Urgency and Impact**

Indian cities face:

* High congestion during peak hours
* Increased fuel consumption and emissions
* Poor emergency vehicle mobility
* Reduced productivity due to long commute times

These challenges require immediate adoption of a scalable, automated solution capable of reducing congestion without replacing existing infrastructure.

---

## **Solution Overview**

Green Light Software provides a real-time adaptive traffic management system that integrates:

* Live vehicle detection
* Congestion prediction
* Automated green-time optimization
* Real-time dashboard and digital twin visualization

It is an innovative yet practical solution that can be deployed using existing CCTV infrastructure, making it both feasible and scalable across urban India.

---

## **Use of Technology to Improve Efficiency**

The system leverages:

* AI-based vision models for lane-wise vehicle counting
* Predictive modeling to estimate upcoming congestion
* Optimization algorithms to allocate green times dynamically
* A fast backend built with FastAPI
* A responsive dashboard built with React + Vite

This technology stack significantly improves decision-making speed and traffic throughput.

---

## **The Dashboard**

![Dashboard with the simulated junction](docs/dashboard.png)

* **Live:** the junction with a sign on each side showing how many vehicles are coming, how busy that is and which light they see. Next to it, what the lights are doing and why, and what the next cycle should look like.
* **Temporal twin:** a timeline of past signal cycles up to the forecast for the next one. Move the slider or press Play to see who was waiting and how much green each road got.
* **Last cycles:** green times and emergency vehicles, cycle by cycle.
* **Check a photo:** the trained model finds and counts the vehicles in a traffic photo.
* **Cameras:** add an RTSP or HTTP stream, a video file or a webcam.

---

## **How It Fits Together**

```
camera, video or simulated junction  ->  backend (SIH-2025)  ->  this dashboard
                                         detect, count,
                                         forecast, decide
```

The AI backend is in [SIH-2025](https://github.com/Raavi29/SIH-2025). Its README explains the signal rules, the trained model and the test results.

---

## **Quick Start**

You need Python 3.10 or newer and Node.js 20.19 or newer. No camera is needed: the backend starts with a simulated junction.

**1. Start the backend**

```
git clone https://github.com/Raavi29/SIH-2025
cd SIH-2025
python -m venv venv
venv\Scripts\activate          # Linux and macOS: source venv/bin/activate
pip install -r requirements.txt
python -m backend
```

**2. Start the dashboard**, in a second terminal

```
git clone https://github.com/Raavi29/Green_Light_Team_Void_Pointers
cd Green_Light_Team_Void_Pointers/frontend
npm install
npm run dev
```

Open http://localhost:5173.

Photos and real cameras also need the detector: run `pip install -r requirements-vision.txt` in the backend folder and restart it.

If the backend runs somewhere else, set its address before `npm run dev` or `npm run build`, for example in `frontend/.env`:

```
VITE_BACKEND_URL=http://192.168.1.10:8000
```

---

## **What the Dashboard Uses**

| Request | Used for |
|---|---|
| `GET /status` | Camera list, and whether the detector is installed |
| `GET /live_data` | Counts, lights, plan and forecast, every second |
| `GET /history` | The timeline and the last cycles |
| `WS /ws/video/{camera_id}` | The live picture |
| `POST /upload_frame` | Check a photo |
| `POST /start_stream`, `POST /stop_stream` | Add or remove a camera |

---

## **Project Structure**

```
frontend/
  src/
    App.jsx               page layout and views
    api.js                calls to the backend
    useBackend.js         keeps the page up to date
    traffic.js            names, wording and small calculations
    traffic.test.js       npm test
    components/
    styles.css
  package.json
  vite.config.js
```

---

## **Key Technologies, Tools, and Datasets Used**

* Frontend: React, Vite
* Backend: Python, FastAPI, OpenCV, PyTorch (YOLOv5)
* Dataset: Indian Driving Dataset (IDD), and simulated traffic for the demo

---

## **Impact Analysis**

### Social Impact:

* Improved emergency response times
* Reduced traffic stress and accidents
* Smoother commuting experience

### Technical Impact:

* Establishes a standardized intelligent signal system
* Enables multi-intersection coordination
* Scales across cities with minimal hardware upgrades

### Economic Impact:

* Reduced fuel wastage
* Lower congestion-related economic losses
* Efficient urban mobility increases productivity

---

## **Why Our Team Is the Right Choice for SIH 2025**

Team Void Pointers brings:

* Strong technical expertise in AI, frontend, backend, and system design
* Experience in developing modular, production-ready systems
* A clear understanding of traffic domain challenges
* Fast, efficient execution suitable for hackathon environments
* A realistic and deployable solution aligned with national smart-city goals

---

## **Team — Void Pointers (DBS Global University)**

* Arush Pandey
* Parneet Kaur
* Aryan Yadav
* Varun Nigam
* Suryansh Singh
* Rishi Anand Sharma
