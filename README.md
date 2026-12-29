<div align="center">

# Heart & Lung Digital Twin

**A web app that shows a patient's heart and lungs in 3D and updates them from their clinical data.**

### [▶ Open the live demo](https://mariam-elsherbeny.github.io/heart-lung-backend/)

![Python](https://img.shields.io/badge/Python-3.10%20%7C%203.11-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?logo=pytorch&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?logo=scikitlearn&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)

[![The simulation page: John Doe with heart failure and pneumonia](docs/screenshots/simulation-pneumonia.webp)](https://mariam-elsherbeny.github.io/heart-lung-backend/)

</div>

A doctor logs in, opens a patient, and sees a beating heart and breathing lungs next to the patient's live vitals. A neural network classifies the heart condition, a set of rules decides the lung condition, and the matching 3D models are shown.

Graduation project, AI & Data Science, Egypt-Japan University of Science and Technology (E-JUST), 2025. **2nd place nationwide at Abdaa 13.**

> **Disclaimer:** this is a research prototype, not a medical device. The patients are fictional, the live vitals are simulated, and the predictions must not be used for clinical decisions.

**Contents:** [Screenshots](#screenshots) · [Features](#features) · [Architecture](#architecture) · [Tech stack](#tech-stack) · [Machine learning](#machine-learning) · [Run it locally](#run-it-locally) · [API](#api) · [Limitations](#limitations-and-roadmap)

## Screenshots

| Home | Login |
|---|---|
| ![Home page](docs/screenshots/home.webp) | ![Login page](docs/screenshots/login.webp) |
| **Patients** | **Dashboard** |
| ![List of patients](docs/screenshots/patients.webp) | ![Patient dashboard with blood tests](docs/screenshots/dashboard.webp) |
| **Normal heart and lungs** | **Heart failure, normal lungs** |
| ![Simulation of Alice Smith](docs/screenshots/simulation-normal.webp) | ![Simulation of John Doe](docs/screenshots/simulation-heart-failure.webp) |

**Try it:** open the [live demo](https://mariam-elsherbeny.github.io/heart-lung-backend/), press **Log in**, choose John Doe, open **Digital Twin**, and tick **Add edema**. The lungs change to pneumonia.

## Features

- Doctor login and a patient list for each doctor
- Patient dashboard with demographics, blood tests, family history and a heart MRI
- Animated 3D heart and lungs that you can rotate and zoom
- Heart condition from a neural network: **Normal**, **Abnormal** or **Heart Failure**
- Lung condition from clinical rules: **Normal** or **Pneumonia**
- Vitals that update every 5 seconds: blood pressure, pulse, breathing rate, temperature, SpO₂ and tidal volume
- Heart size adjusted for each patient from MRI-derived dimensions

## Architecture

The project runs in two ways. The **full app** has a Python server and a database. The **live demo** is a static copy on GitHub Pages, where the same network runs inside the browser.

### Full app

```mermaid
flowchart TB
    pages["Web pages<br/>Jinja2 + Tailwind CSS"]
    sim["Simulation page<br/>Three.js + vitals + lung rules"]
    api["FastAPI server<br/>main.py"]
    db[("SQLite<br/>doctors, patients")]
    ml["Preprocessing + network<br/>scikit-learn + PyTorch"]
    glb["3D models<br/>.glb files"]
    pages <-->|"login, patient data"| api
    sim <-->|"record in, heart class out"| api
    api <--> db
    api <--> ml
    api -->|"serves"| glb
```

### Live demo

```mermaid
flowchart LR
    net["Trained network<br/>app/ml_models/"] -->|"export script"| json["model.json"]
    big["3D models<br/>app/models/"] -->|"compress"| small["Small 3D models<br/>docs/models/"]
    json --> site["Static site<br/>docs/"]
    small --> site
    site -->|"push to main"| gh["GitHub Pages"]
    gh --> user["Visitor's browser<br/>runs everything"]
```

### What happens every 5 seconds

```mermaid
sequenceDiagram
    participant S as Simulation page
    participant A as FastAPI
    participant D as SQLite
    participant M as Neural network
    S->>A: GET /api/patient/{id}
    A->>D: Read the patient
    D-->>A: Clinical record
    A-->>S: Clinical record
    loop Every 5 seconds
        S->>S: Simulate new vitals
        S->>A: POST /api/predict (record + vitals)
        A->>M: Preprocess and classify
        M-->>A: Class 0, 1 or 2
        A-->>S: Predicted class
        S->>S: Apply lung rules
        S->>S: Show the matching 3D heart and lungs
    end
```

### Project structure

```
app/                         Full app
├── main.py                  FastAPI routes and API
├── database.py              Creates the SQLite database with demo data
├── logic/Models.py          Defines the network and loads the ML files
├── ml_models/               Weights, imputer, scalers, selector, encoder
├── models/                  3D models (Git LFS)
├── static/                  JavaScript, CSS, images, heart dimensions
└── templates/               HTML pages
docs/                        Live demo, published by GitHub Pages
├── js/                      Pages, 3D viewer, network and lung rules
├── models/                  Compressed 3D models
├── model.json               Exported network and preprocessing
└── patients.json            The two demo patients
scripts/
├── fit_scalers.py           Rebuilds the two scalers from the training table
├── export_web_model.py      Exports the network for the live demo
└── demo-css/                Source of the demo's stylesheet
```

## Tech stack

| Layer | Tools | Used for |
|---|---|---|
| Backend | FastAPI, Uvicorn, Jinja2 | Pages and JSON API |
| Database | SQLite | Doctors and patients |
| Machine learning | PyTorch, scikit-learn, pandas, NumPy | Preprocessing and heart classification |
| 3D | Three.js, glTF (`.glb`), Blender | Animated heart and lungs |
| Frontend | HTML, Tailwind CSS, JavaScript | User interface |
| Live demo | GitHub Pages, meshopt compression | Hosting without a server |
| Research | OpenCV, U-Net, K-means, Kaggle notebooks | Echo analysis and training labels |

## Machine learning

### From a patient record to a 3D model

```mermaid
flowchart LR
    rec["48 inputs"] --> num["42 numeric"]
    rec --> cat["6 categorical"]
    num --> imp["KNN<br/>imputer"] --> rob["Robust<br/>scaler"] --> sel["30 best<br/>(ANOVA F-test)"]
    cat --> one["One-hot<br/>13 columns"]
    sel --> std["Standard<br/>scaler"]
    one --> std
    std --> net["Network<br/>43 → 256 → 128 → 64 → 3"]
    net --> n["Normal"]
    net --> h["Heart Failure"]
    net --> a["Abnormal"]
```

Each hidden layer uses batch normalization, LeakyReLU and dropout. The network was trained with AdamW and cross-entropy loss.

### Where the training data comes from

```mermaid
flowchart TB
    echo["EchoNet-Dynamic<br/>echo videos + EF values"] --> km["K-means on EF<br/>3 groups"]
    km -->|"training labels"| merge["Merge rows by<br/>nearest EF (within 5)"]
    hf["Heart failure<br/>admissions table"] --> merge
    cad["Coronary artery<br/>disease table"] --> merge
    merge --> train["Train the network<br/>2,312 rows"]
    train --> app["ml_models/"]
    echo --> unet["U-Net heart chamber<br/>segmentation"]
    unet --> blender["Heart motion study<br/>and Blender models"]
    blender --> glb["3D heart models"]
```

The research notebooks and Blender files are in the [original project repository](https://github.com/MariamAsall/An-Integrated-Heart-and-Lung-Digital-Twin).

### Results, and what they mean

- The training notebook reports **97.6% accuracy** on a held-out 20% of the data.
- **This is not diagnostic accuracy.** The labels are groups of ejection fraction (EF), and EF is also one of the inputs, so the network mostly learns to recover the EF group.
- The three tables describe different people and were joined by similar EF, so a training row is not one real patient.
- The browser version gave the same class as the Python version on all 1,789 training rows without missing values.

## Run it locally

You need Python 3.10 or 3.11 and [Git LFS](https://git-lfs.com).

```bash
git clone https://github.com/mariam-elsherbeny/heart-lung-backend.git
cd heart-lung-backend
git lfs install
git lfs pull                      # downloads the full-size 3D models

python -m venv .venv
source .venv/bin/activate         # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cd app
uvicorn main:app --reload
```

Open http://127.0.0.1:8000 and log in with `drsmith` / `securePass123` (demo account).

The repository already includes a demo database. To reset it, run `python database.py` inside `app/`.

**Only the live demo**, without Python packages or Git LFS:

```bash
python -m http.server 8000 --directory docs
```

## API

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/doctor-login` | Checks the login and returns the doctor's ID |
| `GET` | `/api/patients?doctor_id=1` | Lists a doctor's patients |
| `GET` | `/api/patient/{id}` | Returns one patient's clinical record |
| `POST` | `/api/predict` | Returns the heart class: 0 Normal, 1 Heart Failure, 2 Abnormal |

FastAPI also creates interactive documentation at http://127.0.0.1:8000/docs.

## Limitations and roadmap

- [ ] Hash the passwords and add real sessions. Passwords are stored as plain text and the API does not check who is asking
- [ ] Train on labels that do not come from EF, then report a confusion matrix
- [ ] Replace the random vitals with a physiological model or recorded data
- [ ] Have the lung rules reviewed by a clinician
- [ ] Add automated tests, Docker and CI

## Team

Built by the five-member BeatBreath team at E-JUST.
