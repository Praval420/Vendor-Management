// frontend/app/vendors/VendorTree.js
"use client";
export default function VendorTree({ tree }) {
  if (!tree) return null;

  function renderNode(node) {
    return (
      <li key={node._id} className="mb-1">
        <div className="py-1 px-2 border rounded">{node.name}</div>
        {node.children && node.children.length > 0 && (
          <ul className="ml-4 mt-2">{node.children.map(child => renderNode(child))}</ul>
        )}
      </li>
    );
  }

  // Build nested structure from aggregation result: root + flat children
  const root = { ...tree, children: tree.children || [] };
  return (
    <div>
      <h3 className="text-lg font-semibold mb-2">Hierarchy</h3>
      <ul>{renderNode(root)}</ul>
    </div>
  );
}
