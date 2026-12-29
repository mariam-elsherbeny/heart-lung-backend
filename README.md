# Heart & Lung Digital Twin

**[Try the live demo](https://mariam-elsherbeny.github.io/heart-lung-backend/)**: runs in the browser with two fictional patients.

A web-based digital twin of heart and lung dynamics. A doctor logs in, opens a patient, and watches a live 3D heart and lung model that updates according to an ML model's prediction of the patient's cardiac condition.

> Graduation project at Egypt-Japan University of Science and Technology (E-JUST), AI & Data Science, 2025.
> 2nd place nationwide at Abdaa 13.

> **Disclaimer:** research prototype, not a medical device. Live vitals are **simulated**, and predictions must not be used for clinical decisions.

<!-- Add a screenshot or GIF here: ![demo](docs/demo.gif) -->

## Features

- Doctor login and per-doctor patient list
- Patient dashboard: demographics, blood tests, history, cardiac MRI
- Interactive 3D heart and lungs (Three.js) with animation
- ML classification of heart condition: **Normal / Abnormal / Heart Failure**
- Rule-based lung state (Normal / Pneumonia) from clinical markers
- Live vitals panel (BP, pulse, respiratory rate, temperature, SpO2, tidal volume)
- Heart model scaled per patient from MRI-derived dimensions

## Tech stack

| Layer | Tools |
|---|---|
| Backend | FastAPI, Jinja2, SQLite |
| ML | PyTorch (MLP), scikit-learn (imputer, encoder, feature selector) |
| Frontend | Three.js (GLTF models), Tailwind CSS, vanilla JS |
| Assets | `.glb` 3D models tracked with Git LFS |

## Project structure

```
app/
├── main.py              # FastAPI app and routes
├── database.py          # Creates and seeds the SQLite DB
├── logic/Models.py      # Loads ML artifacts and defines the network
├── ml_models/           # Network weights, imputer, encoder, selector and two scalers
├── models/              # 3D .glb models (Git LFS)
├── static/              # JS, CSS, images, audio, MRI scaling CSV
└── templates/           # HTML pages
```

## Getting started

**Prerequisites:** Python 3.10 or 3.11, [Git LFS](https://git-lfs.com)

```bash
git clone <your-repo-url>
cd <repo>
git lfs pull                      # downloads the .glb models

python -m venv .venv
source .venv/bin/activate         # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cd app
python database.py                # creates database.db with demo data
uvicorn main:app --reload
```

Open http://127.0.0.1:8000

**Demo login (seeded by `database.py`, demo only):** `drsmith` / `securePass123`

## How it works

1. The dashboard loads a patient's static clinical data from `/api/patient/{id}`.
2. The simulation page generates simulated vitals every 5 seconds and posts the combined record to `/api/predict`.
3. The backend preprocesses the record (impute, scale, select features, encode, scale again) and the network returns a class.
4. The class selects the heart model, and a rule set selects the lung model.

## Known limitations / roadmap

- [ ] Passwords are stored in plain text, so hash them and add real sessions/JWT
- [ ] The training labels are clusters of ejection fraction (EF), and EF is also an input, so the model mostly recovers the EF group and its accuracy is not diagnostic accuracy
- [ ] Vitals are random, so replace them with a physiological model or replayed real data
- [ ] Add tests, Docker, and CI
- [ ] Report model metrics (accuracy, confusion matrix) and add a model card
