import express from 'express';
import multer from 'multer';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const dataDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../local-data');
const projectsFile = path.join(dataDirectory, 'projects.json');

async function readProjects() {
  try {
    return JSON.parse(await readFile(projectsFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeProjects(projects) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf8');
}

async function findProject(id) {
  return (await readProjects()).find((project) => project.id === id);
}

async function updateProject(id, update) {
  const projects = await readProjects();
  const index = projects.findIndex((project) => project.id === id);
  if (index === -1) return null;
  projects[index] = { ...projects[index], ...update, last_opened: new Date().toISOString() };
  await writeProjects(projects);
  return projects[index];
}

function initialProject(name) {
  return {
    id: randomUUID(),
    name: name.trim(),
    created_at: new Date().toISOString(),
    last_opened: new Date().toISOString(),
    tree: {
      id: 'root', name: name.trim(), type: 'folder', children: [
        { id: 'intro', name: 'Get Started', type: 'file', fileType: 'text' },
        { id: 'readme', name: 'README', type: 'file', fileType: 'text' },
      ],
    },
    tablist: [{ id: 'intro', label: 'Get Started' }],
    structures: [], batches: {}, visuals: [],
  };
}

function validString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

// Lightweight, dependency-free local descriptors. These keep the basic
// structure workflow usable without a database, cloud service, or Python API.
function localDescriptors(smiles) {
  const atoms = smiles.match(/Cl|Br|[A-Z][a-z]?/g) || [];
  const weights = { H: 1.008, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, P: 30.974, S: 32.06, Cl: 35.45, Br: 79.904, I: 126.904 };
  const count = (symbol) => atoms.filter((atom) => atom === symbol).length;
  const carbon = count('C');
  const nitrogen = count('N');
  const oxygen = count('O');
  const sulfur = count('S');
  const halogens = count('F') + count('Cl') + count('Br') + count('I');
  const molecularWeight = atoms.reduce((total, atom) => total + (weights[atom] || 0), 0);
  const rings = (smiles.match(/\d/g) || []).length / 2;
  const aromaticAtoms = (smiles.match(/[cnops]/g) || []).length;
  const rotatable = Math.max(0, (smiles.match(/-/g) || []).length + Math.max(0, carbon - rings - 2));
  const logP = Math.max(-2, Math.min(8, (carbon * 0.54) + (halogens * 0.23) - (oxygen + nitrogen) * 1.2));

  return {
    MolWt: molecularWeight,
    ExactMolWt: molecularWeight,
    HeavyAtomCount: atoms.length,
    NumHAcceptors: oxygen + nitrogen + sulfur,
    NumHDonors: (smiles.match(/[NO]\[?H|[nH]/g) || []).length,
    NumRotatableBonds: rotatable,
    NumValenceElectrons: (carbon * 4) + (nitrogen * 5) + (oxygen * 6) + (sulfur * 6) + halogens * 7,
    NumRadicalElectrons: 0,
    MolLogP: logP,
    TPSA: (oxygen * 17) + (nitrogen * 12) + (sulfur * 25),
    qed: Math.max(0, Math.min(1, 0.85 - Math.abs(logP - 2) * 0.1 - Math.max(0, atoms.length - 30) * 0.015)),
    MaxPartialCharge: 0,
    MinPartialCharge: 0,
    NumHeteroatoms: nitrogen + oxygen + sulfur + halogens,
    RingCount: rings,
    FractionCSP3: carbon ? Math.max(0, Math.min(1, (carbon - aromaticAtoms) / carbon)) : 0,
    NumAromaticRings: Math.floor(aromaticAtoms / 6),
  };
}

function isPlausibleSmiles(smiles) {
  if (!validString(smiles) || !/^[A-Za-z0-9@+\-#=()[\]\\/.]+$/.test(smiles)) return false;
  const pairs = [['(', ')'], ['[', ']']];
  return pairs.every(([open, close]) => [...smiles].reduce((depth, character) => {
    if (character === open) return depth + 1;
    if (character === close) return depth - 1;
    return depth;
  }, 0) === 0);
}

router.post('/new-project', async (req, res, next) => {
  try {
    if (!validString(req.body.name)) return res.status(400).json({ error: 'A project name is required.' });
    const projects = await readProjects();
    const project = initialProject(req.body.name);
    projects.push(project);
    await writeProjects(projects);
    res.status(201).json(project);
  } catch (error) { next(error); }
});

router.post('/validate-smiles', (req, res) => {
  const smiles = req.body?.smiles;
  if (!isPlausibleSmiles(smiles)) return res.status(400).json({ error: 'Enter a valid SMILES string.' });
  res.json({ valid: true });
});

router.get('/structure-properties', (req, res) => {
  const smiles = req.query.smiles;
  if (!isPlausibleSmiles(smiles)) return res.status(400).json({ error: 'Enter a valid SMILES string.' });
  res.json(localDescriptors(smiles));
});

router.get('/projects', async (_req, res, next) => {
  try {
    const projects = await readProjects();
    res.json(projects.sort((a, b) => new Date(b.last_opened) - new Date(a.last_opened)));
  } catch (error) { next(error); }
});

router.get('/projects/:id', async (req, res, next) => {
  try {
    const project = await updateProject(req.params.id, {});
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    res.json(project);
  } catch (error) { next(error); }
});

router.put('/projects/:id', async (req, res, next) => {
  try {
    const { tree, tablist } = req.body;
    if (!tree || !Array.isArray(tablist)) return res.status(400).json({ error: 'Invalid project data.' });
    const project = await updateProject(req.params.id, { tree, tablist });
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    res.json(project);
  } catch (error) { next(error); }
});

router.delete('/delete-project/:id', async (req, res, next) => {
  try {
    const projects = await readProjects();
    const index = projects.findIndex((project) => project.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Project not found.' });
    const [project] = projects.splice(index, 1);
    await writeProjects(projects);
    res.json({ message: 'Project deleted successfully.', project });
  } catch (error) { next(error); }
});

async function updateStructure(projectId, tabId, smiles, mutator) {
  const project = await findProject(projectId);
  if (!project) return null;
  const structures = Array.isArray(project.structures) ? project.structures : [];
  let structure = structures.find((item) => item.tab_id === tabId);
  if (!structure) {
    structure = { tab_id: tabId, smiles };
    structures.push(structure);
  }
  structure.smiles = smiles;
  mutator(structure);
  return updateProject(projectId, { structures });
}

router.post('/save-structure', async (req, res, next) => {
  try {
    const { projectId, tabId, smiles, physicoProperties } = req.body;
    if (!validString(projectId) || !validString(tabId) || !validString(smiles) || !physicoProperties || Array.isArray(physicoProperties)) {
      return res.status(400).json({ error: 'Invalid structure data.' });
    }
    const project = await updateStructure(projectId, tabId, smiles, (structure) => { structure.physicoProperties = physicoProperties; });
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    res.json({ message: 'Structure saved successfully.', project });
  } catch (error) { next(error); }
});

router.post('/save-predictions', async (req, res, next) => {
  try {
    const { projectId, tabId, smiles, predictions } = req.body;
    if (!validString(projectId) || !validString(tabId) || !validString(smiles) || !predictions || Array.isArray(predictions)) {
      return res.status(400).json({ error: 'Invalid prediction data.' });
    }
    const project = await updateStructure(projectId, tabId, smiles, (structure) => {
      structure.predictions = { ...(structure.predictions || {}), ...predictions };
    });
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    res.json({ message: 'Predictions saved successfully.', project });
  } catch (error) { next(error); }
});

router.post('/save-batch', async (req, res, next) => {
  try {
    const { projectId, tabId, smilesList } = req.body;
    if (!validString(projectId) || !validString(tabId) || !Array.isArray(smilesList) || smilesList.some((smiles) => !validString(smiles))) {
      return res.status(400).json({ error: 'Invalid batch data.' });
    }
    const project = await findProject(projectId);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    const batches = { ...(project.batches || {}), [tabId]: smilesList };
    await updateProject(projectId, { batches });
    res.json({ message: 'Batch saved successfully.', batches });
  } catch (error) { next(error); }
});

router.post('/save-visual', upload.single('pdbFile'), async (req, res, next) => {
  try {
    const { projectId, tabId, fileName } = req.body;
    if (!validString(projectId) || !validString(tabId) || !validString(fileName) || !req.file) {
      return res.status(400).json({ error: 'A project, tab, file name, and PDB file are required.' });
    }
    const project = await findProject(projectId);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    const visuals = Array.isArray(project.visuals) ? project.visuals : [];
    const visual = visuals.find((item) => item.tab_id === tabId);
    const value = { tab_id: tabId, file_name: fileName, pdb_text: req.file.buffer.toString('utf8') };
    if (visual) Object.assign(visual, value); else visuals.push(value);
    const updated = await updateProject(projectId, { visuals });
    res.json({ message: 'Visual saved successfully.', project: updated });
  } catch (error) { next(error); }
});

router.get('/fetch-smiles', async (req, res, next) => {
  try {
    const project = await findProject(req.query.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    const structure = (project.structures || []).find((item) => item.tab_id === req.query.tabId);
    res.json({ smiles: structure?.smiles ?? null });
  } catch (error) { next(error); }
});

router.get('/fetch-visual', async (req, res, next) => {
  try {
    const project = await findProject(req.query.projectId);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    const visual = (project.visuals || []).find((item) => item.tab_id === req.query.tabId);
    res.json({ pdbText: visual?.pdb_text ?? null, fileName: visual?.file_name ?? null });
  } catch (error) { next(error); }
});

router.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Local project storage failed.', details: error.message });
});

export default router;
