import { useState } from "react";

function DeleteProjectPopup({ setDeleteProjectPopup, projectId }) {
    const [error, setError] = useState(null);

    const deleteProject = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`/api/delete-project/${projectId}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                }
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to delete project');
            } else {
                window.location.reload();
            }
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <div className="fixed inset-0 flex justify-center items-center bg-black/50 z-1000">
            <div className="absolute inset-0" onClick={() => setDeleteProjectPopup(false)}></div>

            <div className="relative bg-white px-6 py-4 rounded shadow-lg w-[450px]">

                <div className="flex flex-row gap-4">
                    <form className="flex flex-col flex-grow">
                        <h2 className="text-xl font-semibold">Delete project</h2>
                        {error && <p className="text-red-500">{error}</p>}
                        <label className="text-gray-700 mt-2">Are you sure you want to delete this project? This can not be undone.</label>
                        <div className="flex flex-row ml-auto gap-2 ">
                            <button
                                onClick={() => setDeleteProjectPopup(false)}
                                className="mt-4 px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded hover:bg-gray-100 transition-all duration-200 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={deleteProject}
                                className="mt-4 px-4 py-2 bg-[#f20014] text-white rounded hover:bg-[#d40011] transition-all duration-200 cursor-pointer font-semibold"
                                type="submit"
                            >
                                Delete
                            </button>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
}

export default DeleteProjectPopup;
