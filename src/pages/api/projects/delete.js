import { queryDatabase } from "../../../lib/db";

export const POST = async ({ request, cookies, redirect }) => {
  const cookie = cookies.get("session");
  if (!cookie) return redirect("/");
  const session = cookie.json();

  const formData = await request.formData();
  const projectId = formData.get("project_id");

  try {
    const projectRows = await queryDatabase("SELECT user_id FROM projects WHERE id = ?", [projectId]);
    if (!projectRows[0]) return redirect("/dashboard");
    if (projectRows[0].user_id !== session.id) return redirect("/dashboard");

    // Borrar registros relacionados primero (para evitar huérfanos si el FK cascade no aplica)
    await queryDatabase("DELETE FROM project_votes WHERE project_id = ?", [projectId]);
    await queryDatabase("DELETE FROM challenge_votes WHERE project_id = ?", [projectId]);
    await queryDatabase("DELETE FROM submissions WHERE project_id = ?", [projectId]);
    await queryDatabase("DELETE FROM projects WHERE id = ?", [projectId]);
  } catch (error) {
    console.error("Error borrando proyecto:", error);
    return redirect("/dashboard?error=delete_failed");
  }

  return redirect("/dashboard?success=deleted");
};