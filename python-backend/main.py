"""Local-only API for the Chemprop checkpoints bundled with Molrat."""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from rdkit import Chem
from rdkit.Chem import AllChem
from meeko import MoleculePreparation, PDBQTWriterLegacy
import os
import shutil
import subprocess
import tempfile

from models import predict
import sys
from pathlib import Path

GENERATOR_ROOT = Path(__file__).parent / "tools" / "generation" / "hgraph2graph"
PROTEIN_ROOT = Path(__file__).parent / "protein_docking_options"
sys.path.insert(0, str(GENERATOR_ROOT))
from generate import generate_structures

app = FastAPI(title="Molrat local models")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", "http://127.0.0.1:5000"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictionRequest(BaseModel):
    model: str
    smiles_list: list[str]


class DockingRequest(BaseModel):
    smiles: str
    receptor: str = "bace1_2zht"
    poses: int = 5
    exhaustiveness: int = 8


PREDICTORS = {
    "hia": predict.HIAPredictions,
    "caco": predict.CACOPredictions,
    "pampa": predict.PAMPAPredictions,
    "pgp": predict.PGPPredictions,
    "bio": predict.BioPredictions,
    "lipo": predict.LipoPredictions,
    "solu": predict.SoluPredictions,
    "free": predict.FreePredictions,
    "bbb": predict.BBBPredictions,
    "2c19": predict.CYP2C19Predictions,
    "2d6": predict.CYP2D6Predictions,
    "3a4": predict.CYP3A4Predictions,
    "1a2": predict.CYP1A2Predictions,
    "2c9": predict.CYP2C9Predictions,
    "herg": predict.HERGPredictions,
    "ames": predict.AMESPredictions,
    "dili": predict.DILIPredictions,
    "skin": predict.SkinPredictions,
    "ld50": predict.Ld50Predictions,
    "nrarlbd": predict.NRARLBDPredictions,
    "nrahr": predict.NRAHRPredictions,
}


@app.get("/health")
def health():
    return {"ready": True, "models": sorted(PREDICTORS)}


@app.post("/api/predict")
def run_prediction(request: PredictionRequest):
    predictor = PREDICTORS.get(request.model)
    if predictor is None:
        raise HTTPException(status_code=404, detail=f"Unknown local model: {request.model}")
    if not request.smiles_list or any(Chem.MolFromSmiles(smiles) is None for smiles in request.smiles_list):
        raise HTTPException(status_code=400, detail="Provide one or more valid SMILES strings.")

    values = predictor(request.smiles_list)
    flattened = [row[0] if isinstance(row, list) and len(row) == 1 else row for row in values]
    return {"prediction": flattened[0] if len(flattened) == 1 else flattened}


@app.get("/api/generate-structures")
def generate(count: int = 10):
    if not 1 <= count <= 100:
        raise HTTPException(status_code=400, detail="Choose between 1 and 100 structures.")
    return {"smiles": generate_structures(count)}


def receptor_center(path: Path):
    coordinates = []
    for line in path.read_text().splitlines():
        if line.startswith(("ATOM", "HETATM")):
            try:
                coordinates.append((float(line[30:38]), float(line[38:46]), float(line[46:54])))
            except ValueError:
                continue
    if not coordinates:
        raise ValueError("The receptor has no readable atomic coordinates.")
    return [sum(axis) / len(coordinates) for axis in zip(*coordinates)]


@app.post("/api/dock")
def dock(request: DockingRequest):
    vina = shutil.which("vina")
    receptor_pdb = PROTEIN_ROOT / f"{request.receptor}.pdb"
    receptor_pdbqt = PROTEIN_ROOT / f"{request.receptor}.pdbqt"
    if vina is None:
        raise HTTPException(status_code=503, detail="Vina is not installed. Install AutoDock Vina locally, then restart Molrat.")
    if not receptor_pdb.exists() or not receptor_pdbqt.exists():
        raise HTTPException(status_code=404, detail="Selected bundled receptor is unavailable.")
    mol = Chem.MolFromSmiles(request.smiles)
    if mol is None:
        raise HTTPException(status_code=400, detail="Provide a valid SMILES string.")

    mol = Chem.AddHs(mol)
    if AllChem.EmbedMolecule(mol, AllChem.ETKDG()) == -1:
        raise HTTPException(status_code=400, detail="Could not generate a 3D ligand conformer.")
    AllChem.UFFOptimizeMolecule(mol)
    setup = MoleculePreparation().prepare(mol)[0]
    ligand_pdbqt, success, error = PDBQTWriterLegacy.write_string(setup)
    if not success:
        raise HTTPException(status_code=400, detail=error or "Could not prepare the ligand for Vina.")

    center = receptor_center(receptor_pdb)
    with tempfile.TemporaryDirectory() as directory:
        ligand_path = Path(directory) / "ligand.pdbqt"
        output_path = Path(directory) / "docked.pdbqt"
        log_path = Path(directory) / "vina.log"
        ligand_path.write_text(ligand_pdbqt)
        command = [vina, "--receptor", str(receptor_pdbqt), "--ligand", str(ligand_path), "--center_x", str(center[0]), "--center_y", str(center[1]), "--center_z", str(center[2]), "--size_x", "30", "--size_y", "30", "--size_z", "30", "--num_modes", str(max(1, min(20, request.poses))), "--exhaustiveness", str(max(1, min(32, request.exhaustiveness))), "--out", str(output_path), "--log", str(log_path)]
        completed = subprocess.run(command, capture_output=True, text=True, timeout=180)
        if completed.returncode != 0:
            raise HTTPException(status_code=500, detail=completed.stderr.strip() or completed.stdout.strip() or "Vina failed.")
        score = None
        for line in log_path.read_text().splitlines():
            columns = line.split()
            if columns and columns[0] == "1" and len(columns) > 1:
                score = float(columns[1])
                break
        return {"score": score, "poses": output_path.read_text(), "protein_pdb": receptor_pdb.read_text(), "receptor": request.receptor}
