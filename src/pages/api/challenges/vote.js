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

    const subRows = await queryDatabase(
      "SELECT user_id FROM submissions WHERE challenge_id = ? AND project_id = ?",
      [challengeId, projectId]
    );
    if (!subRows[0]) {
      return new Response("Proyecto no inscrito en este reto", { status: 400 });
    }

    if (subRows[0].user_id === session.id) {
      return new Response("No puedes votar por tu propio proyecto", { status: 403 });
    }

    const existing = await queryDatabase(
      "SELECT id, project_id FROM challenge_votes WHERE challenge_id = ? AND user_id = ?",
      [challengeId, session.id]
    );

    if (existing && existing.length > 0) {
      if (existing[0].project_id === Number(projectId)) {
        await queryDatabase("DELETE FROM challenge_votes WHERE id = ?", [existing[0].id]);
      } else {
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
  } catch (error) {
    console.error("Error al votar:", error);
    return new Response("Error interno", { status: 500 });
  }

  return redirect(`/retos/${challengeId}`);
};