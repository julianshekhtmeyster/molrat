# Molrat

Molrat is a local molecular-design workspace. It stores projects on disk and includes local tools for structure entry, ADME and toxicity prediction, molecule generation, and Vina docking.

## Requirements

- Node.js 20+
- Python 3.12
- AutoDock Vina on your PATH for docking

## Run

```powershell
git clone https://github.com/julianshekhtmeyster/molrat.git
cd molrat

cd frontend
npm ci
cd ..\node-backend
npm ci
cd ..\python-backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..\node-backend
npm start
```

Open `http://localhost:5000`.

The Node server starts the local Python model service automatically. The first start loads the bundled model checkpoints and can take a short time.

## Local data

Projects are stored in `node-backend/local-data/projects.json`. This file is ignored by Git. Delete it to reset the workspace.

## Included tools

- Structure entry and local property estimates
- ADME and toxicity predictions
- Variational autoencoder molecule generation
- Vina docking against included BACE1 and FABP6 receptors

Molrat is for education and research prototyping. It is not clinical software.
