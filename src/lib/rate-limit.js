import { queryDatabase } from "./db";

/**
 * Rate limit simple por usuario + acción usando D1.
 * @param {number} userId
 * @param {string} action - ej: 'comment', 'follow', 'like'
 * @param {number} maxPerWindow - máximo de acciones permitidas por ventana
 * @param {number} windowMs - duración de la ventana en ms
 * @returns {Promise<boolean>} true si está permitido, false si superó el límite
 */
export async function checkRateLimit(userId, action, maxPerWindow = 10, windowMs = 60000) {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs).toISOString();

  try {
    const existing = await queryDatabase(
      "SELECT count, reset_at FROM rate_limits WHERE user_id = ? AND action = ?",
      [userId, action]
    );

    if (!existing || existing.length === 0) {
      await queryDatabase(
        "INSERT INTO rate_limits (user_id, action, count, reset_at) VALUES (?, ?, 1, ?)",
        [userId, action, resetAt]
      );
      return true;
    }

    const row = existing[0];
    if (new Date(row.reset_at) < now) {
      await queryDatabase(
        "UPDATE rate_limits SET count = 1, reset_at = ? WHERE user_id = ? AND action = ?",
        [resetAt, userId, action]
      );
      return true;
    }

    if (row.count >= maxPerWindow) return false;

    await queryDatabase(
      "UPDATE rate_limits SET count = count + 1 WHERE user_id = ? AND action = ?",
      [userId, action]
    );
    return true;
  } catch (e) {
    console.error("Rate limit error:", e);
    return true; // fail-open: no bloqueamos por errores internos
  }
}