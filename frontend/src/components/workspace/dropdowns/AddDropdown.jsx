import React, { useEffect, useRef, useState } from "react";
import { structureNode, ADMEPredictionNode, ToxPredictionNode, LocalGeneratorNode, LocalDockingNode } from "../data/PredefinedNodes";
import { HugeiconsIcon } from "@hugeicons/react";
import { MoleculesIcon } from "@hugeicons/core-free-icons";

function MenuItem({ children, onClick }) {
  return <button onClick={onClick} className="w-full cursor-pointer rounded px-4 py-1 text-left hover:bg-gray-100">{children}</button>;
}

export default function AddDropdown({ addNewTool }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const add = (node) => {
    addNewTool(node);
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="cursor-pointer text-gray-800 transition-all duration-300 hover:text-black">Add</button>
      {open && (
        <div className="absolute left-0 top-full z-10 w-56 space-y-1 py-2 bg-white shadow-lg border border-gray-200 rounded">
          <MenuItem onClick={() => add(structureNode)}>
            <span className="flex items-center text-gray-700"><HugeiconsIcon size={18} icon={MoleculesIcon} /><span className="ml-3">New Structure</span></span>
          </MenuItem>
          <div className="mx-3 my-2 h-px bg-gray-100" />
          <MenuItem onClick={() => add(ADMEPredictionNode)}>ADME Predictions</MenuItem>
          <MenuItem onClick={() => add(ToxPredictionNode)}>Toxicity Predictions</MenuItem>
          <MenuItem onClick={() => add(LocalDockingNode)}>Docking</MenuItem>
          <MenuItem onClick={() => add(LocalGeneratorNode)}>Local Molecule Generator</MenuItem>
        </div>
      )}
    </div>
  );
}
