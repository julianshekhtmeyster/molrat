import { useState, useRef, useEffect } from "react";
import ModelInfoPopup from "../../reusable/ModelInfoPopup"
import toast from "react-hot-toast";

export default function ADME({ projectId, structureList }) {


    const [selectedStructure, setSelectedStructure] = useState([]);


    // Absorption
    const [hiaPrediction, setHiaPrediction] = useState(null)
    const [hiaLoading, setHiaLoading] = useState(false)

    const [cacoPrediction, setCacoPrediction] = useState(null)
    const [cacoLoading, setCacoLoading] = useState(false)

    const [pampaPrediction, setPampaPrediction] = useState(null)
    const [pampaLoading, setPampaLoading] = useState(false)

    const [pgpPrediction, setPgpPrediction] = useState(null)
    const [pgpLoading, setPgpLoading] = useState(false)

    const [bioPrediction, setBioPrediction] = useState(null)
    const [bioLoading, setBioLoading] = useState(false)

    const [lipoPrediction, setLipoPrediction] = useState(null)
    const [lipoLoading, setLipoLoading] = useState(false)

    const [soluPrediction, setSoluPrediction] = useState(null)
    const [soluLoading, setSoluLoading] = useState(false)

    const [freePrediction, setFreePrediction] = useState(null)
    const [freeLoading, setFreeLoading] = useState(false)

    // Distribution
    const [bbbPrediction, setBbbPrediction] = useState(null)
    const [bbbLoading, setBbbLoading] = useState(false)

    // Metabolism
    const [cyp2c19Prediction, setCyp2c19Prediction] = useState(null)
    const [cyp2c19Loading, setCyp2c19Loading] = useState(false)

    const [cyp2d6Prediction, setCyp2d6Prediction] = useState(null)
    const [cyp2d6Loading, setCyp2d6Loading] = useState(false)

    const [cyp3a4Prediction, setCyp3a4Prediction] = useState(null)
    const [cyp3a4Loading, setCyp3a4Loading] = useState(false)

    const [cyp1a2Prediction, setCyp1a2Prediction] = useState(null)
    const [cyp1a2Loading, setCyp1a2Loading] = useState(false)

    const [cyp2c9Prediction, setCyp2c9Prediction] = useState(null)
    const [cyp2c9Loading, setCyp2c9Loading] = useState(false)

    const modelStateMap = {
        "hia": setHiaPrediction,
        "caco": setCacoPrediction,
        "pampa": setPampaPrediction,
        "pgp": setPgpPrediction,
        "bio": setBioPrediction,
        "lipo": setLipoPrediction,
        "solu": setSoluPrediction,
        "free": setFreePrediction,

        "bbb": setBbbPrediction,

        "2c19": setCyp2c19Prediction,
        "2d6": setCyp2d6Prediction,
        "3a4": setCyp3a4Prediction,
        "1a2": setCyp1a2Prediction,
        "2c9": setCyp2c9Prediction,
    };

    const modelLoadingMap = {
        "hia": setHiaLoading,
        "caco": setCacoLoading,
        "pampa": setPampaLoading,
        "pgp": setPgpLoading,
        "bio": setBioLoading,
        "lipo": setLipoLoading,
        "solu": setSoluLoading,
        "free": setFreeLoading,

        "bbb": setBbbLoading,

        "2c19": setCyp2c19Loading,
        "2d6": setCyp2d6Loading,
        "3a4": setCyp3a4Loading,
        "1a2": setCyp1a2Loading,
        "2c9": setCyp2c9Loading,
    };

    // Frontend function for saving predictions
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

    return (
        <div className="w-full h-full flex flex-col overflow-hidden">
            <div className="w-full flex-1 overflow-y-auto py-10">
                <div className="w-[95%] max-w-[1000px] flex flex-col mx-auto">
                    <div className="w-full flex flex-col py-4 px-8">
                        <h1 className="text-[26px] font-semibold w-full text-center mt-2">ADME Predictions</h1>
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
                        <h2 className="text-2xl font-semibold text-gray-700 mt-4">Absorption</h2>
                        <div className="w-full h-[1px] bg-gray-100 mt-2"></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Human Intestinal Absorption</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {hiaPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${hiaPrediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{hiaPrediction ? hiaPrediction : ""}%</p>
                                    </div>
                                )}
                                <button disabled={hiaLoading} onClick={() => fetchSMILES("hia")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${hiaLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {hiaLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {hiaLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.80</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.96</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 578</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Cell Effective Permeability</h1>
                                <p className="text-gray-600">Regression</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {cacoPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold text-gray-700`}>
                                        <p className={``}>{cacoPrediction ? cacoPrediction : ""} log(10⁻⁶ cm/s)</p>
                                    </div>
                                )}
                                <button disabled={cacoLoading} onClick={() => fetchSMILES("caco")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${cacoLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {cacoLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {cacoLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">R²: 0.79</p>
                                            <p className="text-sm text-gray-800">MAE: 0.29</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 906</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">PAMPA Permeability</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {pampaPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${pampaPrediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{pampaPrediction ? pampaPrediction : ""}%</p>
                                    </div>
                                )}

                                <button disabled={pampaLoading} onClick={() => fetchSMILES("pampa")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${pampaLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {pampaLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {pampaLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.70</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.94</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 2,035</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Pgp (P-glycoprotein) Inhibition</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {pgpPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${pgpPrediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{pgpPrediction ? pgpPrediction : ""}%</p>
                                    </div>
                                )}

                                <button disabled={pgpLoading} onClick={() => fetchSMILES("pgp")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${pgpLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {pgpLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {pgpLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.91</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.95</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 1,212</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Oral Bioavailability</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {bioPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${bioPrediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{bioPrediction ? bioPrediction : ""}%</p>
                                    </div>
                                )}

                                <button disabled={bioLoading} onClick={() => fetchSMILES("bio")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${bioLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {bioLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {bioLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.76</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.87</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 640</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Lipophilicity</h1>
                                <p className="text-gray-600">Regression</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {lipoPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold text-gray-700`}>
                                        <p className={``}>{lipoPrediction ? lipoPrediction : ""} log-ratio</p>
                                    </div>
                                )}
                                <button disabled={lipoLoading} onClick={() => fetchSMILES("lipo")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${lipoLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {lipoLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {lipoLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">R²: 0.83</p>
                                            <p className="text-sm text-gray-800">MAE: 0.37</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 4,200</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Aqueous Solubility</h1>
                                <p className="text-gray-600">Regression</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {soluPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold text-gray-700`}>
                                        <p className={``}>{soluPrediction ? soluPrediction : ""} log(mol/L)</p>
                                    </div>
                                )}
                                <button disabled={soluLoading} onClick={() => fetchSMILES("solu")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${soluLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {soluLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {soluLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">R²: 0.85</p>
                                            <p className="text-sm text-gray-800">MAE: 0.66</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 9,980</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Hydration Free Energy</h1>
                                <p className="text-gray-600">Regression</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {freePrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold text-gray-700`}>
                                        <p className={``}>{freePrediction ? freePrediction : ""} kcal/mol</p>
                                    </div>
                                )}
                                <button disabled={freeLoading} onClick={() => fetchSMILES("free")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${freeLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {freeLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {freeLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">R²: 0.92</p>
                                            <p className="text-sm text-gray-800">MAE: 0.54</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 642</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="px-4"><div className="w-full h-[1px] bg-gray-100"></div></div>
                        <h2 className="text-2xl font-semibold text-gray-700 mt-8">Distribution</h2>
                        <div className="w-full h-[1px] bg-gray-100 mt-2"></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">BBB (Blood-Brain Barrier)</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {bbbPrediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${bbbPrediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{bbbPrediction ? bbbPrediction : ""}%</p>
                                    </div>
                                )}

                                <button disabled={bbbLoading} onClick={() => fetchSMILES("bbb")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${bbbLoading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {bbbLoading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {bbbLoading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.90</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.94</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 1,975</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <h2 className="text-2xl font-semibold text-gray-700 mt-8">Metabolism</h2>
                        <div className="w-full h-[1px] bg-gray-100 mt-2"></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">CYP2C19 Inhibition</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {cyp2c19Prediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${cyp2c19Prediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{cyp2c19Prediction ? cyp2c19Prediction : ""}%</p>
                                    </div>
                                )}

                                <button disabled={cyp2c19Loading} onClick={() => fetchSMILES("2c19")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${cyp2c19Loading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {cyp2c19Loading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {cyp2c19Loading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.90</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.87</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 12,665</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="w-full h-[1px] bg-gray-100 mt-2"></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">CYP2D6 Inhibition</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {cyp2d6Prediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${cyp2d6Prediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{cyp2d6Prediction ? cyp2d6Prediction : ""}%</p>
                                    </div>
                                )}

                                <button disabled={cyp2d6Loading} onClick={() => fetchSMILES("2d6")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${cyp2d6Loading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {cyp2d6Loading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {cyp2d6Loading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.85</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.66</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 13,130</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="w-full h-[1px] bg-gray-100 mt-2"></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">CYP3A4 Inhibition</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {cyp3a4Prediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${cyp3a4Prediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{cyp3a4Prediction ? cyp3a4Prediction : ""}%</p>
                                    </div>
                                )}

                                <button disabled={cyp3a4Loading} onClick={() => fetchSMILES("3a4")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${cyp3a4Loading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {cyp3a4Loading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {cyp3a4Loading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.90</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.86</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 12,328</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="w-full h-[1px] bg-gray-100 mt-2"></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">CYP1A2 Inhibition</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {cyp1a2Prediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${cyp1a2Prediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{cyp1a2Prediction ? cyp1a2Prediction : ""}%</p>
                                    </div>
                                )}

                                <button disabled={cyp1a2Loading} onClick={() => fetchSMILES("1a2")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${cyp1a2Loading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {cyp1a2Loading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {cyp1a2Loading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.92</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.91</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 12,579</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <div className="w-full h-[1px] bg-gray-100 mt-2"></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">CYP2C9 Inhibition</h1>
                                <p className="text-gray-600">Binary Classification</p>
                            </div>
                            <div className="ml-auto flex flex-row gap-2 items-center">
                                {cyp2c9Prediction && (
                                    <div className={`px-2 py-2 justify-center items-center flex border-2 rounded font-bold ${cyp2c9Prediction > 50 ? 'bg-[#cef2d4] text-[#19912d]' : 'bg-[#ed9898] text-[#990000]'}`}>
                                        <p className={``}>{cyp2c9Prediction ? cyp2c9Prediction : ""}%</p>
                                    </div>
                                )}

                                <button disabled={cyp2c9Loading} onClick={() => fetchSMILES("2c9")} className={`bg-black text-white font-semibold rounded py-2 px-4 flex flex-row items-center gap-2 ${cyp2c9Loading ? '' : 'cursor-pointer transition-all duration-200 hover:opacity-80'}`}>
                                    {cyp2c9Loading && (
                                        <svg aria-hidden="true" class="w-5 h-5 text-black animate-spin fill-white" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                                        </svg>
                                    )}

                                    {cyp2c9Loading ? 'Evaluating...' : 'Evaluate'}
                                </button>
                                <ModelInfoPopup content={
                                    <div className="flex flex-col">
                                        <h1 className="font-semibold text-gray-800">Model Info</h1>
                                        <div className="px-2">
                                            <p className="text-sm text-gray-800">ROC-AUC: 0.89</p>
                                            <p className="text-sm text-gray-800">PR-AUC: 0.79</p>
                                            <p className="text-sm text-gray-800">Dataset Size: 12,092</p>
                                        </div>
                                    </div>
                                } />
                            </div>
                        </div>
                        <h2 className="text-2xl font-semibold text-gray-700 mt-8">Excretion</h2>
                        <div className="w-full h-[1px] bg-gray-100 mt-2"></div>
                        <div className="flex flex-row w-full py-2 items-center px-4">
                            <div className="flex flex-col">
                                <h1 className="text-lg text-gray-600 font-semibold">Currently Unavailable</h1>
                                <p className="text-gray-600">Models in this section are either broken or performing poorly.</p>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
