import { queryDatabase } from "../../lib/db";

const MAX_TITLE = 100;
const MAX_DESC = 600;

export const POST = async ({ request, cookies, redirect, locals }) => {
  const session = locals.session;
  if (!session) return redirect("/api/auth/github");

  const formData = await request.formData();
  const title = (formData.get("title") || "").toString().trim();
  const description = (formData.get("description") || "").toString().trim();
  const repoUrl = (formData.get("repo_url") || "").toString().trim();
  const glmModel = (formData.get("glm_model") || "").toString().trim();

  if (!title || !description || !repoUrl || !glmModel) {
    return redirect("/dashboard?error=missing_fields");
  }

  // Límites de tamaño
  if (title.length > MAX_TITLE) {
    return redirect("/dashboard?error=title_too_long");
  }
  if (description.length > MAX_DESC) {
    return redirect("/dashboard?error=desc_too_long");
  }

  const githubRegex = /^https:\/\/github\.com\/([^\/]+)\/([^\/]+)/;
  const match = repoUrl.match(githubRegex);
  if (!match) return redirect("/dashboard?error=invalid_url");

  const [, owner, repo] = match;
  const token = import.meta.env.GITHUB_TOKEN;
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  let repoExists = false;
  try {
    const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
    repoExists = repoRes.ok;
  } catch { repoExists = false; }

  if (!repoExists) return redirect("/dashboard?error=repo_not_found");

  let verified = 0;
  let mdContent = "";
  try {
    for (const name of ["AI.md", "GLM.md"]) {
      for (const branch of ["main", "master"]) {
        const res = await fetch(
          `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${name}`,
          { headers }
        );
        if (res.ok) {
          mdContent = await res.text();
          break;
        }
      }
      if (mdContent) break;
    }

    if (mdContent) {
      const lower = mdContent.toLowerCase();
      if (mdContent.length > 50 && (lower.includes("modelo") || lower.includes("model:"))) {
        verified = 1;
      }
    }
  } catch {
    // verified queda en 0
  }

  const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "") || "proyecto";
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  const now = new Date().toISOString();

  try {
    await queryDatabase(
      `INSERT INTO projects (user_id, title, slug, description, repo_url, glm_model, glm_md_content, glm_md_verified, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
      [session.id, title, slug, description, repoUrl, glmModel, mdContent, verified, now, now]
    );
  } catch (error) {
    console.error("Error guardando proyecto:", error);
    return redirect("/dashboard?error=save_failed");
  }

  return redirect(`/dashboard?success=published&verified=${verified}`);
};