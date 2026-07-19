// src/pages/workspace/[id]/+Page.jsx
import React, { useState, useEffect, useCallback } from "react";
import { navigate } from "vike/client/router";
import Tree from "../../../components/workspace/Tree";
import FileDropdown from "../../../components/workspace/dropdowns/FileDropdown";
import EditDropdown from "../../../components/workspace/dropdowns/EditDropdown";
import ViewDropdown from "../../../components/workspace/dropdowns/ViewDropdown";
import ToolsDropdown from "../../../components/workspace/dropdowns/ToolsDropdown";
import AddDropdown from "../../../components/workspace/dropdowns/AddDropdown";
import GetStarted from "../../../components/workspace/tools/GetStarted";
import README from "../../../components/workspace/tools/README";
import Main from "../../../components/workspace/tools/structures/Main";
import ADME from "../../../components/workspace/tools/evaluation/ADME";
import Toxicity from "../../../components/workspace/tools/evaluation/Toxicity";
import LocalGenerator from "../../../components/workspace/tools/generation/LocalGenerator";
import LocalDocking from "../../../components/workspace/tools/evaluation/LocalDocking";
import toast from "react-hot-toast";

const invalidCharsRegex = /[\\/?:]/;

export default function Page({ pageContext }) {

    const getIdFromUrl = () => {
        if (typeof window === "undefined") return null;
        const path = window.location.pathname;
        const parts = path.split('/');
        const workspaceIndex = parts.findIndex(p => p === 'workspace');
        return workspaceIndex >= 0 && workspaceIndex < parts.length - 1 ?
            parts[workspaceIndex + 1] : null;
    };

    const projectId =
        pageContext?.routeParams?.id ||
        pageContext?.urlPathname?.split('/').filter(Boolean)[1] ||
        getIdFromUrl() ||
        null;

    const [treeData, setTreeData] = useState({ id: "root", name: "Error", type: "folder", children: [] });
    const [renaming, setRenaming] = useState({ id: null, originalName: "" });
    const [tabList, setTabList] = useState([{ id: "intro", label: "Get Started" }]);
    const [activeNode, setActiveNode] = useState("intro");
    const [activeNodeLabel, setActiveNodeLabel] = useState("Get Started");
    const [structureList, setStructureList] = useState([]);
    const [loadError, setLoadError] = useState(false);

    // Helpers
    const findNodeInTree = useCallback((tree, targetId) => {
        if (tree.id === targetId) return { node: tree, parent: null };
        if (tree.children) {
            for (const child of tree.children) {
                const res = findNodeInTree(child, targetId);
                if (res) return { node: res.node, parent: tree };
            }
        }
        return null;
    }, []);

    const validateName = useCallback((name, nodeId) => {
        if (!name.trim()) { toast.error("Name cannot be empty"); return false; }
        if (invalidCharsRegex.test(name)) { alert("Invalid characters!"); return false; }
        const info = findNodeInTree(treeData, nodeId);
        const siblings = (info.parent?.children ?? treeData.children).filter(c => c.id !== nodeId);
        if (siblings.some(c => c.name === name)) { alert("Name must be unique!"); return false; }
        return true;
    }, [treeData, findNodeInTree]);

    const handleRenameComplete = useCallback((nodeId) => {
        const info = findNodeInTree(treeData, nodeId);
        if (!info) return;
        if (!validateName(info.node.name, nodeId)) {
            setTreeData(prev => updateName(prev, nodeId, renaming.originalName));
        }
        setRenaming({ id: null, originalName: "" });
    }, [treeData, renaming, findNodeInTree, validateName]);

    const updateName = (node, targetId, newName) => {
        if (node.id === targetId) return { ...node, name: newName };
        if (node.children) return { ...node, children: node.children.map(c => updateName(c, targetId, newName)) };
        return node;
    };

    const addFolder = () => {
        const newFolder = { id: `folder-${Date.now()}`, name: "New Folder", type: "folder", children: [] };
        setTreeData(prev => ({ ...prev, children: [...prev.children, newFolder] }));
        setRenaming({ id: newFolder.id, originalName: "New Folder" });
    };

    const addNewTool = useCallback((tool) => {
        const isFolder = tool.children !== undefined;

        const newNode = {
            ...tool,
            type: isFolder ? "folder" : "file",
            ...(!isFolder && { children: undefined })
        };

        if (newNode.id === "main") {
            const structureCount = treeData.children.filter(child =>
                /^main-\d+$/.test(child.id)
            ).length;

            const newStructureId = `main-${structureCount + 1}`;
            newNode.id = newStructureId;
            newNode.name = `Structure #${structureCount + 1}`;

            if (newNode.children) {
                newNode.children = newNode.children.map(child => ({
                    ...child,
                    id: `${newStructureId}-${child.id}`,
                    type: "file"
                }));
            }
        }

        if (newNode.id === "batch") {
            const batchCount = treeData.children.filter(child =>
                /^batch-\d+$/.test(child.id)
            ).length;

            const newBatchId = `batch-${batchCount + 1}`;
            newNode.id = newBatchId;
            newNode.name = `Batch #${batchCount + 1}`;

            if (newNode.children) {
                newNode.children = newNode.children.map(child => ({
                    ...child,
                    id: `${newBatchId}-${child.id}`,
                    type: "file"
                }));
            }
        }

        if (newNode.id === "visualize") {
            const visualizeCount = treeData.children.filter(child =>
                /^visualize-\d+$/.test(child.id)
            ).length;

            const newVisualizeId = `visualize-${visualizeCount + 1}`;
            newNode.id = newVisualizeId;
            newNode.name = `3D Visual #${visualizeCount + 1}`;

            if (newNode.children) {
                newNode.children = newNode.children.map(child => ({
                    ...child,
                    id: `${newVisualizeId}-${child.id}`,
                    type: "file"
                }));
            }
        }

        const checkForDuplicate = (node, id) => {
            if (node.id === id) return true;
            if (node.children) {
                return node.children.some(child => checkForDuplicate(child, id));
            }
            return false;
        };

        if (checkForDuplicate(treeData, newNode.id)) {
            alert("A node with this ID already exists!");
            return;
        }

        const updatedTree = {
            ...treeData,
            children: [...treeData.children, newNode]
        };

        setTreeData(updatedTree);

        const updatedStructures = findStructureNodes(updatedTree);
        setStructureList(updatedStructures);

        if (isFolder) {
            setOpenNodes(prev => new Set(prev).add(newNode.id));
        }

        return newNode;
    }, [treeData]);

    useEffect(() => {
        const nodeExists = tabList.some(tab => tab.id === activeNode);

        if (!nodeExists) {
            const newTab = { id: activeNode, label: activeNodeLabel };

            setTabList(prevTabList => [...prevTabList, newTab]);
        }
    }, [activeNode, activeNodeLabel, tabList]);

    const removeTab = (id, e) => {
        e.stopPropagation();
        setTabList(prevTabs => {
            const newTabs = prevTabs.filter(tab => tab.id !== id);

            if (id === activeNode) {
                if (newTabs.length > 0) {
                    setActiveNode(newTabs[0].id);
                    setActiveNodeLabel(newTabs[0].label);
                } else {
                    setActiveNode(null);
                    setActiveNodeLabel("");
                }
            }

            return newTabs;
        });
    };

    // load & save
    useEffect(() => {
        (async () => {
            if (!projectId) { setLoadError(true); return; }
            const res = await fetch(`/api/projects/${projectId}`);
            if (!res.ok) { setLoadError(true); return; }
            const proj = await res.json();
            setTreeData(proj.tree);
            setTabList(proj.tablist);
            setStructureList(findStructureNodes(proj.tree));
        })();
    }, [projectId]);

    useEffect(() => {
        const t = setTimeout(async () => {
            if (!projectId) return;
            await fetch(`/api/projects/${projectId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tree: treeData, tablist: tabList })
            });
        }, 1000);
        return () => clearTimeout(t);
    }, [treeData, tabList, projectId]);

    const findStructureNodes = (node, acc = []) => {
        if (/^(main|batch)/.test(node.id) || /structure|batch/i.test(node.name)) acc.push(node);
        node.children?.forEach(c => findStructureNodes(c, acc));
        return acc;
    };

    const toolKey = (() => {
        if (/^batch-/.test(activeNode)) return "batch";
        if (/^main-/.test(activeNode)) return "main";
        if (/^visualize-/.test(activeNode)) return "visualize";
        return activeNode;
    })();

    const toolComponents = {
        intro: <GetStarted />,
        readme: <README />,
        main: <Main tabId={activeNode} projectId={projectId} nodeLabel={activeNodeLabel} />,
        adme: <ADME tabId={activeNode} structureList={structureList} projectId={projectId} />,
        tox: <Toxicity structureList={structureList} projectId={projectId} />,
        generator: <LocalGenerator />,
        dock: <LocalDocking structureList={structureList} projectId={projectId} />,
    };

    if (loadError) {
        return <pre className="p-4 text-red-500">Project not found.</pre>;
    }

    return (
        <div className="w-full h-screen flex flex-col">
                <div className="w-full flex flex-col items-start justify-between px-4 py-2 border-b border-b-gray-200 gap-1">
                    <a onClick={() => navigate("/home")} className="text-2xl font-semibold cursor-pointer">Molrat</a>
                    <div className="flex space-x-3">
                        <FileDropdown />
                        <EditDropdown />
                        <ViewDropdown />
                        <ToolsDropdown structureList={structureList} />
                        <AddDropdown addNewTool={addNewTool} />
                    </div>
                </div>

                <div className="flex flex-grow overflow-hidden">
                    <aside className="w-64 border-r border-r-gray-200 overflow-auto">
                        <div className="flex justify-between items-center py-1 border-b border-b-gray-200  px-4">
                            <h2 className="font-semibold text-gray-700">Navigator</h2>
                            <button onClick={addFolder}><i className="fa fa-plus text-sm text-gray-700" /></button>
                        </div>
                        <div className="w-full px-4 mt-2">
                            <Tree
                                treeData={treeData}
                                setTreeData={setTreeData}
                                activeNode={activeNode}
                                setActiveNode={setActiveNode}
                                activeNodeLabel={activeNodeLabel}
                                setActiveNodeLabel={setActiveNodeLabel}
                                isRenamingId={renaming.id}
                                startRenaming={(id) => {
                                    const info = findNodeInTree(treeData, id);
                                    if (info) setRenaming({ id, originalName: info.node.name });
                                }}
                                handleRename={(id, name) => setTreeData(prev => updateName(prev, id, name))}
                                handleRenameComplete={handleRenameComplete}
                            />
                        </div>
                    </aside>

                    <main className="flex-grow flex flex-col overflow-auto">
                        <ul className="flex border-b border-b-gray-200">
                            {tabList.map(tab => (
                                <li key={tab.id}>
                                    <button
                                        onClick={() => setActiveNode(tab.id)}
                                        className={`flex items-center justify-center gap-6 border-r border-r-gray-200 text-gray-700 cursor-pointer transition relative px-4 py-1 w-full text-left ${tab.id === activeNode ? "bg-gray-100" : "hover:bg-gray-50"}`}
                                    >
                                        {tab.label}
                                        <i onClick={(e) => {
                                            e.stopPropagation(); // Prevents triggering the parent button
                                            removeTab(tab.id, e);
                                        }}
                                            className="fa-solid fa-xmark text-sm text-gray-400 hover:text-gray-500 cursor-pointer transition"
                                        ></i>
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <div className="flex-grow overflow-auto p-4">
                            {toolComponents[toolKey] || <div className="text-gray-400">Select or create a page.</div>}
                        </div>
                    </main>
                </div>
            </div>
    );
}
