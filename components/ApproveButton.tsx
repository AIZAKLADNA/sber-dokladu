"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ApproveButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    await fetch(`/api/doklady/${id}/schvalit`, { method: "POST" });
    router.refresh();
  }

  return (
    <button className="approve-btn" onClick={handleClick} disabled={loading}>
      {loading ? "…" : "Schválit"}
    </button>
  );
}
