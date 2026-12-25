import { queryDatabase } from "../../../lib/db";
import { evaluateBadges, awardBadgeByCode } from "../../../lib/badges";

function buildRedirect(path, { success, error }) {
  // Solo rutas internas (evita open redirect)
  const safePath = (typeof path === "string" && path.startsWith("/") && !path.startsWith("//"))
    ? path
    : "/admin";

  const [basePath, existingQuery] = safePath.split("?");
  const params = new URLSearchParams(existingQuery || "");
  params.delete("success");
  params.delete("error");
  if (success) params.set("success", success);
  if (error) params.set("error", error);
  params.set("t", Date.now().toString());
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export const POST = async ({ request, cookies, redirect, locals }) => {
  const session = locals.session;
  if (!session) return redirect("/");
  if (!session.is_admin) return new Response("No autorizado", { status: 403 });

  const formData = await request.formData();
  const action = formData.get("action");
  const now = new Date().toISOString();
  const redirectTo = formData.get("redirect_to") || "/admin";

  let success = null;
  let error = null;

  try {
    if (action === "create_challenge") {
      const endsAtRaw = formData.get("challenge_ends_at");
      let endsAt = null;
      if (endsAtRaw && endsAtRaw.toString().trim()) {
        try {
          endsAt = new Date(endsAtRaw.toString()).toISOString();
        } catch {
          endsAt = null;
        }
      }
      await queryDatabase(
        "INSERT INTO challenges (title, description, status, created_at, ends_at) VALUES (?, ?, 'active', ?, ?)",
        [formData.get("challenge_title"), formData.get("challenge_desc"), now, endsAt]
      );
      success = "challenge_created";
    }
    else if (action === "complete_challenge") {
      const winnerUsername = formData.get("winner_username");
      await queryDatabase(
        "UPDATE challenges SET status = 'completed', winner_username = ?, completed_at = ? WHERE id = ?",
        [winnerUsername, now, formData.get("challenge_id")]
      );
      const winnerRows = await queryDatabase("SELECT id FROM users WHERE username = ?", [winnerUsername]);
      if (winnerRows && winnerRows[0]) {
        await awardBadgeByCode(winnerRows[0].id, "reto-ganador");
      }
      success = "challenge_completed";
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
          "UPDATE challenges SET status = 'completed', winner_username = ?, completed_at = ? WHERE id = ?",
          [topRows[0].username, now, challengeId]
        );
        await awardBadgeByCode(topRows[0].user_id, "reto-ganador");
        success = "challenge_completed";
      } else {
        error = "no_submissions";
      }
    }
    else if (action === "create_badge") {
      const name = formData.get("badge_name");
      const existing = await queryDatabase("SELECT id FROM badges WHERE name = ?", [name]);
      if (existing && existing.length > 0) {
        error = "duplicate";
      } else {
        await queryDatabase(
          "INSERT INTO badges (name, description, icon, color, animation) VALUES (?, ?, ?, ?, ?)",
          [name, formData.get("badge_desc"), formData.get("badge_icon"), formData.get("badge_color"), formData.get("badge_anim")]
        );
        success = "badge_created";
      }
    }
    else if (action === "delete_badge") {
      const badgeId = formData.get("badge_id");
      const badgeRows = await queryDatabase("SELECT is_automatic FROM badges WHERE id = ?", [badgeId]);
      if (badgeRows && badgeRows[0] && badgeRows[0].is_automatic === 1) {
        error = "badge_not_auto";
      } else {
        await queryDatabase("DELETE FROM user_badges WHERE badge_id = ?", [badgeId]);
        await queryDatabase("DELETE FROM badges WHERE id = ?", [badgeId]);
        success = "badge_deleted";
      }
    }
    else if (action === "give_badge") {
      const userId = formData.get("user_id");
      const badgeId = formData.get("badge_id");
      const existing = await queryDatabase(
        "SELECT id FROM user_badges WHERE user_id = ? AND badge_id = ?",
        [userId, badgeId]
      );
      if (existing && existing.length > 0) {
        error = "badge_already_given";
      } else {
        await queryDatabase(
          "INSERT INTO user_badges (user_id, badge_id, created_at) VALUES (?, ?, ?)",
          [userId, badgeId, now]
        );
        success = "badge_given";
      }
    }
    else if (action === "remove_user_badge") {
      await queryDatabase(
        "DELETE FROM user_badges WHERE user_id = ? AND badge_id = ?",
        [formData.get("user_id"), formData.get("badge_id")]
      );
      success = "badge_removed";
    }
    else if (action === "feature_builder") {
      const newStatus = formData.get("current_status") === "1" ? 0 : 1;
      await queryDatabase(
        "UPDATE users SET is_featured_builder = ? WHERE id = ?",
        [newStatus, formData.get("user_id")]
      );
      success = newStatus === 1 ? "builder_featured" : "builder_unfeatured";
    }
    else if (action === "delete") {
      await queryDatabase("DELETE FROM projects WHERE id = ?", [formData.get("project_id")]);
      success = "project_deleted";
    }
    else if (action === "approve" || action === "reject") {
      const newStatus = action === "approve" ? "approved" : "rejected";
      const rejectionReason = formData.get("rejection_reason") || null;
      const projectId = formData.get("project_id");
      await queryDatabase(
        "UPDATE projects SET status = ?, rejection_reason = ?, updated_at = ? WHERE id = ?",
        [newStatus, rejectionReason, now, projectId]
      );

      if (newStatus === "approved") {
        const projectRows = await queryDatabase("SELECT user_id FROM projects WHERE id = ?", [projectId]);
        if (projectRows && projectRows[0]) {
          await evaluateBadges(projectRows[0].user_id);
        }
        success = "project_approved";
      } else {
        success = "project_rejected";
      }
    }
  } catch (err) {
    console.error("Error en Admin API:", err);
    error = "internal";
  }

  return redirect(buildRedirect(redirectTo, { success, error }));
};