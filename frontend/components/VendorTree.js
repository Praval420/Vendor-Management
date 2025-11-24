// frontend/components/VendorTree.js
"use client";
import React from "react";
import Link from "next/link";

function Node({ node }) {
  return (
    <div className="pl-4">
      <div className="flex items-center gap-3 py-1">
        <div className="text-sm font-medium text-white">{node.name} <span className="text-xs text-slate-400">({node.level})</span></div>
        <Link href={`/vendors/${node._id}`} className="text-xs text-sky-400">view</Link>
      </div>
      {node.children && node.children.length > 0 && (
        <div className="pl-4 border-l border-slate-700/50">
          {node.children.map(child => <Node key={child._id} node={child} />)}
        </div>
      )}
    </div>
  );
}

export default function VendorTree({ tree }) {
  if (!tree) return <div className="text-slate-400">No vendor selected</div>;
  return (
    <div>
      <Node node={tree} />
    </div>
  );
}
