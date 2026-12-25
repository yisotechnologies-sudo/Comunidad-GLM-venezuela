import { getTiDB } from '../../lib/tidb';
import { createNotification } from '../../lib/notifications';
import { queryDatabase } from '../../lib/db';
import { checkRateLimit } from '../../lib/rate-limit';

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

const MAX_LENGTH = 500;

export const POST = async ({ request, cookies, locals }) => {
  const session = locals.session;
  if (!session) return json({ success: false, error: 'not_authenticated' }, 401);

  const formData = await request.formData();
  const projectId = Number(formData.get('project_id'));
  const content = (formData.get('content') || '').toString().trim();

  if (!projectId || Number.isNaN(projectId)) {
    return json({ success: false, error: 'invalid_project' }, 400);
  }
  if (content.length < 3) {
    return json({ success: false, error: 'too_short' }, 400);
  }
  if (content.length > MAX_LENGTH) {
    return json({ success: false, error: 'too_long' }, 400);
  }

  // Rate limit: máx 10 comentarios por minuto
  const allowed = await checkRateLimit(session.id, 'comment', 10, 60000);
  if (!allowed) {
    return json({ success: false, error: 'rate_limited' }, 429);
  }

  let projectOwnerId = null;
  try {
    const rows = await queryDatabase(
      'SELECT user_id, status FROM projects WHERE id = ?',
      [projectId]
    );
    if (!rows || !rows[0]) return json({ success: false, error: 'project_not_found' }, 404);
    if (rows[0].status !== 'approved') {
      return json({ success: false, error: 'project_not_approved' }, 400);
    }
    projectOwnerId = rows[0].user_id;
  } catch (e) {
    console.error('D1 error comprobando proyecto:', e);
    return json({ success: false, error: 'internal' }, 500);
  }

  try {
    const tidb = getTiDB();
    await tidb.execute(
      'INSERT INTO comments (project_id, user_id, content) VALUES (?, ?, ?)',
      [projectId, session.id, content]
    );

    if (projectOwnerId && projectOwnerId !== session.id) {
      await createNotification(tidb, {
        userId: projectOwnerId,
        actorId: session.id,
        type: 'comment',
        entityId: projectId,
        message: `@${session.username} comentó en tu proyecto`
      });
    }

    return json({ success: true }, 200);
  } catch (e) {
    console.error('TiDB error creando comentario:', e);
    return json({ success: false, error: 'internal' }, 500);
  }
};