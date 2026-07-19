import sys
import random
from pathlib import Path
from typing import List
from tqdm import tqdm

import torch
import rdkit
from hgraph import HierVAE, PairVocab, common_atom_vocab

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

if DEVICE.type == "cpu":
    torch.Tensor.cuda = lambda tensor, *args, **kwargs: tensor
    torch.nn.Module.cuda = lambda module, *args, **kwargs: module

# Suppress RDKit logs
lg = rdkit.RDLogger.logger()
lg.setLevel(rdkit.RDLogger.CRITICAL)

# Paths inside container (or wherever this code lives)
ROOT = Path(__file__).resolve().parent
VOCAB_PATH = ROOT / "data" / "chembl" / "vocab.txt"
MODEL_PATH = ROOT / "ckpt" / "chembl-pretrained" / "model.ckpt"

# --- LOAD VOCAB ---
try:
    with open(VOCAB_PATH, "r") as f:
        vocab_list = [line.strip().split() for line in f]
    pair_vocab = PairVocab(vocab_list)
except Exception as e:
    print(f"[ERROR] Failed to load vocab: {e}", file=sys.stderr)
    sys.exit(1)

# --- PREPARE MODEL ARGS ---
class Args: pass
args = Args()
args.vocab = pair_vocab
args.atom_vocab = common_atom_vocab
args.rnn_type = "LSTM"
args.hidden_size = 250
args.embed_size = 250
args.latent_size = 32
args.depthT = 15
args.depthG = 15
args.diterT = 1
args.diterG = 3
args.dropout = 0.0
args.batch_size = 50
args.seed = 7

# --- LOAD MODEL ONCE ---
try:
    model = HierVAE(args).to(DEVICE)
    checkpoint = torch.load(MODEL_PATH, map_location=DEVICE, weights_only=False)
    model.load_state_dict(checkpoint[0])
    model.eval()
except Exception as e:
    print(f"[ERROR] Failed to load model: {e}", file=sys.stderr)
    sys.exit(1)

# Fix seeds
torch.manual_seed(args.seed)
random.seed(args.seed)


def generate_structures(nsample: int) -> List[str]:
    """
    Generate `nsample` molecular SMILES strings using the HierVAE model.

    Args:
        nsample (int): Number of molecules to generate (must be 1 <= nsample <= 1000).

    Returns:
        List[str]: A list of generated SMILES strings.
    """
    # Validation
    if not (1 <= nsample <= 1000):
        raise ValueError("nsample must be between 1 and 1000")

    batch_size = min(args.batch_size, nsample)
    smiles_out: List[str] = []

    with torch.no_grad():
        num_batches = (nsample + batch_size - 1) // batch_size
        for _ in tqdm(range(num_batches), file=sys.stderr):
            batch = model.sample(batch_size, greedy=True)
            smiles_out.extend(batch)

    # Return exactly nsample items
    return smiles_out[:nsample]
