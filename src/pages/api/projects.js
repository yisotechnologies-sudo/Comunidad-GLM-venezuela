import { queryDatabase } from "../../lib/db";

export const POST = async ({ request, cookies, redirect }) => {
  const cookie = cookies.get("session");
  if (!cookie) return redirect("/");
  const session = cookie.json();

  const formData = await request.formData();
  const title = formData.get("title");
  const description = formData.get("description");
  const repoUrl = formData.get("repo_url");
  const glmModel = formData.get("glm_model");

  // 1. Validar que la URL sea de GitHub
  const githubRegex = /^https:\/\/github\.com\/([^\/]+)\/([^\/]+)/;
  const match = repoUrl.match(githubRegex);
  if (!match) return new Response("URL de GitHub inválida", { status: 400 });
  
  const [, owner, repo] = match;
  let verified = 0;
  let mdContent = "";

  try {
    // 2. Intentar buscar el GLM.md en el repositorio
    const token = import.meta.env.GITHUB_TOKEN;
    const headers = { Authorization: `Bearer ${token}` };

    let res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/main/GLM.md`, { headers });
    if (!res.ok) {
      res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/master/GLM.md`, { headers });
    }

    if (res.ok) {
      mdContent = await res.text();
      if (mdContent.length > 50 && mdContent.toLowerCase().includes("glm")) {
        verified = 1;
      }
    }
  } catch (error) {
    console.error("Error validando el repo:", error);
  }

  // 3. Generamos los datos necesarios
  const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  const now = new Date().toISOString();

  // 4. Guardar en la base de datos D1 (Agregando updated_at y status)
  await queryDatabase(
    `INSERT INTO projects (user_id, title, slug, description, repo_url, glm_model, glm_md_content, glm_md_verified, status, created_at, updated_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [session.id, title, slug, description, repoUrl, glmModel, mdContent, verified, 'pending', now, now]
  );

  return redirect("/dashboard");
};