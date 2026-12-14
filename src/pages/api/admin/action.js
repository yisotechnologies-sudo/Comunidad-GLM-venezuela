import { queryDatabase } from "../../../lib/db";

export const POST = async ({ request, cookies, redirect }) => {
  const cookie = cookies.get("session");
  if (!cookie) return redirect("/");
  const session = cookie.json();
  if (!session.is_admin) return new Response("No autorizado", { status: 403 });

  const formData = await request.formData();
  const action = formData.get("action");
  const now = new Date().toISOString();
  const redirectTo = formData.get("redirect_to") || "/admin";

  try {
    if (action === "create_challenge") {
      await queryDatabase(
        "INSERT INTO challenges (title, description, status, created_at) VALUES (?, ?, 'active', ?)",
        [formData.get("challenge_title"), formData.get("challenge_desc"), now]
      );
    } 
    else if (action === "complete_challenge") {
      await queryDatabase(
        "UPDATE challenges SET status = 'completed', winner_username = ? WHERE id = ?",
        [formData.get("winner_username"), formData.get("challenge_id")]
      );
    }
    else if (action === "create_badge") {
      const name = formData.get("badge_name");
      const existing = await queryDatabase("SELECT id FROM badges WHERE name = ?", [name]);
      if (existing && existing.length > 0) {
        return redirect(`${redirectTo}?error=duplicate`);
      }
      await queryDatabase(
        "INSERT INTO badges (name, description, icon, color, animation) VALUES (?, ?, ?, ?, ?)",
        [name, formData.get("badge_desc"), formData.get("badge_icon"), formData.get("badge_color"), formData.get("badge_anim")]
      );
    }
    else if (action === "delete_badge") {
      const badgeId = formData.get("badge_id");
      await queryDatabase("DELETE FROM user_badges WHERE badge_id = ?", [badgeId]);
      await queryDatabase("DELETE FROM badges WHERE id = ?", [badgeId]);
    }
    else if (action === "give_badge") {
      await queryDatabase(
        "INSERT OR IGNORE INTO user_badges (user_id, badge_id, created_at) VALUES (?, ?, ?)",
        [formData.get("user_id"), formData.get("badge_id"), now]
      );
    }
    else if (action === "remove_user_badge") {
      await queryDatabase(
        "DELETE FROM user_badges WHERE user_id = ? AND badge_id = ?",
        [formData.get("user_id"), formData.get("badge_id")]
      );
    }
    else if (action === "feature_builder") {
      const newStatus = formData.get("current_status") === "1" ? 0 : 1;
      await queryDatabase(
        "UPDATE users SET is_featured_builder = ? WHERE id = ?",
        [newStatus, formData.get("user_id")]
      );
    }
    else if (action === "delete") {
      await queryDatabase("DELETE FROM projects WHERE id = ?", [formData.get("project_id")]);
    } 
    else if (action === "approve" || action === "reject") {
      const newStatus = action === "approve" ? "approved" : "rejected";
      const rejectionReason = formData.get("rejection_reason") || null;
      await queryDatabase(
        "UPDATE projects SET status = ?, rejection_reason = ?, updated_at = ? WHERE id = ?",
        [newStatus, rejectionReason, now, formData.get("project_id")]
      );
    }
  } catch (error) {
    console.error("Error en Admin API:", error);
    return new Response("Error interno", { status: 500 });
  }

  // Añadimos un timestamp para forzar la recarga y evitar caché
  const finalRedirect = redirectTo.includes('?') 
    ? `${redirectTo}&t=${Date.now()}` 
    : `${redirectTo}?t=${Date.now()}`;
  return redirect(finalRedirect);
};