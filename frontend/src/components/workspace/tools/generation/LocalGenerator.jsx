import { useState } from "react";
import toast from "react-hot-toast";

export default function LocalGenerator() {
  const [count, setCount] = useState(10);
  const [smiles, setSmiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/generate-structures?count=${count}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Generation failed.");
      setSmiles(data.smiles);
    } catch (error) {
      toast.error(error.message || "The local model service is unavailable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="w-full flex-1 overflow-y-auto py-10">
        <div className="w-[95%] max-w-[1200px] flex flex-col mx-auto">
          <div className="w-full flex flex-col px-8">
            <h1 className="text-[26px] font-semibold w-full text-center mt-2">Variational Autoencoder</h1>
            <div className="w-full h-[1px] bg-gray-200 mt-2 mb-2"></div>
            <div className="w-full flex flex-row py-1 px-4 gap-2">
              <select className="px-3 border border-gray-200 py-1 rounded text-gray-700 min-w-[200px] text-sm" defaultValue="hgraph"><option value="hgraph">HGraph VAE</option></select>
              <select className="px-3 border border-gray-200 py-1 rounded text-gray-700 min-w-[200px] text-sm" defaultValue="chembl"><option value="chembl">ChEMBL</option></select>
              <input type="number" min="1" max="100" value={count} onChange={(event) => setCount(Math.max(1, Math.min(100, Number(event.target.value) || 1)))} placeholder="Number of SMILES..." className="px-3 py-1 max-w-[200px] border border-gray-200 rounded text-sm" />
              <button onClick={generate} disabled={loading} className="px-4 py-1 rounded bg-black text-white text-sm font-semibold disabled:opacity-50">{loading ? "Generating..." : "Generate"}</button>
            </div>
            {smiles.length > 0 && <div className="w-full px-4 mt-4"><div className="border border-gray-200 rounded overflow-hidden"><div className="bg-gray-100 border-b border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700">Generated SMILES</div><ol className="max-h-80 overflow-auto divide-y divide-gray-100">{smiles.map((item, index) => <li key={`${item}-${index}`} className="flex gap-3 px-4 py-2 font-mono text-sm text-gray-700"><span className="text-gray-400">{index + 1}</span>{item}</li>)}</ol></div></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
