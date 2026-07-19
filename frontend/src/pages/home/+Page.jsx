import React, { useState, useEffect, useRef } from "react";
import Sidebar from "../../components/dashboard/Sidebar";
import Header from "../../components/dashboard/Header";
import { HugeiconsIcon } from '@hugeicons/react';
import { MoleculesIcon } from '@hugeicons/core-free-icons';
import { formatDistanceToNow } from 'date-fns';
import DeleteProjectPopup from "../../components/dashboard/DeleteProjectPopup";
import CreatePopup from "../../components/dashboard/CreatePopup";

// Popup Menu Component
const PopupMenu = ({ position, onClose, onEdit, onDelete }) => {
  return (
    <div
      style={{
        top: position.top,
        left: position.left,
        zIndex: 9
      }}
      className="fixed bg-white border border-gray-200 shadow-md rounded"
      onClick={(e) => e.stopPropagation()}
    >
      <ul>
        <li
          className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex flex-row items-center text-gray-700"
          onClick={() => {
            onEdit();
            onClose();
          }}
        >
          <i className="fa-solid fa-eye mr-2"></i>
          <p className="text-sm">View page</p>
        </li>
        <li
          className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex flex-row items-center text-[#c70000]"
          onClick={() => {
            onDelete();
            onClose();
          }}
        >
          <i className="fa-solid fa-trash mr-2"></i>
          <p className="text-sm">Delete</p>
        </li>
      </ul>
    </div>
  );
};

function Page() {
  const [projectList, setProjectList] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [popupInfo, setPopupInfo] = useState({
    projectId: null,
    position: { top: 0, left: 0 }
  });
  const projectsContainerRef = useRef(null);

  const [projectIdToDelete, setProjectIdToDelete] = useState(null);
  const [deleteProjectPopup, setDeleteProjectPopup] = useState(false);

  const [createPopup, setCreatePopup] = useState(false);

  const fetchProjects = async () => {
    try {
      const response = await fetch("/api/projects");

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch projects');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw error;
    }
  };

  const loadProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const projects = await fetchProjects();
      const sortedProjects = projects.sort(
        (a, b) => new Date(b.last_opened) - new Date(a.last_opened)
      );
      setProjectList(sortedProjects);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();

    // Close popup when clicking outside
    const handleClickOutside = () => {
      setPopupInfo({ projectId: null, position: { top: 0, left: 0 } });
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleProjectClick = (projectId) => {
    window.location.href = `/workspace/${projectId}`;
  };

  const scrollLeft = () => {
    if (projectsContainerRef.current) {
      projectsContainerRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (projectsContainerRef.current) {
      projectsContainerRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full h-screen flex flex-row relative">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <div className="flex flex-col w-full py-4 gap-4 ">
            <div className="flex flex-row gap-2 w-[95%] max-w-[1400px] mx-auto items-start overflow-y-auto">
              <div className="flex flex-col gap-4 flex-grow rounded py-2 px-4 overflow-x-hidden">
                <h1 className="text-2xl font-semibold">Welcome back! Let's get started.</h1>
                <div className="w-full bg-gray-200 h-[1px]"></div>
                <div className="flex flex-row gap-2 w-full">
                  <div className="px-6 py-2 bg-gray-50 w-full border border-gray-300 rounded">
                    <h1 className="font-semibold text-gray-600">Quick note!!!</h1>
                    <p className="text-gray-600 text-sm">
                      Molrat's just getting started, and your voice matters.  
                      Check out the sidebar to vote and help shape the future of this project!
                    </p>             
                  </div>
                </div>
                <div className="w-full bg-gray-200 h-[1px]"></div>
                <div className="w-full">
                  <h1 className="font-semibold text-lg mb-2 text-gray-800">Recent projects</h1>

                  {loading ? (
                    <p>Loading your projects...</p>
                  ) : error ? (
                    <p className="text-red-500">{error}</p>
                  ) : (
                    <div className="relative w-full">
                      <div className="flex items-center w-full gap-2">
                        <button
                          onClick={scrollLeft}
                          className="hover:bg-gray-50 rounded-full w-8 h-8 transition-all duration-200 cursor-pointer"
                        >
                          <i className="fa-solid fa-chevron-left text-gray-400"></i>
                        </button>

                        <div
                          ref={projectsContainerRef}
                          className="flex flex-row gap-6 overflow-x-hidden whitespace-nowrap flex-1 py-2 scrollbar-hide min-w-0 items-center"
                        >
                          {projectList.length > 0 ? (
                            projectList.map((project) => (
                              <div
                                key={project.id}
                                onClick={() => handleProjectClick(project.id)}
                                className="relative flex flex-col min-w-[200px] py-2 border border-gray-300 bg-gray-100 hover:bg-gray-200 cursor-pointer transition-all duration-200 rounded"
                              >
                                <div className="flex flex-row w-full items-center pl-4 pr-8">
                                  <HugeiconsIcon size={22} icon={MoleculesIcon} color="black" />
                                  <div className="flex flex-col flex-grow ml-4">
                                    <p className="w-full text-left text-gray-800">{project.name}</p>
                                    <p className="w-full text-left text-sm text-gray-600">
                                      {formatDistanceToNow(new Date(project.last_opened), { addSuffix: true })}
                                    </p>
                                  </div>
                                </div>
                                <div className="w-full flex pr-1 mt-1">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const rect = e.currentTarget.getBoundingClientRect();
                                      setPopupInfo({
                                        projectId: project.id,
                                        position: { top: rect.bottom + 5, left: rect.left }
                                      });
                                    }}
                                    className="ml-auto text-gray-500 hover:text-gray-900 hover:bg-gray-300 transition-all duration-200 rounded-full w-6 h-6 cursor-pointer"
                                  >
                                    <i className="fa-solid fa-ellipsis-vertical"></i>
                                  </button>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p>You have no projects yet.</p>
                          )}
                          <button onClick={() => setCreatePopup(true)} className="min-w-8 min-h-8 border text-sm border-gray-300 bg-gray-50 rounded-full text-gray-500 hover:bg-gray-200 transition-all duration-200 cursor-pointer"><i className="fa-solid fa-plus"></i></button>
                        </div>

                        <button
                          onClick={scrollRight}
                          className="hover:bg-gray-50 rounded-full w-8 h-8 transition-all duration-200 cursor-pointer"
                        >
                          <i className="fa-solid fa-chevron-right text-gray-400"></i>
                        </button>
                      </div>
                      {deleteProjectPopup && (
                        <DeleteProjectPopup
                          setDeleteProjectPopup={setDeleteProjectPopup}
                          projectId={projectIdToDelete} // Use the captured ID
                        />
                      )}
                      {createPopup && (
                        <CreatePopup setCreatePopup={setCreatePopup} />
                      )}

                    </div>
                  )}
                </div>
                <div className="w-full bg-gray-200 h-[1px]"></div>
              </div>
              <div className="w-[250px] flex flex-col gap-2">
                <div className="w-full border border-gray-300 rounded flex flex-col bg-gray-100 overflow-hidden">
                  <h1 className="text-gray-700 text-sm py-2 px-4">Which feature would you like to see most added?</h1>
                  <div className="flex flex-col p-2 gap-1 w-full bg-white border-t border-t-gray-300">
                    <button className="text-sm text-gray-700 border border-gray-300 rounded cursor-pointer w-full px-4 py-1 text-left hover:bg-gray-50 transition-all duration-200">MD Simulations</button>
                    <button className="text-sm text-gray-700 border border-gray-300 rounded cursor-pointer w-full px-4 py-1 text-left hover:bg-gray-50 transition-all duration-200">Bioactivity Predictions</button>
                    <button className="text-sm text-gray-700 border border-gray-300 rounded cursor-pointer w-full px-4 py-1 text-left hover:bg-gray-50 transition-all duration-200">Retrosynthesis</button>
                    <button className="text-sm text-gray-700 border border-gray-300 rounded cursor-pointer w-full px-4 py-1 text-left hover:bg-gray-50 transition-all duration-200">Similarity Search</button>
                  </div>
                </div>
                <div className="w-full h-[1px] bg-gray-300"></div>
                <div className="w-full border border-gray-300 bg-gray-100 rounded flex flex-col overflow-hidden">
                  <h1 className="text-gray-700 text-sm py-2 px-4">What to expect (Priority)</h1>
                  <div className="flex flex-col p-2 gap-1 w-full bg-white border-t border-t-gray-300">
                    <ul className="list-disc pl-5 text-sm text-gray-600">
                      <li>Publish projects</li>
                      <li>Fork projects</li>
                      <li>Sharing/Collaboration</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Popup Menu Render */}
            {popupInfo.projectId && (
              <PopupMenu
                position={popupInfo.position}
                onClose={() => setPopupInfo({ projectId: null, position: { top: 0, left: 0 } })}
                onEdit={() => handleProjectClick(popupInfo.projectId)}
                onDelete={() => {
                  setProjectIdToDelete(popupInfo.projectId);
                  setDeleteProjectPopup(true);
                  setPopupInfo({ projectId: null, position: { top: 0, left: 0 } });
                }}
              />
            )}
          </div>
        </div>
      </div>
  );
}

export default Page;
