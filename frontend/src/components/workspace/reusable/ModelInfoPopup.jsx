import { useState } from "react";

function ModelInfoPopup({ content }) {
    return (
        <div className="relative group">
            <button className="cursor-pointer">
                <i className="fa-solid fa-circle-info text-xl text-gray-300 hover:text-gray-400 transition-all duration-200"></i>
            </button>

            {/* Tooltip above the icon */}
            <div className="absolute hidden group-hover:block bg-white border border-gray-200 rounded shadow-lg p-2 mb-1 text-gray-700 w-48 bottom-full left-1/2 transform -translate-x-1/2">
                <p>{content}</p>
            </div>
        </div>
    );
}

export default ModelInfoPopup;
