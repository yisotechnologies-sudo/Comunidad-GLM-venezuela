// src/lib/badges.js
import { queryDatabase } from "./db";

/**
 * Otorga una insignia específica por su código, si el usuario no la tiene ya.
 */
export async function awardBadgeByCode(userId, code) {
  try {
    const badgeRows = await queryDatabase(
      "SELECT id FROM badges WHERE code = ?",
      [code]
    );
    if (!badgeRows || !badgeRows[0]) return;

    const badgeId = badgeRows[0].id;
    const existing = await queryDatabase(
      "SELECT id FROM user_badges WHERE user_id = ? AND badge_id = ?",
      [userId, badgeId]
    );
    if (existing && existing.length > 0) return;

    await queryDatabase(
      "INSERT INTO user_badges (user_id, badge_id, created_at) VALUES (?, ?, ?)",
      [userId, badgeId, new Date().toISOString()]
    );
  } catch (error) {
    console.error("Error otorgando badge por código:", error);
  }
}

/**
 * Evalúa todas las reglas automáticas para un usuario y le otorga
 * las insignias que se haya ganado.
 * Se debe llamar después de aprobar un proyecto o de cambios importantes.
 */
export async function evaluateBadges(userId) {
  try {
    // 1. Proyectos aprobados del usuario
    const projects = await queryDatabase(
      "SELECT * FROM projects WHERE user_id = ? AND status = 'approved'",
      [userId]
    ) || [];

    if (projects.length === 0) return;

    // 2. Todos los badges automáticos disponibles
    const autoBadges = await queryDatabase(
      "SELECT * FROM badges WHERE is_automatic = 1"
    ) || [];
    const badgeByCode = {};
    autoBadges.forEach(b => { badgeByCode[b.code] = b; });

    // 3. Badges que el usuario ya tiene
    const existingRows = await queryDatabase(
      "SELECT badge_id FROM user_badges WHERE user_id = ?",
      [userId]
    ) || [];
    const existingSet = new Set(existingRows.map(e => e.badge_id));

    // 4. Calcular qué badges debe tener
    const shouldHave = new Set();

    // Regla: primer-aporte (al menos 1 proyecto aprobado)
    if (badgeByCode['primer-aporte']) {
      shouldHave.add(badgeByCode['primer-aporte'].id);
    }

    // Regla: verificado-glm (al menos un proyecto con GLM.md verificado)
    if (projects.some(p => p.glm_md_verified === 1) && badgeByCode['verificado-glm']) {
      shouldHave.add(badgeByCode['verificado-glm'].id);
    }

    // Regla: agente-autonomo (GLM.md menciona herramientas de agentes)
    const agentKeywords = ['zcode', 'cursor', 'opencode', 'claude code', 'windsurf', 'copilot', 'continue.dev'];
    const hasAgentTool = projects.some(p => {
      const content = (p.glm_md_content || '').toLowerCase();
      return agentKeywords.some(kw => content.includes(kw));
    });
    if (hasAgentTool && badgeByCode['agente-autonomo']) {
      shouldHave.add(badgeByCode['agente-autonomo'].id);
    }

    // Regla: artesano (GLM.md menciona "cambios_manuales" <= 20%)
    const hasArtisan = projects.some(p => {
      const content = (p.glm_md_content || '').toLowerCase();
      const match = content.match(/cambios[_\s]*manuales?\s*[:=]?\s*(\d+)\s*%/);
      return match && parseInt(match[1], 10) <= 20;
    });
    if (hasArtisan && badgeByCode['artesano']) {
      shouldHave.add(badgeByCode['artesano'].id);
    }

    // Regla: poliglota (3 o más proyectos aprobados)
    if (projects.length >= 3 && badgeByCode['poliglota']) {
      shouldHave.add(badgeByCode['poliglota'].id);
    }

    // 5. Insertar los badges que faltan
    const now = new Date().toISOString();
    for (const badgeId of shouldHave) {
      if (!existingSet.has(badgeId)) {
        await queryDatabase(
          "INSERT INTO user_badges (user_id, badge_id, created_at) VALUES (?, ?, ?)",
          [userId, badgeId, now]
        );
        console.log(`Badge ${badgeId} otorgado a usuario ${userId}`);
      }
    }
  } catch (error) {
    console.error("Error evaluando badges automáticos:", error);
  }
}