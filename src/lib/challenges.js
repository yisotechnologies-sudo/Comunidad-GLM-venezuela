// src/lib/challenges.js
import { queryDatabase } from './db';
import { awardBadgeByCode } from './badges';

/**
 * Finaliza automáticamente todos los retos activos cuyo ends_at ya pasó.
 * Se llama "lazy finalization": no usamos cron, sino que aprovechamos
 * cada carga de página para hacer la limpieza.
 */
export async function finalizeExpiredChallenges() {
  try {
    const now = new Date().toISOString();

    const expired = await queryDatabase(
      `SELECT id FROM challenges
       WHERE status = 'active'
         AND ends_at IS NOT NULL
         AND ends_at < ?`,
      [now]
    ) || [];

    for (const c of expired) {
      // El proyecto con más votos. Desempate: el inscrito primero.
      const topRows = await queryDatabase(`
        SELECT u.id as user_id, u.username
        FROM submissions s
        JOIN users u ON s.user_id = u.id
        LEFT JOIN challenge_votes cv
          ON cv.challenge_id = s.challenge_id AND cv.project_id = s.project_id
        WHERE s.challenge_id = ?
        GROUP BY s.project_id
        ORDER BY COUNT(cv.id) DESC, s.created_at ASC
        LIMIT 1
      `, [c.id]);

      if (topRows && topRows[0]) {
        await queryDatabase(
          "UPDATE challenges SET status = 'completed', winner_username = ?, completed_at = ? WHERE id = ?",
          [topRows[0].username, now, c.id]
        );
        await awardBadgeByCode(topRows[0].user_id, 'reto-ganador');
      } else {
        // No hubo inscripciones. Lo cerramos sin ganador.
        await queryDatabase(
          "UPDATE challenges SET status = 'completed', completed_at = ? WHERE id = ?",
          [now, c.id]
        );
      }
    }

    return expired.length;
  } catch (e) {
    console.error('Error finalizando retos expirados:', e);
    return 0;
  }
}