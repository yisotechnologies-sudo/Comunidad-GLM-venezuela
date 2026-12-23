import { getTiDB } from '../../../lib/tidb';

export const POST = async ({ request, cookies, redirect, locals }) => {
  const session = locals.session;
  if (!session) return redirect('/api/auth/github');

  const formData = await request.formData();
  const all = formData.get('all');
  const id = formData.get('id');

  try {
    const tidb = getTiDB();
    if (all === 'true') {
      await tidb.execute('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [session.id]);
    } else if (id) {
      await tidb.execute('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [Number(id), session.id]);
    }
  } catch (e) {
    console.error('Error marcando notificación:', e);
  }

  return redirect('/notificaciones');
};