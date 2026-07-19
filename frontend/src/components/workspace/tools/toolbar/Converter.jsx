import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";

export default function Converter({ setShowConverter, structureList }) {
    const [selectedStructure, setSelectedStructure] = useState("");
    const modalRef = useRef(null);
    const dragRef = useRef(null);

    useEffect(() => {
        const modal = modalRef.current;
        let isDragging = false;
        let offsetX = 0;
        let offsetY = 0;

        const onMouseDown = (e) => {
            if (!dragRef.current.contains(e.target)) return;

            isDragging = true;
            const rect = modal.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
        };

        const onMouseMove = (e) => {
            if (!isDragging) return;
            modal.style.left = `${e.clientX - offsetX}px`;
            modal.style.top = `${e.clientY - offsetY}px`;
        };

        const onMouseUp = () => {
            isDragging = false;
        };

        document.addEventListener("mousedown", onMouseDown);
        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);

        return () => {
            document.removeEventListener("mousedown", onMouseDown);
            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseup", onMouseUp);
        };
    }, []);

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center">

            <div
                ref={modalRef}
                className="absolute w-[700px] h-[400px] flex flex-col shadow-lg"
            >
                <div
                    ref={dragRef}
                    className="cursor-move w-full flex items-center justify-center border border-gray-300 rounded-t-lg py-1 bg-gray-200 relative"
                >
                    <select
                        value={selectedStructure}
                        onChange={(e) => setSelectedStructure(e.target.value)}
                        className="px-3 w-[200px] mx-auto border border-gray-300 py-1 rounded text-gray-700 text-sm bg-white"
                    >
                        {structureList.length === 0 ? (
                            <option disabled>No structures found</option>
                        ) : (
                            <>
                                <option value="" disabled>Select a structure</option>
                                {structureList.map((structure, index) => (
                                    <option key={index} value={structure.id}>
                                        {structure.name}
                                    </option>
                                ))}
                            </>
                        )}
                    </select>

                    <button
                        onClick={() => setShowConverter(false)}
                        className="absolute right-2 text-gray-600 hover:text-gray-800 cursor-pointer transition-all duration-200"
                    >
                        <i className="fa-solid fa-circle-xmark text-lg"></i>
                    </button>
                </div>
                <div className="flex flex-grow w-full border border-gray-300 bg-gray-50 flex flex-row">
                    <div className="max-w-[180px] flex-grow flex flex-col border-r border-r-gray-300">
                        <h1 className="w-full text-center text-gray-700 py-1 border-b border-b-gray-300">SMILES to</h1>
                    </div>
                </div>
            </div>
        </div>
    );
}
