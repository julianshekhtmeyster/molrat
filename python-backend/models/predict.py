import torch
import numpy as np
from rdkit import Chem
from chemprop import data, models, featurizers
from lightning import pytorch as pl

import sys
import os

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

class BasePredictor:
    def __init__(self, checkpoint_path, is_regression=False, use_checkpoint=True):
        """
        Parameters:
        - checkpoint_path: path to the model checkpoint.
        - is_regression: if True, predictions will be post-processed with rounding; 
          otherwise, multiplied by 100 and cast to int.
        - use_checkpoint: if True, load using load_from_checkpoint; if False, use load_from_file.
          (Some models use different loading functions.)
        """
        self.is_regression = is_regression
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

        if use_checkpoint:
            self.model = models.MPNN.load_from_checkpoint(checkpoint_path, map_location=self.device)
        else:
            self.model = models.MPNN.load_from_file(checkpoint_path, map_location=self.device)
        
        self.model.to(self.device)
            
        self.featurizer = featurizers.SimpleMoleculeMolGraphFeaturizer()
        
        self.trainer = pl.Trainer(
            logger=None,
            enable_progress_bar=True,
            accelerator="gpu" if torch.cuda.is_available() else "cpu",
            devices=1
        )
    
    def _prepare_dataloader(self, smiles_list):
        test_data = [data.MoleculeDatapoint.from_smi(smi) for smi in smiles_list]
        test_dset = data.MoleculeDataset(test_data, featurizer=self.featurizer)
        test_loader = data.build_dataloader(test_dset, shuffle=False)
        return test_loader

    def predict(self, smiles_list):
        test_loader = self._prepare_dataloader(smiles_list)
        with torch.inference_mode():
            test_preds = self.trainer.predict(self.model, test_loader)
        
        test_preds = np.concatenate(test_preds, axis=0)
    
        if self.is_regression:
            test_preds = np.round(test_preds.astype(float), 2)
        else:
            test_preds = (test_preds * 100).astype(int)
        
        return test_preds.tolist()


class ClassificationPredictor(BasePredictor):
    def __init__(self, checkpoint_path, use_checkpoint=True):
        super().__init__(checkpoint_path, is_regression=False, use_checkpoint=use_checkpoint)

class RegressionPredictor(BasePredictor):
    def __init__(self, checkpoint_path, use_checkpoint=True):
        super().__init__(checkpoint_path, is_regression=True, use_checkpoint=use_checkpoint)

#-------------------------

hia_predictor = ClassificationPredictor('models/adme/final_models/absorption/chemprop_hia/model_0/checkpoints/last.ckpt')
caco_predictor = RegressionPredictor('models/adme/final_models/absorption/chemprop_caco/model_0/checkpoints/last.ckpt')
pampa_predictor = ClassificationPredictor('models/adme/final_models/absorption/chemprop_pampa/model_0/checkpoints/last.ckpt')
pgp_predictor = ClassificationPredictor('models/adme/final_models/absorption/chemprop_pgp/model_0/checkpoints/last.ckpt')
bio_predictor = ClassificationPredictor('models/adme/final_models/absorption/chemprop_bio/model_0/checkpoints/last.ckpt')
lipo_predictor = RegressionPredictor('models/adme/final_models/absorption/chemprop_lipo/model_0/checkpoints/last.ckpt')
solu_predictor = RegressionPredictor('models/adme/final_models/absorption/chemprop_solu/model_0/checkpoints/last.ckpt')
free_predictor = RegressionPredictor('models/adme/final_models/absorption/chemprop_free/model_0/checkpoints/last.ckpt')

bbb_predictor = ClassificationPredictor('models/adme/final_models/distribution/chemprop_bbb/model_0/checkpoints/last.ckpt')

cyp2c19_predictor = ClassificationPredictor('models/adme/final_models/metabolism/chemprop_2c19/model_0/checkpoints/last.ckpt')
cyp2d6_predictor = ClassificationPredictor('models/adme/final_models/metabolism/chemprop_2d6/model_0/checkpoints/last.ckpt')
cyp3a4_predictor = ClassificationPredictor('models/adme/final_models/metabolism/chemprop_3a4/model_0/checkpoints/last.ckpt')
cyp1a2_predictor = ClassificationPredictor('models/adme/final_models/metabolism/chemprop_1a2/model_0/checkpoints/last.ckpt')
cyp2c9_predictor = ClassificationPredictor('models/adme/final_models/metabolism/chemprop_2c9/model_0/checkpoints/last.ckpt')

herg_predictor = ClassificationPredictor('models/toxicity/final_models/chemprop_herg/model_0/checkpoints/last.ckpt')
ames_predictor = ClassificationPredictor('models/toxicity/final_models/chemprop_ames/model_0/checkpoints/last.ckpt')
dili_predictor = ClassificationPredictor('models/toxicity/final_models/chemprop_dili/model_0/checkpoints/last.ckpt')
skin_predictor = ClassificationPredictor('models/toxicity/final_models/chemprop_skin/model_0/checkpoints/last.ckpt')
ld50_predictor = RegressionPredictor('models/toxicity/final_models/chemprop_ld50/model_0/checkpoints/last.ckpt')
nr_ar_lbd_predictor = ClassificationPredictor('models/toxicity/final_models/chemprop_nr_ar_lbd/model_0/checkpoints/last.ckpt')
nr_ahr_predictor = ClassificationPredictor('models/toxicity/final_models/chemprop_nr_ahr/model_0/checkpoints/last.ckpt')

#-------------------------

def HIAPredictions(smiles_list):
    hia_results = hia_predictor.predict(smiles_list)
    return hia_results

def CACOPredictions(smiles_list):
    caco_results = caco_predictor.predict(smiles_list)
    return caco_results

def PAMPAPredictions(smiles_list):
    pampa_results = pampa_predictor.predict(smiles_list)
    return pampa_results

def PGPPredictions(smiles_list):
    pgp_results = pgp_predictor.predict(smiles_list)
    return pgp_results

def BioPredictions(smiles_list):
    bio_results = bio_predictor.predict(smiles_list)
    return bio_results

def LipoPredictions(smiles_list):
    lipo_results = lipo_predictor.predict(smiles_list)
    return lipo_results

def SoluPredictions(smiles_list):
    solu_results = solu_predictor.predict(smiles_list)
    return solu_results

def FreePredictions(smiles_list):
    free_results = free_predictor.predict(smiles_list)
    return free_results

#---

def BBBPredictions(smiles_list):
    bbb_results = bbb_predictor.predict(smiles_list)
    return bbb_results

#---

def CYP2C19Predictions(smiles_list):
    cyp2c19_results = cyp2c19_predictor.predict(smiles_list)
    return cyp2c19_results

def CYP2D6Predictions(smiles_list):
    cyp2d6_results = cyp2d6_predictor.predict(smiles_list)
    return cyp2d6_results

def CYP3A4Predictions(smiles_list):
    cyp3a4_results = cyp3a4_predictor.predict(smiles_list)
    return cyp3a4_results

def CYP1A2Predictions(smiles_list):
    cyp1a2_results = cyp1a2_predictor.predict(smiles_list)
    return cyp1a2_results

def CYP2C9Predictions(smiles_list):
    cyp2c9_results = cyp2c9_predictor.predict(smiles_list)
    return cyp2c9_results

#---

def HERGPredictions(smiles_list):
    herg_results = herg_predictor.predict(smiles_list)
    return herg_results

def AMESPredictions(smiles_list):
    ames_results = ames_predictor.predict(smiles_list)
    return ames_results

def DILIPredictions(smiles_list):
    dili_results = dili_predictor.predict(smiles_list)
    return dili_results

def SkinPredictions(smiles_list):
    skin_results = skin_predictor.predict(smiles_list)
    return skin_results

def Ld50Predictions(smiles_list):
    ld50_results = ld50_predictor.predict(smiles_list)
    return ld50_results

def NRARLBDPredictions(smiles_list):
    nr_ar_lbd_results = nr_ar_lbd_predictor.predict(smiles_list)
    return nr_ar_lbd_results

def NRAHRPredictions(smiles_list):
    nr_ahr_results = nr_ahr_predictor.predict(smiles_list)
    return nr_ahr_results
