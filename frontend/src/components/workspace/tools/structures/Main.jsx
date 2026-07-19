import { useState, useRef, useEffect } from "react";
import SmilesDrawer from 'smiles-drawer';
import toast from "react-hot-toast";

export default function Main({ tabId, projectId, nodeLabel }) {
    const [value, setValue] = useState("");
    const [savedValue, setSavedValue] = useState("");

    const [savedValuePdb, setSavedValuePdb] = useState("");

    const [physicoProperties, setPhysicoProperties] = useState({});
    const [predictions, setPredictions] = useState({});

    const [generalPropertiesDropdown, setGeneralPropertiesDropdown] = useState(false);
    const [structuralPropertiesDropdown, setStructuralPropertiesDropdown] = useState(false);
    const [admePropertiesDropdown, setAdmePropertiesDropdown] = useState(false);
    const [toxPropertiesDropdown, setToxPropertiesDropdown] = useState(false);

    // Create a ref for the textarea
    const smileInputRef = useRef();
    const svgRef = useRef(null);

    const viewerRef = useRef(null);

    const handleInputChange = (e) => {
        const textarea = e.target;
        textarea.style.height = "auto";
        textarea.style.height = `${textarea.scrollHeight}px`;

        if (textarea.scrollHeight > 160) {
            textarea.style.height = "160px";
        }
    };

    const getPbdFromSmiles = () => {
        // PDB generation used to require a separate Python service. The local
        // app now saves the 2D structure without starting another server.
        setSavedValuePdb("");
    };

    
    useEffect(() => {
        let $3Dmol;
    
        const loadViewer = async () => {
            // Dynamically import 3Dmol only on client side
            $3Dmol = await import('3dmol/build/3Dmol.js');
    
            if (savedValuePdb && viewerRef.current) {
                const v = $3Dmol.createViewer(viewerRef.current, {
                    backgroundColor: "white"
                });
    
                v.addModel(savedValuePdb, "pdb");
                v.setStyle({}, { stick: {}, sphere: { radius: 0.3 } });
                v.zoomTo();
                v.render();
            }
        };
    
        loadViewer();
    }, [savedValuePdb]);

    useEffect(() => {
        async function loadProject() {
            try {
                setPredictions({})

                const response = await fetch(`/api/projects/${projectId}`, {
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });

                if (response.status === 401 || response.status === 403) {
                    console.error('Could not load the saved structure.');
                    return;
                }

                if (response.ok) {
                    const project = await response.json();

                    // Set treeData and tabList as before, if applicable.
                    // Check if there is a structure for the provided tabId.
                    if (Array.isArray(project.structures)) {
                        // Find the structure for the given tabId
                        const currentStructure = project.structures.find(struct => struct.tab_id === tabId);

                        if (currentStructure && currentStructure.smiles) {
                            // Set the textarea value to the saved SMILES if found
                            setValue(currentStructure.smiles);
                            setSavedValue(currentStructure.smiles);

                            setPhysicoProperties(currentStructure.physicoProperties)

                            if (currentStructure.predictions) {
                                setPredictions(currentStructure.predictions)
                            }

                            getPbdFromSmiles(currentStructure.smiles)

                            if (smileInputRef.current) {
                                smileInputRef.current.value = currentStructure.smiles;
                            }
                        } else {
                            // Handle the case where no structure exists for the tabId
                            setValue('');  // Set to empty if no SMILES are found for this tabId
                            setSavedValue('');  // Ensure saved value is empty
                            if (smileInputRef.current) {
                                smileInputRef.current.value = '';  // Empty the input field if necessary
                            }
                        }
                    } else {
                        // If structures is not an array, initialize it as empty
                        project.structures = [];
                        setValue('');  // Set to empty in case no structures exist
                        setSavedValue('');  // Ensure saved value is empty
                        if (smileInputRef.current) {
                            smileInputRef.current.value = '';  // Empty the input field if necessary
                        }
                    }

                } else {
                    console.error("Project does not exist.");
                }
            } catch (err) {
                console.error('Error fetching project:', err);
            }
        }
        loadProject();
    }, [projectId, tabId]);

    const saveStructure = async (physicoProps) => {
        try {
            const response = await fetch("/api/save-structure", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ tabId, smiles: value, projectId, physicoProperties: physicoProps })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to save structure');
            } else {
                toast.success("Structure saved!");
                setPredictions({})
                
                setSavedValue(value);
                getPbdFromSmiles(value)
                setGeneralPropertiesDropdown(false)
                setStructuralPropertiesDropdown(false)
            }
        } catch (error) {
            toast.error("Error saving structure");
        }
    };

    const fetchPhysicoProperties = async () => {
        const url = `/api/structure-properties?smiles=${encodeURIComponent(value)}`;

        const response = await fetch(url, {
            method: "GET",
            headers: {
            }
        });

        const result = await response.json();

        if (response.ok) {
            setPhysicoProperties(result)
            saveStructure(result)
        } else {
            toast.error("No physicochemical properties could be generated. :(");
        }
    };

    const saveCheck = async (e) => {
        e.preventDefault();
        if (value === savedValue) {
            return;
        } else {
            const response = await fetch("/api/validate-smiles", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ smiles: value })
            });

            const result = await response.json();

            if (response.ok) {
                fetchPhysicoProperties();
            } else {
                toast.error("Something went wrong...");
                return
            }
        }
    };

    useEffect(() => {
        if (!svgRef.current || !savedValue.trim()) return;

        // empty any previous drawing
        svgRef.current.innerHTML = '';

        SmilesDrawer.parse(
            savedValue,
            (tree) => {
                // instantiate the SVG drawer
                const svgDrawer = new SmilesDrawer.SvgDrawer({
                    width: 300,
                    height: 300
                });

                // draw into our <svg> element
                svgDrawer.draw(tree, svgRef.current, 'light');
            },
            (err) => {
                console.error('SMILES parse error:', err);
            }
        );
    }, [savedValue]);

    return (
        <div className={`w-full h-full flex flex-col items-center transition-all duration-200 ${savedValue ? '' : 'justify-center'} `}>
            <h1 className={`w-full text-center text-[36px] font-semibold text-gray-800 mb-4 ${savedValue ? 'hidden' : ''}`}>Save a structure</h1>
            {savedValue && (
                <div className="w-full overflow-y-auto">
                    <div className='mt-2 flex-grow flex flex-col justify-start w-[95%] max-w-[800px] py-6 mx-auto'>
                        <h1 className="w-full text-left text-3xl font-semibold text-gray-700">{nodeLabel}</h1>
                        <div className="w-full h-[1px] bg-gray-200 mt-2"></div>
                        <h1 className="text-xl mt-4 font-semibold text-gray-700">Structure</h1>
                        <div className="flex mt-2 flex-row w-full h-[250px] justify-center border border-gray-200 rounded overflow-hidden">
                            <svg ref={svgRef} className="h-full w-[300px] bg-white px-8 border-r border-r-gray-200" />
                            <div className="flex-grow h-full">
                                <div
                                    ref={viewerRef}
                                    className="w-full h-full"
                                    style={{ position: 'relative' }}
                                ></div>
                            </div>
                        </div>
                        <h1 className="text-xl mt-8 font-semibold text-gray-700">Physicochemical Properties</h1>
                        <div className="w-full border border-gray-200 rounded-md flex flex-col px-8 py-4 mt-4">
                            <div className="flex flex-row w-full relative items-center">
                                <h2 className="text-lg font-semibold text-gray-600">General Properties</h2>
                                <button
                                    className="absolute right-0"
                                    onClick={() => setGeneralPropertiesDropdown(!generalPropertiesDropdown)}
                                >
                                    <i className={`fa-solid fa-angle-up text-xl text-gray-500 transition-all duration-200 cursor-pointer hover:text-gray-400 ${generalPropertiesDropdown ? '' : 'rotate-180'
                                        }`}></i>
                                </button>
                            </div>

                            {/* Animated Content */}
                            <div className={`transition-max-height duration-300 ease-in-out overflow-hidden ${generalPropertiesDropdown ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
                                }`}>
                                <ul className="list-disc list-inside text-gray-700 ml-4 flex flex-col gap-2 text-wrap">
                                    <li className="mt-2">Molecular Weight: {physicoProperties.MolWt.toFixed(2)} g/mol</li>
                                    <li>Exact Molecular Weight: {physicoProperties.ExactMolWt.toFixed(2)} g/mol</li>
                                    <li>Heavy Atoms: {physicoProperties.HeavyAtomCount}</li>
                                    <li>Hydrogen Bond Acceptors: {physicoProperties.NumHAcceptors}</li>
                                    <li>Hydrogen Bond Donors: {physicoProperties.NumHDonors}</li>
                                    <li>Rotatable Bonds: {physicoProperties.NumRotatableBonds}</li>
                                    <li>Valence Electrons: {physicoProperties.NumValenceElectrons}</li>
                                    <li>Radical Electrons: {physicoProperties.NumRadicalElectrons}</li>
                                    <li>LogP: {physicoProperties.MolLogP.toFixed(2)}</li>
                                    <li>TPSA: {physicoProperties.TPSA.toFixed(2)} Å²</li>
                                    <li>QED: {physicoProperties.qed.toFixed(2)}</li>
                                    <li>Max Partial Charge: {physicoProperties.MaxPartialCharge.toFixed(4)} e</li>
                                    <li>Min Partial Charge: {physicoProperties.MinPartialCharge.toFixed(4)} e</li>
                                </ul>
                            </div>
                        </div>
                        <div className="w-full border border-gray-200 rounded-md flex flex-col px-8 py-4 mt-2">
                            <div className="flex flex-row w-full relative items-center">
                                <h2 className="text-lg font-semibold text-gray-600">Structural Properties</h2>
                                <button
                                    className="absolute right-0"
                                    onClick={() => setStructuralPropertiesDropdown(!structuralPropertiesDropdown)}
                                >
                                    <i className={`fa-solid fa-angle-up text-xl text-gray-500 transition-all duration-200 cursor-pointer hover:text-gray-400 ${structuralPropertiesDropdown ? '' : 'rotate-180'
                                        }`}></i>
                                </button>
                            </div>

                            {/* Animated Content */}
                            <div className={`transition-max-height duration-300 ease-in-out overflow-hidden ${structuralPropertiesDropdown ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
                                }`}>
                                <ul className="list-disc list-inside text-gray-700 ml-4 flex flex-col gap-2 text-wrap">
                                    <li className="mt-2">Hetero Atoms: {physicoProperties.NumHeteroatoms}</li>
                                    <li>Ring Count: {physicoProperties.RingCount}</li>
                                    <li>Fraction Csp³: {physicoProperties.FractionCSP3.toFixed(2)}</li>
                                    <li>Aromatic Rings: {physicoProperties.NumAromaticRings}</li>
                                </ul>
                            </div>
                        </div>
                        <h1 className="text-xl mt-8 font-semibold text-gray-700">Predicted Properties</h1>
                        <div className="w-full border border-gray-200 rounded-md flex flex-col px-8 py-4 mt-4">
                            <div className="flex flex-row w-full relative items-center">
                                <h2 className="text-lg font-semibold text-gray-600">ADME Properties</h2>
                                <button
                                    className="absolute right-0"
                                    onClick={() => setAdmePropertiesDropdown(!admePropertiesDropdown)}
                                >
                                    <i className={`fa-solid fa-angle-up text-xl text-gray-500 transition-all duration-200 cursor-pointer hover:text-gray-400 ${admePropertiesDropdown ? '' : 'rotate-180'
                                        }`}></i>
                                </button>
                            </div>

                            {/* Animated Content */}
                            <div className={`transition-max-height duration-300 ease-in-out overflow-hidden ${admePropertiesDropdown ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
                                }`}>
                                <ul className="list-disc list-inside text-gray-700 ml-4 flex flex-col gap-2 text-wrap">
                                    <li className="mt-2">Human Intestinal Absorption: {predictions?.hia != null ? <span className={predictions.hia >= 50 ? "text-green-600" : "text-red-600"}>{predictions.hia}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Cell Effective Permeability: {predictions?.caco != null ? `${predictions.caco} log(10⁻⁶ cm/s)` : <span className="font-semibold">Not tested</span>}</li>
                                    <li>PAMPA Permeability: {predictions?.pampa != null ? <span className={predictions.pampa >= 50 ? "text-green-600" : "text-red-600"}>{predictions.pampa}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Pgp (P-glycoprotein) Inhibition: {predictions?.pgp != null ? <span className={predictions.pgp >= 50 ? "text-green-600" : "text-red-600"}>{predictions.pgp}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Oral Bioavailability: {predictions?.bio != null ? <span className={predictions.bio >= 50 ? "text-green-600" : "text-red-600"}>{predictions.bio}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Lipophilicity: {predictions?.lipo != null ? `${predictions.lipo} log-ratio` : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Aqueous Solubility: {predictions?.solu != null ? `${predictions.solu} log(mol/L)` : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Hydration Free Energy: {predictions?.free != null ? `${predictions.free} kcal/mol` : <span className="font-semibold">Not tested</span>}</li>
                                    <li>BBB (Blood-Brain Barrier): {predictions?.bbb != null ? <span className={predictions.bbb >= 50 ? "text-green-600" : "text-red-600"}>{predictions.bbb}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>CYP2C19 Inhibition: {predictions?.["2c19"] != null ? <span className={predictions["2c19"] >= 50 ? "text-green-600" : "text-red-600"}>{predictions["2c19"]}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>CYP2D6 Inhibition: {predictions?.["2d6"] != null ? <span className={predictions["2d6"] >= 50 ? "text-green-600" : "text-red-600"}>{predictions["2d6"]}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>CYP3A4 Inhibition: {predictions?.["3a4"] != null ? <span className={predictions["3a4"] >= 50 ? "text-green-600" : "text-red-600"}>{predictions["3a4"]}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>CYP1A2 Inhibition: {predictions?.["1a2"] != null ? <span className={predictions["1a2"] >= 50 ? "text-green-600" : "text-red-600"}>{predictions["1a2"]}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>CYP2C9 Inhibition: {predictions?.["2c9"] != null ? <span className={predictions["2c9"] >= 50 ? "text-green-600" : "text-red-600"}>{predictions["2c9"]}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                </ul>
                            </div>
                        </div>
                        <div className="w-full border border-gray-200 rounded-md flex flex-col px-8 py-4 mt-2">
                            <div className="flex flex-row w-full relative items-center">
                                <h2 className="text-lg font-semibold text-gray-600">Toxicity Properties</h2>
                                <button
                                    className="absolute right-0"
                                    onClick={() => setToxPropertiesDropdown(!toxPropertiesDropdown)}
                                >
                                    <i className={`fa-solid fa-angle-up text-xl text-gray-500 transition-all duration-200 cursor-pointer hover:text-gray-400 ${toxPropertiesDropdown ? '' : 'rotate-180'
                                        }`}></i>
                                </button>
                            </div>

                            {/* Animated Content */}
                            <div className={`transition-max-height duration-300 ease-in-out overflow-hidden ${toxPropertiesDropdown ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
                                }`}>
                                <ul className="list-disc list-inside text-gray-700 ml-4 flex flex-col gap-2 text-wrap">
                                    <li className="mt-2">hERG blockers: {predictions?.herg != null ? <span className={predictions.herg <= 50 ? "text-green-600" : "text-red-600"}>{predictions.herg}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Mutagenicity: {predictions?.ames != null ? <span className={predictions.ames <= 50 ? "text-green-600" : "text-red-600"}>{predictions.ames}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Drug Induced Liver Injury (DILI): {predictions?.dili != null ? <span className={predictions.dili <= 50 ? "text-green-600" : "text-red-600"}>{predictions.dili}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Skin Reaction: {predictions?.skin != null ? <span className={predictions.skin <= 50 ? "text-green-600" : "text-red-600"}>{predictions.skin}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>Acute Toxicity LD50: {predictions?.ld50 != null ? `${predictions.ld50} log(1/(mol/kg))` : <span className="font-semibold">Not tested</span>}</li>
                                    <li>NR Androgen Receptor (Ligand Binding Domain): {predictions?.nrarlbd != null ? <span className={predictions.nrarlbd <= 50 ? "text-green-600" : "text-red-600"}>{predictions.nrarlbd}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                    <li>NR Aryl Hydrocarbon Receptor: {predictions?.nrahr != null ? <span className={predictions.nrahr <= 50 ? "text-green-600" : "text-red-600"}>{predictions.nrahr}%</span> : <span className="font-semibold">Not tested</span>}</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className={`w-[95%] max-w-[800px] flex flex-col transition-all duration-200 ${savedValue ? 'mt-auto mb-7' : ''}`}>
                <div className="shadow-lg rounded-xl p-3 px-5 border border-gray-200">
                    <div className="flex w-full">
                        <textarea
                            ref={smileInputRef}
                            placeholder="Enter a SMILES Code..."
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            onInput={handleInputChange}
                            className="focus:outline-none w-full text-[20px] text-gray-700 font-semibold resize-none min-h-[30px]"
                            rows="1"
                        ></textarea>
                    </div>
                    <div className="w-full mt-4 flex flex-row">
                        <button
                            onClick={saveCheck}
                            disabled={!value}
                            className={`ml-auto py-2 px-8 font-semibold rounded-lg ${savedValue === value || !value ? "text-gray-600 bg-gray-100" : "text-white bg-black hover:opacity-80 cursor-pointer transition-all duration-200"}`}
                        >
                            Save
                        </button>
                    </div>
                </div>
                <p className={`px-4 text-gray-400 my-2 ${savedValue ? 'hidden' : ''}`}>Tip: You can use AI to generate a SMILES from a given prompt, you can draw the molecule yourself, or you can even start with a similar molecule. Add {">"} Creation</p>
            </div>
        </div>
    );
}
