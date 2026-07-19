import { useState, useRef, useEffect } from "react";
import ModelInfoPopup from "../../reusable/ModelInfoPopup"
import toast from "react-hot-toast";

export default function Toxicity({ projectId, structureList }) {
    
    const [selectedStructure, setSelectedStructure] = useState([]);

    // Toxicity
    const [hergPrediction, setHergPrediction] = useState(null)
    const [hergLoading, setHergLoading] = useState(false)

    const [amesPrediction, setAmesPrediction] = useState(null)
    const [amesLoading, setAmesLoading] = useState(false)

    const [diliPrediction, setDiliPrediction] = useState(null)
    const [diliLoading, setDiliLoading] = useState(false)

    const [skinPrediction, setSkinPrediction] = useState(null)
    const [skinLoading, setSkinLoading] = useState(false)

    const [ld50Prediction, setLd50Prediction] = useState(null)
    const [ld50Loading, setLd50Loading] = useState(false)

    const [nrarlbdPrediction, setNrarlbdPrediction] = useState(null)
    const [nrarlbdLoading, setNrarlbdLoading] = useState(false)

    const [nrahrPrediction, setNrahrPrediction] = useState(null)
    const [nrahrLoading, setNrahrLoading] = useState(false)

    const modelStateMap = {
        "herg": setHergPrediction,
        "ames": setAmesPrediction,
        "dili": setDiliPrediction,
        "skin": setSkinPrediction,
        "ld50": setLd50Prediction,
        "nrarlbd": setNrarlbdPrediction,
        "nrahr": setNrahrPrediction
    };

    const modelLoadingMap = {
        "herg": setHergLoading,
        "ames": setAmesLoading,
        "dili": setDiliLoading,
        "skin": setSkinLoading,
        "ld50": setLd50Loading,
        "nrarlbd": setNrarlbdLoading,
        "nrahr": setNrahrLoading,
    };

    const savePredictions = async (predictions, smiles, model) => {
        try {
            // Create prediction object with the model as the key
            const predictionJson = {
                [model]: predictions
            };
            const response = await fetch("/api/save-predictions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    projectId,
                    tabId: selectedStructure,
                    smiles,
                    predictions: predictionJson
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Backend error:', errorData);
                throw new Error(errorData.error || 'Failed to save structure');
            } else {
                toast.success("Prediction saved!");
            }
        } catch (error) {
            console.error('Save error:', error);
            toast.error("Error saving structure");
        }
    };
    
    const fetchPredictions = async (smilesList, model) => {
        try {
            if (modelLoadingMap[model]) {
                modelLoadingMap[model](true);
            }
    
            const res = await fetch("http://127.0.0.1:8000/api/predict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ model, smiles_list: smilesList }), // Use the current SMILES list
            });
    
            const result = await res.json();
    
            if (res.ok) {
                if (modelStateMap[model]) {
                    modelStateMap[model](result.prediction);
                }

                savePredictions(result.prediction, smilesList[0], model)
        
                if (modelLoadingMap[model]) {
                    modelLoadingMap[model](false);
                }
            } else {
                toast.error("Something went wrong...");
            }
            
            return result.prediction;
        } catch (error) {
            console.error("Error:", error);
            if (modelLoadingMap[model]) {
                modelLoadingMap[model](false);
            }
            return null;
        }
    };

    useEffect(() => {
        async function loadProject() {
            try {

                Object.values(modelStateMap).forEach(setterFunction => {
                    setterFunction(false); // Set each state to false
                });

                const response = await fetch(`/api/projects/${projectId}`, {
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });

                if (response.status === 401 || response.status === 403) {
                    console.error('Could not load the saved prediction.');
                    return;
                }

                if (response.ok) {
                    const project = await response.json();

                    if (Array.isArray(project.structures)) {
                        const currentStructure = project.structures.find(struct => struct.tab_id === selectedStructure);

                        if (currentStructure && currentStructure.smiles && currentStructure.predictions) {
                            for (const [model, value] of Object.entries(currentStructure.predictions)) {
                                if (modelStateMap[model]) {
                                    modelStateMap[model](value);
                                }
                            }
                        }

                    } else {
                        toast.error("Something went wrong...")
                    }

                } else {
                    console.error("Project does not exist or unauthorized access.");
                    setError("Project does not exist or unauthorized access.");
                }
            } catch (err) {
                console.error('Error fetching project:', err);
                setError('Error fetching project.');
            }
        }
        loadProject();
    }, [selectedStructure]);

    const fetchSMILES = async (model) => {
        const url = `/api/fetch-smiles?projectId=${projectId}&tabId=${selectedStructure}`;
        
        const response = await fetch(url, {
            method: "GET",
            headers: {
            }
        });
    
        const result = await response.json();
    
        if (response.ok) {
            if (result.smiles) {
                const prediction = await fetchPredictions([result.smiles], model);
            } else {
                toast.error("No SMILES saved to this file!");
            }
        } else {
            toast.error("Choose a structure!");
        }
    };   

    return (
        <div className="w-full h-full flex flex-col overflow-hidden">
            <div className="w-full flex-1 overflow-y-auto py-10">
                <div className="w-[95%] max-w-[1000px] flex flex-col mx-auto">
                    <div className="w-full flex flex-col py-4 px-8">
                        <h1 className="text-[26px] font-semibold w-full text-center mt-2">Toxicity Predictions</h1>
                        <select
                            value={selectedStructure}
                            onChange={(e) => setSelectedStructure(e.target.value)}
                            className="px-3 w-[200px] mx-auto border border-gray-200 mt-2 py-1 rounded text-gray-700"
                        >
                            {structureList.length === 0 ? (
                                <option selected disabled>No structures found</option>
                            ) : (
                                <>
                                    <option value="" disabled>
                                        Select a structure
                                    </option>
                                    {structureList.map((structure, index) => (
                                        <option key={index} value={structure.id}>
                                            {structure.name}
                                        </option>
                                    ))}
                                </>
                            )}
                        </select>
                        <h2 className="text-2xl font-semibold text-gray-700 mt-4">Toxicity</h2>
                        <div className="w-full h-[1px] bg-gray-100 mt-2"></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">hERG blockers</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {hergPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${hergPrediction < 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{hergPrediction ? hergPrediction : ""}%</p>
                                    </div>
                                )}
                                <button disabled={hergLoading} onClick={() => fetchSMILES("herg")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${hergLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {hergLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                                        </svg>
                                    )}

                                    {hergLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.82</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.92</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 648</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Mutagenicity</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {amesPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${amesPrediction < 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{amesPrediction ? amesPrediction : ""}%</p>
                                    </div>
                                )}
                                <button disabled={amesLoading} onClick={() => fetchSMILES("ames")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${amesLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {amesLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                                        </svg>
                                    )}

                                    {amesLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.90</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.91</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 7,255</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Drug Induced Liver Injury (DILI)</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {diliPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${diliPrediction < 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{diliPrediction ? diliPrediction : ""}%</p>
                                    </div>
                                )}
                                <button disabled={diliLoading} onClick={() => fetchSMILES("dili")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${diliLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {diliLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                                        </svg>
                                    )}

                                    {diliLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.98</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.97</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 475</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Skin Reaction</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {skinPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${skinPrediction < 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{skinPrediction ? skinPrediction : ""}%</p>
                                    </div>
                                )}
                                <button disabled={skinLoading} onClick={() => fetchSMILES("skin")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${skinLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {skinLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                                        </svg>
                                    )}

                                    {skinLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.75</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.88</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 404</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Acute Toxicity LD50</h1>
                                <p className="text-gray-600">Regression</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {ld50Prediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold text-gray-700`}>
                                        <p className={``}>{ld50Prediction ? ld50Prediction : ""} log(1/(mol/kg))</p>
                                    </div>
                                )}
                                <button disabled={ld50Loading} onClick={() => fetchSMILES("ld50")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${ld50Loading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {ld50Loading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                                        </svg>
                                    )}

                                    {ld50Loading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">R²: 0.60</p>
                                            <p className="text-sm text-gray-800">MAE: 0.44</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 7,385</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">NR Androgen Receptor (Ligand Binding Domain)</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {nrarlbdPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${nrarlbdPrediction < 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{nrarlbdPrediction ? nrarlbdPrediction : ""}%</p>
                                    </div>
                                )}
                                <button disabled={nrarlbdLoading} onClick={() => fetchSMILES("nrarlbd")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${nrarlbdLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {nrarlbdLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                                        </svg>
                                    )}

                                    {nrarlbdLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.84</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.67</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 6,745</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">NR Aryl Hydrocarbon Receptor</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {nrahrPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${nrahrPrediction < 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{nrahrPrediction ? nrahrPrediction : ""}%</p>
                                    </div>
                                )}
                                <button disabled={nrahrLoading} onClick={() => fetchSMILES("nrahr")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${nrahrLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {nrahrLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                                        </svg>
                                    )}

                                    {nrahrLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.88</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.55</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 6,536</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
