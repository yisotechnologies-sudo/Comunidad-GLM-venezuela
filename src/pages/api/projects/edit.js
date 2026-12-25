import { queryDatabase } from "../../../lib/db";

const MAX_TITLE = 100;
const MAX_DESC = 600;

export const POST = async ({ request, cookies, redirect, locals }) => {
  const session = locals.session;
  if (!session) return redirect("/");

  const formData = await request.formData();
  const projectId = formData.get("project_id");
  const title = (formData.get("title") || "").toString().trim();
  const description = (formData.get("description") || "").toString().trim();
  const repoUrl = (formData.get("repo_url") || "").toString().trim();
  const glmModel = (formData.get("glm_model") || "").toString().trim();

  if (!projectId || !title || !description || !repoUrl || !glmModel) {
    return redirect(`/dashboard/editar/${projectId}?error=missing`);
  }
  if (title.length > MAX_TITLE) {
    return redirect(`/dashboard/editar/${projectId}?error=title_too_long`);
  }
  if (description.length > MAX_DESC) {
    return redirect(`/dashboard/editar/${projectId}?error=desc_too_long`);
  }

  const githubRegex = /^https:\/\/github\.com\/([^\/]+)\/([^\/]+)/;
  const match = repoUrl.match(githubRegex);
  if (!match) {
    return redirect(`/dashboard/editar/${projectId}?error=invalid_url`);
  }

  try {
    const projectRows = await queryDatabase("SELECT * FROM projects WHERE id = ?", [projectId]);
    const project = projectRows[0];
    if (!project) return redirect("/dashboard");
    if (project.user_id !== session.id) {
      return redirect(`/dashboard/editar/${projectId}?error=no_owner`);
    }

    const now = new Date().toISOString();

    // Cualquier cambio de contenido vuelve a pending (no solo repo_url)
    const contentChanged =
      project.title !== title ||
      project.description !== description ||
      project.repo_url !== repoUrl ||
      project.glm_model !== glmModel;

    let newStatus = project.status;
    let newVerified = project.glm_md_verified;
    let newMdContent = project.glm_md_content;

    if (contentChanged) {
      newStatus = 'pending';
    }

    // Re-verificar AI.md solo si cambió el repo
    if (project.repo_url !== repoUrl) {
      const [, owner, repo] = match;
      try {
        const token = import.meta.env.GITHUB_TOKEN;
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        let md = "";
        for (const name of ["AI.md", "GLM.md"]) {
          for (const branch of ["main", "master"]) {
            const res = await fetch(
              `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${name}`,
              { headers }
            );
            if (res.ok) {
              md = await res.text();
              break;
            }
          }
          if (md) break;
        }

        if (md) {
          newMdContent = md;
          const lower = md.toLowerCase();
          newVerified = (md.length > 50 && (lower.includes("modelo") || lower.includes("model:"))) ? 1 : 0;
        } else {
          newMdContent = "";
          newVerified = 0;
        }
      } catch {
        newVerified = 0;
      }
    }

    await queryDatabase(
      `UPDATE projects
       SET title = ?, description = ?, repo_url = ?, glm_model = ?,
           status = ?, glm_md_verified = ?, glm_md_content = ?, updated_at = ?
       WHERE id = ?`,
      [title, description, repoUrl, glmModel, newStatus, newVerified, newMdContent, now, projectId]
    );
  } catch (error) {
    console.error("Error editando proyecto:", error);
    return redirect(`/dashboard/editar/${projectId}?error=unknown`);
  }

  return redirect("/dashboard?success=edited");
};