import { useState, useRef, useEffect } from "react";
import Converter from "../tools/toolbar/Converter"

export default function ToolsDropdown({ structureList }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    const [showConverter, setShowConverter] = useState(false)

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={ref}>
            <button onClick={() => setOpen(!open)} className="text-gray-800 hover:text-black transition-all duration-300 cursor-pointer">Tools</button>
            {open && (
                <div className="absolute top-full left-0 mt-2 w-70 bg-white shadow-lg border border-gray-200 rounded z-10">
                    <ul>
                        <li><button onClick={() => {setShowConverter(true); setOpen(false)}} className="w-full text-left px-4 py-1 hover:bg-gray-100 mt-2">Converter</button></li>
                        <li><button className="w-full text-left px-4 py-1 hover:bg-gray-100">Tool 2</button></li>
                    </ul>
                </div>
            )}

            {showConverter && (
                <Converter setShowConverter={setShowConverter} structureList={structureList}/>
            )}
        </div>
    );
}