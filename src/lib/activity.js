// src/lib/activity.js
import { queryDatabase } from "./db";

export async function getRecentActivity(limit = 15) {
  const items = [];

  try {
    // 1. Proyectos aprobados (acción del admin)
    const projects = await queryDatabase(`
      SELECT p.id, p.title, p.updated_at as date, u.username as author
      FROM projects p JOIN users u ON p.user_id = u.id
      WHERE p.status = 'approved'
      ORDER BY p.updated_at DESC LIMIT 10
    `) || [];
    for (const p of projects) {
      items.push({
        type: "project_approved",
        icon: "bi-shield-check",
        color: "success",
        text: `Se aprobó el proyecto "${p.title}" de @${p.author}`,
        link: `/proyectos/${p.id}`,
        date: p.date,
      });
    }

    // 2. Insignias otorgadas (acción del admin)
    const badges = await queryDatabase(`
      SELECT b.name as badge_name, b.icon, b.color, ub.created_at as date, u.username as recipient
      FROM user_badges ub
      JOIN badges b ON ub.badge_id = b.id
      JOIN users u ON ub.user_id = u.id
      ORDER BY ub.created_at DESC LIMIT 10
    `) || [];
    for (const b of badges) {
      items.push({
        type: "badge_given",
        icon: b.icon || "bi-award-fill",
        color: b.color || "warning",
        text: `Se otorgó la insignia "${b.badge_name}" a @${b.recipient}`,
        link: `/u/${b.recipient}`,
        date: b.date,
      });
    }

    // 3. Retos finalizados (acción del admin)
    const completedChallenges = await queryDatabase(`
      SELECT id, title, winner_username, completed_at, created_at
      FROM challenges WHERE status = 'completed'
      ORDER BY COALESCE(completed_at, created_at) DESC LIMIT 5
    `) || [];
    for (const c of completedChallenges) {
      items.push({
        type: "challenge_completed",
        icon: "bi-trophy-fill",
        color: "warning",
        text: `Se finalizó el reto "${c.title}" — ganador @${c.winner_username}`,
        link: `/retos/${c.id}`,
        date: c.completed_at || c.created_at,
      });
    }

    // 4. Retos creados (acción del admin)
    const createdChallenges = await queryDatabase(`
      SELECT id, title, created_at as date
      FROM challenges
      ORDER BY created_at DESC LIMIT 5
    `) || [];
    for (const c of createdChallenges) {
      items.push({
        type: "challenge_created",
        icon: "bi-megaphone-fill",
        color: "info",
        text: `Se publicó el reto "${c.title}"`,
        link: `/retos/${c.id}`,
        date: c.date,
      });
    }
  } catch (error) {
    console.error("Error obteniendo actividad reciente:", error);
  }

  items.sort((a, b) => {
    const da = new Date(a.date || 0).getTime();
    const db = new Date(b.date || 0).getTime();
    return db - da;
  });

  return items.slice(0, limit);
}