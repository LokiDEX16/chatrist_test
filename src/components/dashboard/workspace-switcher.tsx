"use client";

import { useId } from "react";
import { useWorkspace } from "@/components/dashboard/workspace-provider";

export function WorkspaceSwitcher() {
  const { workspaces, activeWorkspace, setActiveWorkspace } = useWorkspace();
  const selectId = useId();

  if (!workspaces.length || !activeWorkspace) {
    return (
      <div className="text-sm font-medium text-white/70">
        No workspace yet
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor={selectId}
        className="flex flex-col text-xs font-medium uppercase tracking-[0.4em] text-white/50"
      >
        Workspace
        <select
          id={selectId}
          value={activeWorkspace.id}
          onChange={(event) => setActiveWorkspace(event.target.value)}
          className="mt-2 w-64 rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow focus:border-white/40 focus:outline-none"
        >
          {workspaces.map((workspace) => (
            <option key={workspace.id} value={workspace.id}>
              {workspace.name} • {workspace.memberCount} members
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
