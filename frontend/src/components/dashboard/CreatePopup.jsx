import { useState } from "react";

function CreatePopup({ setCreatePopup }) {
    const [name, setName] = useState(null);
    const [error, setError] = useState(null);

    const createProject = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch("/api/new-project", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to create project');
            } else {
                window.location.reload()
            }
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <div className="fixed inset-0 flex justify-center items-center bg-black/50 z-1000">
            {/* Click outside to close */}
            <div className="absolute inset-0" onClick={() => setCreatePopup(false)}></div>

            {/* Modal Content */}
            <div className="relative bg-white px-6 py-4 rounded shadow-lg w-[400px]">
                <h2 className="text-xl font-semibold">Create new project</h2>
                {error && <p className="text-red-500">{error}</p>}
                <form className="flex flex-col">
                    <label className="text-gray-700 mt-4">Project name</label>
                    <input
                        type="text"
                        className="border border-gray-300 px-4 py-2 mt-1 rounded text-gray-800"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxlength="30"
                    />
                    <button
                        onClick={createProject}
                        className="mt-4 px-8 py-2 bg-black text-white rounded hover:opacity-80 transition-all duration-200 cursor-pointer ml-auto"
                        type="submit"
                    >
                        <i className="fa-solid fa-arrow-right"></i>
                    </button>
                </form>
            </div>
        </div>
    );
}

export default CreatePopup;
