import { useState, useRef, useEffect } from "react";

export default function GetStarted() {

    return (
        <div className="w-full h-full flex flex-col overflow-hidden">
            <div className="w-full flex-1 overflow-y-auto py-10">
                <div className="w-[90%] max-w-[900px] flex flex-col mx-auto">
                    <div className="w-full flex flex-col px-8">
                        <div className="py-2 px-4 bg-gray-50 border border-gray-200 flex-col rounded">
                            <h1 className="text-gray-600 font-semibold">Important Notice!!!</h1>
                            <p className="text-gray-600 mt-1">LLChem is currently in pre-alpha. What you’re seeing is an early preview of a platform that’s still growing. <span className="italic">By a lot.</span> We’re working hard to bring you more features and improvements, and we’re glad to have you along for the journey.</p>
                        </div>
                        <h1 className="w-full text-left text-[48px] text-gray-800 mt-4">Get started</h1>
                        <p className="leading-6 text-gray-700 mt-2">Welcome to your all-in-one molecular discovery tool! This guide will introduce you to the tools available in your project workspace.</p>
                        <div className="w-full"></div>
                        <h2 className="w-full text-left text-lg text-gray-800 mt-8 font-semibold">The README</h2>
                        <p className="leading-6 text-gray-700 mt-2">Each time you create a project, a README template is automatically generated. This file helps you document key information about your project, including the main structure and its properties. While filling it out thoroughly isn’t required, it’s recommended for better organization. You can add a project overview, methodology, key findings, tools used, and collaboration details to keep everyone aligned and informed.</p>
                        <div className="w-full h-[1px] bg-gray-200 mt-4"></div>
                        <h1 className="text-3xl mt-4 text-gray-700 font-semibold">Structures</h1>
                        <h2 className="w-full text-left text-lg text-gray-800 mt-8 font-semibold">Single structure</h2>
                        <p className="leading-6 text-gray-700 mt-2">Using a single structure is a quick and straightforward way to start working with a molecule. To add one, go to <span className="font-semibold">Add {">"} New Structure</span>, and input a SMILES string.</p>
                        <h2 className="w-full text-left text-lg text-gray-800 mt-8 font-semibold">Structure batches</h2>
                        <p className="leading-6 text-gray-700 mt-2">Start by adding a structure, entering a SMILES string, and saving it locally. You can then open the bundled ADME and toxicity predictors to evaluate that structure with the included local models.</p>
                        <div className="w-full h-[1px] bg-gray-200 mt-4"></div>
                        <h1 className="text-3xl mt-4 text-gray-700 font-semibold">Visuals</h1>
                        <h2 className="w-full text-left text-lg text-gray-800 mt-8 font-semibold">Similarity Map</h2>
                        <p className="leading-6 text-gray-700 mt-2">Using a single structure is a quick and straightforward way to start working with a molecule. To add one, go to <span className="font-semibold">Add {">"} New Structure</span>, and input a SMILES string.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
