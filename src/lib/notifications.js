// src/lib/notifications.js

export async function createNotification(tidb, { userId, actorId, type, entityId = null, message }) {
  try {
    // Dedupe para follow y like — no repetir si ya hay una igual en las últimas 24h
    if (type === "follow" || type === "like") {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const existing = await tidb.execute(
        "SELECT id FROM notifications WHERE user_id = ? AND actor_id = ? AND type = ? AND created_at > ?",
        [userId, actorId, type, since]
      );
      if (existing && existing.length > 0) return;
    }

    await tidb.execute(
      "INSERT INTO notifications (user_id, actor_id, type, entity_id, message) VALUES (?, ?, ?, ?, ?)",
      [userId, actorId, type, entityId, message]
    );
  } catch (e) {
    console.error("Error creando notificación:", e);
  }
}

export async function getUnreadCount(tidb, userId) {
  try {
    const rows = await tidb.execute(
      'SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND is_read = 0',
      [userId]
    );
    return rows[0]?.c || 0;
  } catch (e) {
    console.error('Error contando notificaciones:', e);
    return 0;
  }
}

export async function getRecentNotifications(tidb, userId, limit = 50) {
  try {
    const rows = await tidb.execute(
      `SELECT id, user_id, actor_id, type, entity_id, message, is_read, created_at
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ${Number(limit)}`,
      [userId]
    );
    return rows || [];
  } catch (e) {
    console.error('Error leyendo notificaciones:', e);
    return [];
  }
}

export async function markRead(tidb, notificationId, userId) {
  await tidb.execute(
    'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
    [Number(notificationId), userId]
  );
}

export async function markAllRead(tidb, userId) {
  await tidb.execute(
    'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
    [userId]
  );
}