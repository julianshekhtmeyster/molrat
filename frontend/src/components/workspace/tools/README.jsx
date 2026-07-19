import { useState, useRef, useEffect } from "react";

export default function README() {

    return (
        <div className="w-full h-full flex flex-col overflow-hidden">
            <div className="w-full flex-1 overflow-y-auto py-10">
                <div className="w-[95%] max-w-[900px] flex flex-col mx-auto">
                    <div className="w-full flex flex-col py-4 px-8 border border-gray-100 shadow-lg rounded">
                        <h1 className="w-full text-center text-[36px] font-semibold text-gray-800">README</h1>
                    </div>
                </div>
            </div>
        </div>
    );
}