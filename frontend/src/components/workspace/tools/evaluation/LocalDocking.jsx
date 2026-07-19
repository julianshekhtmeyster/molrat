import { useState } from "react";
import toast from "react-hot-toast";
import { HugeiconsIcon } from "@hugeicons/react";
import { Atom01Icon } from "@hugeicons/core-free-icons";
import DockingViewer from "../../helpers/DockingViewer";

export default function LocalDocking({ projectId, structureList }) {
  const [selectedStructure, setSelectedStructure] = useState("");
  const [selectedProtein, setSelectedProtein] = useState("bace1_2zht");
  const [poseValue, setPoseValue] = useState(5);
  const [exhaustivenessValue, setExhaustivenessValue] = useState(8);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [proteinVisualization, setProteinVisualization] = useState("Ribbon");
  const [ligandVisualization, setLigandVisualization] = useState("Stick");

  const dock = async () => {
    if (!selectedStructure) return toast.error("Choose a structure.");
    setLoading(true);
    try {
      const savedResponse = await fetch(`/api/fetch-smiles?projectId=${projectId}&tabId=${selectedStructure}`);
      const saved = await savedResponse.json();
      if (!savedResponse.ok || !saved.smiles) throw new Error("No SMILES saved to this file.");
      const response = await fetch("http://127.0.0.1:8000/api/dock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ smiles: saved.smiles, receptor: selectedProtein, poses: Number(poseValue), exhaustiveness: Number(exhaustivenessValue) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Docking failed.");
      setResult(data);
    } catch (error) {
      toast.error(error.message || "Docking failed.");
    } finally {
      setLoading(false);
    }
  };

  const download = (text, name) => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const link = document.createElement("a"); link.href = url; link.download = name; link.click(); URL.revokeObjectURL(url);
  };

  return <div className="w-full h-full flex flex-col overflow-hidden"><div className="w-full flex-1 overflow-y-auto py-10"><div className="w-[95%] max-w-[1200px] flex flex-col mx-auto"><div className="w-full flex flex-col px-8">
    <h1 className="text-[26px] font-semibold w-full text-center mt-2">Ligand-Protein Docking</h1><div className="w-full h-[1px] bg-gray-200 mt-2 mb-4" />
    <div className="flex flex-row w-full gap-4 items-start">
      <div className="flex flex-col gap-4 w-[280px] shrink-0"><div className="flex flex-col p-4 border border-gray-200 shadow-lg rounded">
        <h2 className="text-gray-700 font-semibold text-lg">Ligand</h2><select value={selectedStructure} onChange={(event) => setSelectedStructure(event.target.value)} className="px-3 mx-auto border border-gray-200 py-1 rounded text-gray-700 mt-2 min-w-full text-sm"><option value="">Select a structure</option>{structureList.map((structure) => <option key={structure.id} value={structure.id}>{structure.name}</option>)}</select>
        <h2 className="text-gray-700 font-semibold text-lg mt-4">Protein</h2><select value={selectedProtein} onChange={(event) => setSelectedProtein(event.target.value)} className="px-3 mx-auto border border-gray-200 py-1 rounded text-gray-700 mt-2 min-w-full text-sm"><option value="bace1_2zht">BACE1 (2ZHT)</option><option value="human_fabp6_5l8i">Human FABP6 (5L8I)</option></select>
        <h2 className="text-gray-700 font-semibold text-lg mt-4">Poses</h2><input type="number" value={poseValue} onChange={(event) => setPoseValue(event.target.value)} min="1" max="20" className="px-3 mx-auto border border-gray-200 py-1 rounded text-gray-700 mt-2 min-w-full text-sm" />
        <h2 className="text-gray-700 font-semibold text-lg mt-4">Exhaustiveness</h2><input type="number" value={exhaustivenessValue} onChange={(event) => setExhaustivenessValue(event.target.value)} min="1" max="32" className="px-3 mx-auto border border-gray-200 py-1 rounded text-gray-700 mt-2 min-w-full text-sm" />
        <h2 className="text-gray-700 font-semibold text-lg mt-4">Grid</h2><div className="flex flex-row w-full py-1"><input type="checkbox" checked readOnly /><p className="ml-3 text-gray-700">Automatic</p></div>
        <button onClick={dock} disabled={loading} className={`w-full bg-black text-lg rounded text-white font-semibold mt-4 py-1 px-3 hover:opacity-80 transition-all duration-200 ${loading ? "opacity-70" : "cursor-pointer"}`}>{loading ? "Docking..." : "Dock"}</button>
      </div>{result && <div className="w-full flex flex-col p-4 border border-gray-200 shadow-lg rounded gap-2"><h2 className="text-gray-700 font-semibold text-lg">Download</h2><button onClick={() => download(result.poses, "docked_ligand.pdbqt")} className="text-left text-blue-500 underline">docked_ligand.pdbqt</button><button onClick={() => download(result.protein_pdb, "protein.pdb")} className="text-left text-blue-500 underline">protein.pdb</button></div>}</div>
      {result ? <div className="flex flex-col w-full gap-2"><div className="w-full py-1 rounded flex flex-col px-3 border border-gray-200"><h1 className="text-gray-700"><span className="font-semibold">Best Score:</span> {result.score?.toFixed(2)} kcal/mol</h1></div><div className="w-full flex border border-gray-200 rounded flex-col"><div className="w-full border-b border-b-gray-100 flex flex-row py-1 items-center px-3 gap-3"><div className="flex flex-col gap-1"><h1 className="font-semibold text-gray-700">Protein</h1><select value={proteinVisualization} onChange={(event) => setProteinVisualization(event.target.value)} className="rounded text-gray-700 text-sm min-w-[150px] py-1 border border-gray-200"><option>Ribbon</option><option>Line</option><option>Stick</option><option>Sphere</option></select></div><div className="flex flex-col gap-1"><h1 className="font-semibold text-gray-700">Ligand</h1><select value={ligandVisualization} onChange={(event) => setLigandVisualization(event.target.value)} className="rounded text-gray-700 text-sm min-w-[150px] py-1 border border-gray-200"><option>Stick</option><option>Sphere</option></select></div></div><DockingViewer proteinPdb={result.protein_pdb} ligandPdb={result.poses} proteinVisualization={proteinVisualization} ligandVisualization={ligandVisualization} /></div></div> : <div className="flex flex-grow w-full min-h-[500px] border border-gray-200 items-center justify-center"><div className="flex flex-col items-center"><HugeiconsIcon size={48} color="gray" icon={Atom01Icon} className={loading ? "iconSpin" : ""} /><p className="text-gray-500 mt-4">{loading ? "Docking..." : "Dock something to get started"}</p></div></div>}
    </div>
  </div></div></div></div>;
}
