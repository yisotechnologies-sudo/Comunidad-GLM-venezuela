import { getTiDB } from '../../../lib/tidb';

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
  const commentId = Number(formData.get('id'));

  if (!commentId || Number.isNaN(commentId)) {
    return json({ success: false, error: 'invalid_id' }, 400);
  }

  try {
    const tidb = getTiDB();
    const rows = await tidb.execute(
      'SELECT user_id FROM comments WHERE id = ?',
      [commentId]
    );
    if (!rows || rows.length === 0) {
      return json({ success: false, error: 'not_found' }, 404);
    }
    const isOwner = rows[0].user_id === session.id;
    if (!isOwner && !session.is_admin) {
      return json({ success: false, error: 'forbidden' }, 403);
    }

    await tidb.execute('DELETE FROM comments WHERE id = ?', [commentId]);
    return json({ success: true }, 200);
  } catch (e) {
    console.error('TiDB error borrando comentario:', e);
    return json({ success: false, error: 'internal' }, 500);
  }
};