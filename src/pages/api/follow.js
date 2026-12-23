import { getTiDB } from '../../lib/tidb';
import { createNotification } from '../../lib/notifications';
import { queryDatabase } from '../../lib/db';

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export const POST = async ({ request, cookies, locals }) => {
  const session = locals.session;
  if (!session) return json({ success: false, error: 'not_authenticated' }, 401);

  const formData = await request.formData();
  const targetId = Number(formData.get('target_id'));

  if (!targetId || Number.isNaN(targetId)) {
    return json({ success: false, error: 'invalid_target' }, 400);
  }
  if (targetId === session.id) {
    return json({ success: false, error: 'cannot_follow_self' }, 400);
  }

  // Confirmar que el usuario existe en D1
  try {
    const rows = await queryDatabase('SELECT id FROM users WHERE id = ?', [targetId]);
    if (!rows || !rows[0]) return json({ success: false, error: 'user_not_found' }, 404);
  } catch (e) {
    console.error('D1 error comprobando usuario:', e);
    return json({ success: false, error: 'internal' }, 500);
  }

  try {
    const tidb = getTiDB();
    const existing = await tidb.execute(
      'SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?',
      [session.id, targetId]
    );

    let following;
    if (existing.length > 0) {
      await tidb.execute(
        'DELETE FROM follows WHERE follower_id = ? AND followed_id = ?',
        [session.id, targetId]
      );
      following = false;
    } else {
      await tidb.execute(
        'INSERT INTO follows (follower_id, followed_id) VALUES (?, ?)',
        [session.id, targetId]
      );
      following = true;
      await createNotification(tidb, {
        userId: targetId,
        actorId: session.id,
        type: 'follow',
        entityId: null,
        message: `@${session.username} te empezó a seguir`
      });
    }

    const countRows = await tidb.execute(
      'SELECT COUNT(*) as c FROM follows WHERE followed_id = ?',
      [targetId]
    );

    return json({
      success: true,
      following,
      followers_count: countRows[0]?.c || 0
    }, 200);
  } catch (e) {
    console.error('TiDB error en follow:', e);
    return json({ success: false, error: 'internal' }, 500);
  }
};