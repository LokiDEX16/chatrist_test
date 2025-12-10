"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { FlowStatus } from "@/lib/types";

type FlowStatusToggleProps = {
  initialStatus: FlowStatus;
};

export function FlowStatusToggle({ initialStatus }: FlowStatusToggleProps) {
  const [status, setStatus] = useState<FlowStatus>(initialStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  async function handleToggle() {
    setIsUpdating(true);
    const nextStatus = status === "active" ? "paused" : "active";

    await fetch("/api/flows/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });

    setStatus(nextStatus);
    setIsUpdating(false);
  }

  return (
    <Button
      type="button"
      variant="secondary"
      onClick={handleToggle}
      disabled={isUpdating}
      aria-pressed={status === "active"}
    >
      {isUpdating ? "Updating…" : status === "active" ? "Pause flow" : "Activate flow"}
    </Button>
  );
}
