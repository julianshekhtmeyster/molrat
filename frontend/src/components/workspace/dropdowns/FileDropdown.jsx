import { useState, useRef, useEffect } from "react";

export default function FileDropdown() {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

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
            <button onClick={() => setOpen(!open)} className="text-gray-800 hover:text-black transition-all duration-300 cursor-pointer">File</button>
            {open && (
                <div className="absolute top-full left-0 mt-2 w-70 bg-white shadow-lg border border-gray-200 rounded z-10">
                    <ul>
                        <li><button className="w-full text-left px-4 py-1 hover:bg-gray-100 mt-2">New</button></li>
                        <li><button className="w-full text-left px-4 py-1 hover:bg-gray-100">Open</button></li>
                        <li><button className="w-full text-left px-4 py-1 hover:bg-gray-100">Save</button></li>
                    </ul>
                </div>
            )}
        </div>
    );
}