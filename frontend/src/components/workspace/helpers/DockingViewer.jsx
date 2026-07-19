import { useEffect, useRef } from "react";

function firstPose(text) {
  return text.match(/MODEL\s+\d+[\s\S]*?ENDMDL/)?.[0] || text;
}

export default function DockingViewer({ proteinPdb, ligandPdb, proteinVisualization, ligandVisualization }) {
  const viewerRef = useRef(null);

  useEffect(() => {
    if (!viewerRef.current || !proteinPdb || !ligandPdb) return;
    let disposed = false;
    const render = async () => {
      const $3Dmol = await import("3dmol/build/3Dmol.js");
      if (disposed || !viewerRef.current) return;
      viewerRef.current.innerHTML = "";
      const viewer = $3Dmol.createViewer(viewerRef.current, { backgroundColor: "white" });
      viewer.addModel(proteinPdb, "pdb");
      viewer.addModel(firstPose(ligandPdb), "pdb");
      const proteinStyles = { Ribbon: { cartoon: { color: "spectrum" } }, Line: { line: {} }, Stick: { stick: {} }, Sphere: { sphere: { scale: 0.5, colorscheme: "spectrum" } } };
      viewer.setStyle({ model: 0 }, proteinStyles[proteinVisualization] || proteinStyles.Ribbon);
      viewer.setStyle({ model: 1 }, ligandVisualization === "Sphere" ? { sphere: { colorscheme: "greenCarbon", scale: 0.3 } } : { stick: { colorscheme: "greenCarbon", radius: 0.2 } });
      viewer.zoomTo();
      viewer.render();
    };
    render();
    return () => { disposed = true; };
  }, [proteinPdb, ligandPdb, proteinVisualization, ligandVisualization]);

  return <div className="relative w-full h-full"><div ref={viewerRef} className="w-full min-h-[400px]" /></div>;
}
