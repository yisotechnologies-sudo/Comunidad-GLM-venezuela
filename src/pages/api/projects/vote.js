import { queryDatabase } from "../../../lib/db";

export const POST = async ({ request, cookies, redirect }) => {
  const cookie = cookies.get("session");
  if (!cookie) return redirect("/");
  const session = cookie.json();

  const formData = await request.formData();
  const projectId = formData.get("project_id");
  
  // 1. Verificar si el usuario ya votó
  const existingVote = await queryDatabase(
    "SELECT * FROM project_votes WHERE project_id = ? AND user_id = ?",
    [projectId, session.id]
  );

  if (existingVote.length > 0) {
    // Si ya votó, le quitamos el voto (Toggle)
    await queryDatabase(
      "DELETE FROM project_votes WHERE project_id = ? AND user_id = ?",
      [projectId, session.id]
    );
    await queryDatabase(
      "UPDATE projects SET stars = stars - 1 WHERE id = ?",
      [projectId]
    );
  } else {
    // Si no ha votado, le sumamos el voto
    const now = new Date().toISOString();
    await queryDatabase(
      "INSERT INTO project_votes (project_id, user_id, created_at) VALUES (?, ?, ?)",
      [projectId, session.id, now]
    );
    await queryDatabase(
      "UPDATE projects SET stars = stars + 1 WHERE id = ?",
      [projectId]
    );
  }

  // Recargar la página de detalle
  return redirect(`/proyectos/${projectId}`);
};