import { queryDatabase } from "../../../lib/db";

export const POST = async ({ request, cookies, redirect }) => {
  const wantsJson = (request.headers.get("accept") || "").includes("application/json");

  const cookie = cookies.get("session");
  if (!cookie) {
    if (wantsJson) {
      return new Response(JSON.stringify({ success: false, error: "not_authenticated" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect("/api/auth/github");
  }
  const session = cookie.json();

  const formData = await request.formData();
  const challengeId = formData.get("challenge_id");
  const projectId = formData.get("project_id");

  if (!challengeId || !projectId) {
    if (wantsJson) {
      return new Response(JSON.stringify({ success: false, error: "missing_params" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect("/retos");
  }

  try {
    const chRows = await queryDatabase("SELECT status FROM challenges WHERE id = ?", [challengeId]);
    if (!chRows[0] || chRows[0].status !== 'active') {
      if (wantsJson) {
        return new Response(JSON.stringify({ success: false, error: "challenge_not_active" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      return redirect(`/retos/${challengeId}?error=challenge_not_active`);
    }

    const subRows = await queryDatabase(
      "SELECT user_id FROM submissions WHERE challenge_id = ? AND project_id = ?",
      [challengeId, projectId]
    );
    if (!subRows[0]) {
      if (wantsJson) {
        return new Response(JSON.stringify({ success: false, error: "project_not_submitted" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      return redirect(`/retos/${challengeId}?error=project_not_submitted`);
    }

    if (subRows[0].user_id === session.id) {
      if (wantsJson) {
        return new Response(JSON.stringify({ success: false, error: "own_project" }), {
          status: 403,
          headers: { "Content-Type": "application/json" }
        });
      }
      return redirect(`/retos/${challengeId}?error=own_project`);
    }

    const existing = await queryDatabase(
      "SELECT id, project_id FROM challenge_votes WHERE challenge_id = ? AND user_id = ?",
      [challengeId, session.id]
    );

    if (existing && existing.length > 0) {
      if (existing[0].project_id === Number(projectId)) {
        // Mismo proyecto: quitar voto
        await queryDatabase("DELETE FROM challenge_votes WHERE id = ?", [existing[0].id]);
      } else {
        // Cambiar voto a otro proyecto
        await queryDatabase(
          "UPDATE challenge_votes SET project_id = ?, created_at = ? WHERE id = ?",
          [projectId, new Date().toISOString(), existing[0].id]
        );
      }
    } else {
      await queryDatabase(
        "INSERT INTO challenge_votes (challenge_id, project_id, user_id, created_at) VALUES (?, ?, ?, ?)",
        [challengeId, projectId, session.id, new Date().toISOString()]
      );
    }

    if (wantsJson) {
      // Estado actualizado
      const myVoteRows = await queryDatabase(
        "SELECT project_id FROM challenge_votes WHERE challenge_id = ? AND user_id = ?",
        [challengeId, session.id]
      );
      const myVote = myVoteRows[0]?.project_id || null;

      const allVotes = await queryDatabase(
        "SELECT project_id, COUNT(*) as c FROM challenge_votes WHERE challenge_id = ? GROUP BY project_id",
        [challengeId]
      );
      const votesByProject = {};
      allVotes.forEach(v => { votesByProject[v.project_id] = v.c; });

      return new Response(JSON.stringify({
        success: true,
        my_vote: myVote,
        votes_by_project: votesByProject
      }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect(`/retos/${challengeId}`);
  } catch (error) {
    console.error("Error al votar:", error);
    if (wantsJson) {
      return new Response(JSON.stringify({ success: false, error: "internal" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect(`/retos/${challengeId}?error=vote_failed`);
  }
};