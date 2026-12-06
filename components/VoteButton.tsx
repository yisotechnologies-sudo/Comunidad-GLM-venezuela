"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Botón de voto para inscripciones de desafíos. Si el usuario no ha iniciado
 * sesión lo lleva al flujo OAuth; si ya tiene sesión, alterna su voto vía
 * POST /api/votes y actualiza el contador con la respuesta.
 */
export default function VoteButton({
  submissionId,
  initialVotes,
  initiallyVoted,
  authenticated,
}: {
  submissionId: number;
  initialVotes: number;
  initiallyVoted: boolean;
  authenticated: boolean;
}) {
  const router = useRouter();
  const [votes, setVotes] = useState(initialVotes);
  const [voted, setVoted] = useState(initiallyVoted);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!authenticated) {
      router.push("/api/auth/github");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId }),
      });
      const data = (await res.json()) as { voted?: boolean; votes?: number; error?: string };
      if (res.ok && typeof data.votes === "number") {
        setVotes(data.votes);
        setVoted(data.voted === true);
      } else if (res.status === 401) {
        router.push("/api/auth/github");
      }
    } catch {
      // Error de red: el botón queda en su estado anterior.
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      className={`glm-vote-btn${voted ? " voted" : ""}`}
      onClick={toggle}
      disabled={loading}
      aria-pressed={voted}
      title={voted ? "Quitar mi voto" : "Votar esta inscripción"}
    >
      <i className={`bi ${voted ? "bi-hand-thumbs-up-fill" : "bi-hand-thumbs-up"}`} aria-hidden="true" />
      {votes}
    </button>
  );
}
