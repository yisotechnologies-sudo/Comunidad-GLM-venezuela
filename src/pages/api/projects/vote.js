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
  const projectId = formData.get("project_id");

  if (!projectId) {
    if (wantsJson) {
      return new Response(JSON.stringify({ success: false, error: "missing_project_id" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect("/proyectos");
  }

  try {
    const existing = await queryDatabase(
      "SELECT id FROM project_votes WHERE project_id = ? AND user_id = ?",
      [projectId, session.id]
    );

    let voted = false;
    if (existing && existing.length > 0) {
      await queryDatabase("DELETE FROM project_votes WHERE project_id = ? AND user_id = ?", [projectId, session.id]);
      await queryDatabase("UPDATE projects SET stars = stars - 1 WHERE id = ?", [projectId]);
      voted = false;
    } else {
      await queryDatabase(
        "INSERT INTO project_votes (project_id, user_id, created_at) VALUES (?, ?, ?)",
        [projectId, session.id, new Date().toISOString()]
      );
      await queryDatabase("UPDATE projects SET stars = stars + 1 WHERE id = ?", [projectId]);
      voted = true;
    }

    const rows = await queryDatabase("SELECT stars FROM projects WHERE id = ?", [projectId]);
    const stars = rows[0]?.stars || 0;

    if (wantsJson) {
      return new Response(JSON.stringify({ success: true, voted, stars }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect(`/proyectos/${projectId}`);
  } catch (error) {
    console.error("Error votando:", error);
    if (wantsJson) {
      return new Response(JSON.stringify({ success: false, error: "internal" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
    return redirect(`/proyectos/${projectId}`);
  }
};