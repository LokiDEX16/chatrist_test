"use client";

import { type ReactNode } from "react";
import { WorkspaceProvider } from "@/components/dashboard/workspace-provider";
import type { Workspace } from "@/lib/types";

type ProvidersProps = {
  children: ReactNode;
  initialWorkspaces: Workspace[];
};

export function Providers({ children, initialWorkspaces }: ProvidersProps) {
  return (
    <WorkspaceProvider initialWorkspaces={initialWorkspaces}>
      {children}
    </WorkspaceProvider>
  );
}
