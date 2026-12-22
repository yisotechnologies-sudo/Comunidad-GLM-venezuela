// src/lib/badges.js
import { queryDatabase } from "./db";

export async function awardBadgeByCode(userId, code) {
  try {
    const badgeRows = await queryDatabase("SELECT id FROM badges WHERE code = ?", [code]);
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

export async function evaluateBadges(userId) {
  try {
    const projects = await queryDatabase(
      "SELECT * FROM projects WHERE user_id = ? AND status = 'approved'",
      [userId]
    ) || [];

    if (projects.length === 0) return;

    const autoBadges = await queryDatabase("SELECT * FROM badges WHERE is_automatic = 1") || [];
    const badgeByCode = {};
    autoBadges.forEach(b => { badgeByCode[b.code] = b; });

    const existingRows = await queryDatabase(
      "SELECT badge_id FROM user_badges WHERE user_id = ?",
      [userId]
    ) || [];
    const existingSet = new Set(existingRows.map(e => e.badge_id));

    const shouldHave = new Set();

    if (badgeByCode['primer-aporte']) {
      shouldHave.add(badgeByCode['primer-aporte'].id);
    }

    if (projects.some(p => p.glm_md_verified === 1) && badgeByCode['verificado-glm']) {
      shouldHave.add(badgeByCode['verificado-glm'].id);
    }

    const agentKeywords = [
      'zcode', 'cursor', 'opencode', 'claude code', 'windsurf',
      'copilot', 'continue.dev', 'cline', 'aider', 'roo code', 'codeium'
    ];
    const hasAgentTool = projects.some(p => {
      const content = (p.glm_md_content || '').toLowerCase();
      return agentKeywords.some(kw => content.includes(kw));
    });
    if (hasAgentTool && badgeByCode['agente-autonomo']) {
      shouldHave.add(badgeByCode['agente-autonomo'].id);
    }

    const hasArtisan = projects.some(p => {
      const content = (p.glm_md_content || '').toLowerCase();
      const match = content.match(/cambios[_\s]*manuales?\s*[:=]?\s*(\d+)\s*%/);
      return match && parseInt(match[1], 10) <= 20;
    });
    if (hasArtisan && badgeByCode['artesano']) {
      shouldHave.add(badgeByCode['artesano'].id);
    }

    if (projects.length >= 3 && badgeByCode['poliglota']) {
      shouldHave.add(badgeByCode['poliglota'].id);
    }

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