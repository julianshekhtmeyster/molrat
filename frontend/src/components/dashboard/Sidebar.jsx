import CreatePopup from "./CreatePopup";
import { useState } from "react";

function Sidebar() {

  const [createPopup, setCreatePopup] = useState(false)

  return (
    <div className="min-w-[260px] h-screen border-r-1 border-r-gray-200 flex flex-col items-center relative">
      <div className="min-h-13 max-h-13 w-full border-b  border-b-gray-200"></div>
      <div className="flex flex-col px-2 w-full">
        <button onClick={() => setCreatePopup(true)} className="w-full border border-gray-300 py-1 mt-2 rounded bg-gray-50 hover:bg-gray-200 cursor-pointer transition-all duration-200 flex flex-row justify-center items-center">
          <i class="fa-solid fa-plus text-gray-600"></i>
          <p className="ml-2 text-gray-600">New project</p>
        </button>
        <div className="w-full flex flex-col mt-2">
          <button className="text-left px-4 py-2 text-gray-700 rounded hover:bg-gray-100 cursor-pointer transition-all duration-200"><i class="fa-solid fa-house mr-2 text-gray-500"></i> Home</button>
          <button className="text-left px-4 py-2 text-gray-700 rounded hover:bg-gray-100 cursor-pointer transition-all duration-200"><i class="fa-solid fa-magnifying-glass mr-2 text-gray-500"></i> Explore</button>
          <button className="text-left px-4 py-2 text-gray-700 rounded hover:bg-gray-100 cursor-pointer transition-all duration-200"><i class="fa-solid fa-folder mr-2 text-gray-500"></i> Projects</button>
        </div>
      </div>
      {createPopup && (
        <CreatePopup setCreatePopup={setCreatePopup}/>
      )}
    </div>
  );
}

export default Sidebar;

