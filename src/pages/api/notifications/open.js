import { getTiDB } from '../../../lib/tidb';
import { queryDatabase } from '../../../lib/db';

export const GET = async ({ url, cookies, redirect, locals }) => {
  const session = locals.session;
  if (!session) return redirect('/api/auth/github');

  const id = url.searchParams.get('id');
  if (!id) return redirect('/notificaciones');

  try {
    const tidb = getTiDB();
    const rows = await tidb.execute(
      'SELECT id, user_id, actor_id, type, entity_id FROM notifications WHERE id = ? AND user_id = ?',
      [Number(id), session.id]
    );
    const n = rows[0];
    if (!n) return redirect('/notificaciones');

    await tidb.execute('UPDATE notifications SET is_read = 1 WHERE id = ?', [n.id]);

    if (n.type === 'follow') {
      const actorRows = await queryDatabase('SELECT username FROM users WHERE id = ?', [n.actor_id]);
      if (actorRows && actorRows[0]) return redirect(`/u/${actorRows[0].username}`);
      return redirect('/notificaciones');
    }

    if ((n.type === 'comment' || n.type === 'like') && n.entity_id) {
      return redirect(`/proyectos/${n.entity_id}`);
    }

    return redirect('/notificaciones');
  } catch (e) {
    console.error('Error abriendo notificación:', e);
    return redirect('/notificaciones');
  }
};