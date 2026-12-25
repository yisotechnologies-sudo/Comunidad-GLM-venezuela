import { queryDatabase } from "../../../lib/db";

export const POST = async ({ request, cookies, redirect, locals }) => {
  const wantsJson = (request.headers.get("accept") || "").includes("application/json");

  const session = locals.session;
  if (!session) {
    if (wantsJson) {
      return new Response(JSON.stringify({ success: false, error: "not_authenticated" }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect("/api/auth/github");
  }

  const formData = await request.formData();
  const projectId = Number(formData.get("project_id"));

  if (!projectId || Number.isNaN(projectId)) {
    if (wantsJson) {
      return new Response(JSON.stringify({ success: false, error: "missing_project_id" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect("/proyectos");
  }

  try {
    const projectRows = await queryDatabase(
      "SELECT user_id, status FROM projects WHERE id = ?",
      [projectId]
    );
    const project = projectRows?.[0];

    if (!project) {
      if (wantsJson) return jsonErr(404, "project_not_found");
      return redirect("/proyectos");
    }
    if (project.status !== "approved") {
      if (wantsJson) return jsonErr(400, "project_not_approved");
      return redirect("/proyectos");
    }
    if (project.user_id === session.id) {
      if (wantsJson) return jsonErr(403, "cannot_vote_own");
      return redirect(`/proyectos/${projectId}`);
    }

    // Toggle robusto: intenta INSERT; si el UNIQUE constraint salta, entonces ya existía → DELETE
    let voted;
    try {
      await queryDatabase(
        "INSERT INTO project_votes (project_id, user_id, created_at) VALUES (?, ?, ?)",
        [projectId, session.id, new Date().toISOString()]
      );
      voted = true;
    } catch (e) {
      await queryDatabase(
        "DELETE FROM project_votes WHERE project_id = ? AND user_id = ?",
        [projectId, session.id]
      );
      voted = false;
    }

    // Recalcular stars desde la verdad (idempotente ante concurrencia)
    await queryDatabase(
      "UPDATE projects SET stars = (SELECT COUNT(*) FROM project_votes WHERE project_id = ?) WHERE id = ?",
      [projectId, projectId]
    );

    const starsRows = await queryDatabase("SELECT stars FROM projects WHERE id = ?", [projectId]);
    const stars = starsRows?.[0]?.stars ?? 0;

    if (wantsJson) {
      return new Response(JSON.stringify({ success: true, voted, stars }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect(`/proyectos/${projectId}`);
  } catch (error) {
    console.error("Error votando:", error);
    if (wantsJson) return jsonErr(500, "internal");
    return redirect(`/proyectos/${projectId}`);
  }
};

function jsonErr(status, error) {
  return new Response(JSON.stringify({ success: false, error }), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}