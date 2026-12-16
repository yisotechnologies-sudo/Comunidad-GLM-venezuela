import { queryDatabase } from "../../../lib/db";
import { evaluateBadges, awardBadgeByCode } from "../../../lib/badges";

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
      const winnerUsername = formData.get("winner_username");
      await queryDatabase(
        "UPDATE challenges SET status = 'completed', winner_username = ? WHERE id = ?",
        [winnerUsername, formData.get("challenge_id")]
      );
      // Otorgar insignia de Reto Ganador al usuario
      const winnerRows = await queryDatabase("SELECT id FROM users WHERE username = ?", [winnerUsername]);
      if (winnerRows && winnerRows[0]) {
        await awardBadgeByCode(winnerRows[0].id, 'reto-ganador');
      }
    }
    else if (action === "auto_finalize_challenge") {
      const challengeId = formData.get("challenge_id");
      const topRows = await queryDatabase(`
        SELECT u.id as user_id, u.username
        FROM submissions s
        JOIN users u ON s.user_id = u.id
        LEFT JOIN challenge_votes cv ON cv.challenge_id = s.challenge_id AND cv.project_id = s.project_id
        WHERE s.challenge_id = ?
        GROUP BY s.project_id
        ORDER BY COUNT(cv.id) DESC
        LIMIT 1
      `, [challengeId]);

      if (topRows && topRows[0]) {
        await queryDatabase(
          "UPDATE challenges SET status = 'completed', winner_username = ? WHERE id = ?",
          [topRows[0].username, challengeId]
        );
        // Otorgar insignia de Reto Ganador
        await awardBadgeByCode(topRows[0].user_id, 'reto-ganador');
      }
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
      // Verificar que no sea automática
      const badgeRows = await queryDatabase("SELECT is_automatic FROM badges WHERE id = ?", [badgeId]);
      if (badgeRows && badgeRows[0] && badgeRows[0].is_automatic === 1) {
        return new Response("No se puede eliminar una insignia automática", { status: 400 });
      }
      await queryDatabase("DELETE FROM user_badges WHERE badge_id = ?", [badgeId]);
      await queryDatabase("DELETE FROM badges WHERE id = ?", [badgeId]);
    }
    else if (action === "give_badge") {
      const userId = formData.get("user_id");
      const badgeId = formData.get("badge_id");
      const existing = await queryDatabase(
        "SELECT id FROM user_badges WHERE user_id = ? AND badge_id = ?",
        [userId, badgeId]
      );
      if (!existing || existing.length === 0) {
        await queryDatabase(
          "INSERT INTO user_badges (user_id, badge_id, created_at) VALUES (?, ?, ?)",
          [userId, badgeId, now]
        );
      }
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
      const projectId = formData.get("project_id");
      await queryDatabase(
        "UPDATE projects SET status = ?, rejection_reason = ?, updated_at = ? WHERE id = ?",
        [newStatus, rejectionReason, now, projectId]
      );

      // Si fue aprobado, evaluar insignias automáticas del dueño
      if (newStatus === "approved") {
        const projectRows = await queryDatabase("SELECT user_id FROM projects WHERE id = ?", [projectId]);
        if (projectRows && projectRows[0]) {
          await evaluateBadges(projectRows[0].user_id);
        }
      }
    }
  } catch (error) {
    console.error("Error en Admin API:", error);
    return new Response("Error interno", { status: 500 });
  }

  const finalRedirect = redirectTo.includes('?')
    ? `${redirectTo}&t=${Date.now()}`
    : `${redirectTo}?t=${Date.now()}`;
  return redirect(finalRedirect);
};