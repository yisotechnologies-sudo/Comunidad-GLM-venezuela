import { queryDatabase } from "../../../lib/db";

export const POST = async ({ request, cookies, redirect }) => {
  const cookie = cookies.get("session");
  if (!cookie) return redirect("/api/auth/github");
  const session = cookie.json();

  const formData = await request.formData();
  const challengeId = formData.get("challenge_id");
  const projectId = formData.get("project_id");

  try {
    const chRows = await queryDatabase("SELECT status FROM challenges WHERE id = ?", [challengeId]);
    if (!chRows[0] || chRows[0].status !== 'active') {
      return new Response("El reto no está activo", { status: 400 });
    }

    const pRows = await queryDatabase(
      "SELECT * FROM projects WHERE id = ? AND user_id = ? AND status = 'approved'",
      [projectId, session.id]
    );
    if (!pRows[0]) {
      return new Response("Proyecto no elegible", { status: 400 });
    }

    const existing = await queryDatabase(
      "SELECT id FROM submissions WHERE challenge_id = ? AND project_id = ?",
      [challengeId, projectId]
    );
    if (existing && existing.length > 0) {
      return redirect(`/retos/${challengeId}`);
    }

    const now = new Date().toISOString();
    await queryDatabase(
      "INSERT INTO submissions (challenge_id, project_id, user_id, created_at) VALUES (?, ?, ?, ?)",
      [challengeId, projectId, session.id, now]
    );
  } catch (error) {
    console.error("Error al inscribir:", error);
    return new Response("Error interno", { status: 500 });
  }

  return redirect(`/retos/${challengeId}`);
};