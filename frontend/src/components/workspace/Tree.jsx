import { useState, useEffect } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { MoleculesIcon, GridIcon, ThreeDViewIcon } from "@hugeicons/core-free-icons";

const invalidCharsRegex = /[\\/?:]/;

function Tree({
  treeData,
  setTreeData,
  activeNode,
  setActiveNode,
  activeNodeLabel,
  setActiveNodeLabel,
  isRenamingId,
  startRenaming,
  handleRename,
  handleRenameComplete
}) {
  const [openNodes, setOpenNodes] = useState(new Set());
  const [dragOverNode, setDragOverNode] = useState(null);
  const [contextMenu, setContextMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    node: null,
  });

  const toggleNode = (nodeId) => {
    setOpenNodes((prev) => {
      const next = new Set(prev);
      next.has(nodeId) ? next.delete(nodeId) : next.add(nodeId);
      return next;
    });
  };

  const cloneTree = (node) => ({
    ...node,
    children: node.children?.map(cloneTree),
  });

  const findNode = (node, targetId, parent = null, path = []) => {
    if (node.id === targetId) return { node, parent, path };
    if (node.children) {
      for (let i = 0; i < node.children.length; i++) {
        const result = findNode(node.children[i], targetId, node, [...path, i]);
        if (result) return result;
      }
    }
    return null;
  };

  const moveNode = (draggedId, targetId) => {
    if (draggedId === targetId) return;

    const newTree = cloneTree(treeData);
    const draggedInfo = findNode(newTree, draggedId);
    const targetInfo = findNode(newTree, targetId);

    if (!draggedInfo || !targetInfo) return;
    if (findNode(draggedInfo.node, targetId)) return;

    // Only allow dropping into folders
    const effectiveTarget =
      targetInfo.node.type === "folder" ? targetInfo.node : targetInfo.parent;

    if (!effectiveTarget?.children) return;

    // Remove from old parent (handles both root and nested nodes)
    const oldParent = draggedInfo.parent || { children: newTree.children };
    oldParent.children = oldParent.children.filter(
      (child) => child.id !== draggedId
    );

    // Add to new parent
    effectiveTarget.children.push(draggedInfo.node);
    setTreeData(newTree);
  };

  const handleDragStart = (e, nodeId) => {
    e.dataTransfer.setData("text/plain", nodeId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, nodeId) => {
    e.preventDefault();
    setDragOverNode(nodeId);
    e.dataTransfer.dropEffect = "move";
  };

  const handleDragLeave = () => {
    setDragOverNode(null);
  };

  const handleDrop = (e, targetId) => {
    e.preventDefault();
    setDragOverNode(null);
    const draggedId = e.dataTransfer.getData("text/plain");
    moveNode(draggedId, targetId);
  };

  const handleContextMenu = (e, node) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();

    setContextMenu({
      visible: true,
      x: rect.right,  // Right edge of the node
      y: rect.bottom, // Bottom edge of the node
      node,
    });
  };

  // Hide context menu on any global click
  useEffect(() => {
    const handleClick = () => {
      if (contextMenu.visible) {
        setContextMenu({ ...contextMenu, visible: false, node: null });
      }
    };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [contextMenu]);

  return (
    <div className="text-sm relative">
      <TreeNode
        node={treeData}
        openNodes={openNodes}
        toggleNode={toggleNode}
        activeNode={activeNode}
        setActiveNode={setActiveNode}
        activeNodeLabel={activeNodeLabel}
        setActiveNodeLabel={setActiveNodeLabel}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        dragOverNode={dragOverNode}
        depth={0}
        isRenamingId={isRenamingId}
        startRenaming={startRenaming}
        handleRename={handleRename}
        handleRenameComplete={handleRenameComplete}
        onContextMenu={handleContextMenu}  // Pass down context menu handler
      />

      {/* Context Menu */}
      {contextMenu.visible && (
        <div
          className="fixed bg-white border border-gray-300 rounded shadow z-50"
          style={{
            top: contextMenu.y - 15,
            left: contextMenu.x - 30,
            transform: 'translate(0%, 0)' // Pull left to prevent overflow
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <ul className="w-[200px]">
            <li
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => {
                startRenaming(contextMenu.node.id);
                setContextMenu({ ...contextMenu, visible: false });
              }}
            >
              Rename
            </li>
            <li
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => {
                // Replace this alert with your actual delete logic.
                alert(`Delete ${contextMenu.node.name}`);
                setContextMenu({ ...contextMenu, visible: false });
              }}
            >
              Delete
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

function TreeNode({
  node,
  openNodes,
  toggleNode,
  activeNode,
  setActiveNode,
  activeNodeLabel,
  setActiveNodeLabel,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  dragOverNode,
  depth = 0,
  isRenamingId,
  startRenaming,
  handleRename,
  handleRenameComplete,
  onContextMenu, // receive context menu handler from parent
}) {
  const isFolder = node.type === "folder";
  const isFile = node.type === "file";
  const hasChildren = isFolder && node.children && node.children.length > 0;
  const isOpen = openNodes.has(node.id);
  const isActive = activeNode === node.id;
  const isBeingRenamed = isRenamingId === node.id;

  const handleClick = () => {
    if (isFolder) {
      toggleNode(node.id);
    }
    if (isFile) {
      setActiveNode(node.id);
      setActiveNodeLabel(node.name);
    }
  };

  const handleNodeDragStart = (e) => {
    e.dataTransfer.setData("text/plain", node.id);
    e.stopPropagation();
    onDragStart(e, node.id);
  };

  const handleNodeDragOver = (e) => {
    if (isFolder) {
      e.preventDefault();
      onDragOver(e, node.id);
    }
  };

  const handleNodeDrop = (e) => {
    e.preventDefault();
    onDrop(e, node.id);
  };

  const handleDoubleClick = () => {
    if (isFolder) {
      startRenaming(node.id);
    }
  };

  function getFileIcon(node) {
    switch (node.fileType) {
      case "tool":
        return <i className="mr-2 text-gray-600 fa-solid fa-wrench" />;
      case "text":
        return <i className="mr-2 text-gray-600 fa-regular fa-file-alt" />;
      case "mol":
        return (
          <i className="mr-2">
            <HugeiconsIcon size={14} icon={MoleculesIcon} color="black" />
          </i>
        );
      case "batch":
        return (
          <i className="mr-2">
            <HugeiconsIcon size={14} icon={GridIcon} color="black" />
          </i>
        );
      case "visualization":
          return (
            <i className="mr-2">
              <HugeiconsIcon size={14} icon={ThreeDViewIcon} color="black" />
            </i>
          );
      case "visual":
        return <i className="mr-2 text-gray-600 fa-regular fa-image" />;
      case "gen":
        return <i className="mr-2 text-gray-600 fa-solid fa-wand-sparkles" />;
      case "opt":
        return <i className="mr-2 text-gray-600 fa-solid fa-gear" />;
      default:
        return <i className="mr-2 text-gray-600 fa-regular fa-file" />;
    }
  }

  return (
    <div className="tree-node">
      <div
        className={`flex gap-2 items-center min-h-8 py-1 px-2 rounded-md select-none cursor-pointer transition-all duration-200 ${isActive ? "bg-blue-100" : "hover:bg-gray-100"
          } ${dragOverNode === node.id ? "bg-gray-100" : ""}`}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        draggable
        onDragStart={handleNodeDragStart}
        onDragOver={handleNodeDragOver}
        onDragLeave={onDragLeave}
        onDrop={handleNodeDrop}
        onContextMenu={(e) => onContextMenu(e, node)}  // show context menu on right-click
      >
        {isFolder ? (
          <i
            className={`fa-solid text-gray-600 ${isOpen ? "fa-folder-open" : "fa-folder"
              }`}
          />
        ) : (
          getFileIcon(node)
        )}

        {isBeingRenamed ? (
          <input
            type="text"
            className="flex-grow w-0 bg-transparent outline outline-gray-700"
            value={node.name}
            onChange={(e) => {
              const newValue = e.target.value.replace(invalidCharsRegex, "");
              handleRename(node.id, newValue);
            }}
            onBlur={() => handleRenameComplete(node.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRenameComplete(node.id);
              if (e.key === "Escape") {
                // Optionally, reset to original name here.
                handleRename(node.id, node.name);
                handleRenameComplete(node.id);
              }
            }}
            autoFocus
          />
        ) : (
          <span className="flex-1 truncate">{node.name}</span>
        )}
      </div>

      {isFolder && isOpen && (
        <div className="ml-4 pl-2 border-l-2 border-gray-200">
          {hasChildren &&
            node.children.map((child) => (
              <TreeNode
                key={child.id}
                node={child}
                openNodes={openNodes}
                toggleNode={toggleNode}
                activeNode={activeNode}
                setActiveNode={setActiveNode}
                activeNodeLabel={activeNodeLabel}
                setActiveNodeLabel={setActiveNodeLabel}
                onDragStart={onDragStart}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                dragOverNode={dragOverNode}
                depth={depth + 1}
                isRenamingId={isRenamingId}
                startRenaming={startRenaming}
                handleRename={handleRename}
                handleRenameComplete={handleRenameComplete}
                onContextMenu={onContextMenu}
              />
            ))}
        </div>
      )}
    </div>
  );
}

export default Tree;
