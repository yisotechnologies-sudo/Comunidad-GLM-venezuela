# Comunidad GLM Venezuela

Plataforma donde los desarrolladores venezolanos publican proyectos hechos con los modelos GLM. El corazón de la validación es el archivo **GLM.md**: al publicar, el servidor consulta la API de GitHub, confirma que el repositorio existe y es público, busca `GLM.md` en la raíz y compara su contenido con el enviado. Si coincide, el proyecto queda **verificado** y el autor gana la insignia correspondiente. La moderación aprueba o rechaza desde un panel protegido.

## Stack

| Capa | Tecnología |
| --- | --- |
| Framework | Next.js 15 (App Router) + TypeScript estricto |
| UI | Bootstrap 5.3 + Bootstrap Icons, tema oscuro por defecto, mobile-first desde 360px |
| Base de datos | Cloudflare D1 (SQLite) + Drizzle ORM (`drizzle-orm/d1`) |
| Autenticación | GitHub OAuth + JWT firmado con `jose` en cookie HttpOnly |
| Markdown | `marked` + `DOMPurify` para renderizar el GLM.md |
| Despliegue | `@opennextjs/cloudflare` — todo corre en un solo Worker |
| Validación | API de GitHub con `GITHUB_TOKEN` (repo existe, público, GLM.md coincide) |

## Estructura del proyecto

```
comunidad-glm-ve/
├── app/
│   ├── layout.tsx                     # Layout raíz (Bootstrap, fuentes, navbar, footer)
│   ├── globals.css                    # Paleta dark: #0B0F14 fondo, #2563EB primario
│   ├── page.tsx                       # Home: hero, stats, GLM.md, últimos proyectos, desafíos
│   ├── proyectos/page.tsx             # Galería con búsqueda y filtro por modelo
│   ├── proyectos/[slug]/page.tsx      # Detalle + GLM.md renderizado + votos
│   ├── dashboard/page.tsx             # Dashboard del usuario (protegido)
│   ├── admin/page.tsx                 # Panel de moderación (protegido, is_admin = 1)
│   ├── not-found.tsx / error.tsx
│   └── api/
│       ├── auth/github/route.ts           # Inicia OAuth (state anti-CSRF)
│       ├── auth/github/callback/route.ts  # Callback: upsert de usuario en D1 + JWT
│       ├── auth/logout/route.ts
│       ├── projects/route.ts              # GET lista pública / POST publica con verificación
│       ├── submissions/route.ts           # POST inscribe proyecto aprobado en desafío
│       ├── votes/route.ts                 # POST alterna voto de una inscripción
│       ├── challenges/route.ts            # GET lista / POST crea (admin)
│       └── admin/projects/[id]/moderate/route.ts  # POST approve|reject (admin)
├── components/                        # ProjectCard, ProjectForm, VoteButton, AdminModeration...
├── lib/
│   ├── db/schema.ts                   # Las 7 tablas de Drizzle
│   ├── db/index.ts                    # Drizzle sobre el binding D1
│   ├── auth.ts                        # JWT (jose) + helpers de sesión y admin
│   ├── github.ts                      # OAuth + verificación de repo/GLM.md
│   ├── badges.ts                      # Catálogo y otorgamiento de insignias
│   ├── env.ts                         # Tipado de getCloudflareContext().env
│   └── slug.ts
├── migrations/0000_init.sql           # Esquema D1 (generado con drizzle-kit)
├── scripts/seed.sql                   # Datos demo para desarrollo local
├── wrangler.jsonc / drizzle.config.ts / next.config.mjs / open-next.config.ts
└── .dev.vars.example                  # Plantilla de variables (sin claves reales)
```

## Modelo de datos (7 tablas)

1. **users** — `id, github_id, username, avatar_url, is_admin, created_at`
2. **projects** — `id, user_id, slug, title, description, repo_url, glm_model, glm_md_content, glm_md_verified, status (pending|approved|rejected), created_at, updated_at`
3. **badges** — catálogo de insignias (`primer-proyecto`, `glm-verificado`, `desafiante`, `voz-comunidad`)
4. **user_badges** — insignias otorgadas (única por usuario/insignia)
5. **challenges** — desafíos comunitarios con fechas e `is_active`
6. **submissions** — un proyecto inscrito en un desafío (única por pareja)
7. **votes** — votos de la comunidad sobre inscripciones (único por usuario)

## Requisitos previos

- Node.js 20 o superior y npm.
- Una cuenta gratuita de [Cloudflare](https://dash.cloudflare.com/) (para D1 y el deploy).
- Una cuenta de GitHub para crear el OAuth App y el token.
- Wrangler se incluye como dependencia del proyecto (`npx wrangler ...`).

## 1. Instalar dependencias

```bash
git clone <tu-repo> comunidad-glm-ve
cd comunidad-glm-ve
npm install
```

## 2. Configurar `.dev.vars` (claves locales, nunca se suben a git)

```bash
cp .dev.vars.example .dev.vars
```

Llena estos valores:

| Variable | De dónde sacar |
| --- | --- |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Crea un OAuth App en <https://github.com/settings/developers>. Homepage URL: `http://localhost:3000`. Authorization callback URL: `http://localhost:3000/api/auth/github/callback` |
| `GITHUB_TOKEN` | Personal Access Token en <https://github.com/settings/tokens> con permiso de **lectura de repositorios públicos** (classic: `public_repo`, o fine-grained "Public repositories: read-only"). Es el token que usa el servidor para verificar repos y GLM.md |
| `JWT_SECRET` | Genera uno largo: `openssl rand -base64 48` |
| `ADMIN_GITHUB_USERNAMES` | Tu usuario de GitHub (o varios separados por coma). Ese login tendrá `is_admin = 1` al iniciar sesión y acceso a `/admin` |

## 3. Crear la base de datos D1

```bash
npx wrangler login
npx wrangler d1 create comunidad-glm-db
```

Copia el `database_id` que devuelve el comando dentro de `wrangler.jsonc` (reemplaza el id de ejemplo `00000000-0000-0000-0000-000000000000`).

## 4. Correr migraciones y (opcional) datos demo

Las migraciones ya están generadas en `migrations/`. Si más adelante modificas `lib/db/schema.ts`, regenera con `npm run db:generate`.

```bash
# Local (crea la base en .wrangler/state)
npm run db:migrate:local

# Datos demo: 4 usuarios, 8 proyectos, 2 desafíos, votos e insignias
npm run db:seed:local
```

## 5. Desarrollo

```bash
npm run dev
```

Abre <http://localhost:3000>. El proxy de Wrangler (`initOpenNextCloudflareForDev` en `next.config.mjs`) expone el binding D1 y las variables de `.dev.vars` en `getCloudflareContext().env`.

Flujo para probar todo: inicia sesión con GitHub → publica un proyecto con un repo público tuyo que tenga `GLM.md` → entra con el usuario admin a `/admin` → aprueba → mira la galería, vota e inscribe en desafíos.

## 6. Desplegar a Cloudflare Workers

```bash
# 1. Migraciones en la base remota
npm run db:migrate:remote

# 2. Secrets del Worker (pide el valor por consola, uno por uno)
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put GITHUB_TOKEN
npx wrangler secret put JWT_SECRET
npx wrangler secret put ADMIN_GITHUB_USERNAMES

# 3. Actualiza el callback del OAuth App de GitHub con tu dominio real:
#    https://comunidad-glm-ve.<tu-subdominio>.workers.dev/api/auth/github/callback

# 4. Build + deploy (un solo Worker con SSR + API + assets)
npm run deploy
```

Para probar el Worker en local antes de desplegar: `npm run preview` (compila con OpenNext y levanta el Worker con wrangler).

## Variables de entorno

| Variable | Uso | Local | Producción |
| --- | --- | --- | --- |
| `GITHUB_CLIENT_ID` | OAuth authorize | `.dev.vars` | `wrangler secret put` |
| `GITHUB_CLIENT_SECRET` | OAuth token exchange | `.dev.vars` | `wrangler secret put` |
| `GITHUB_TOKEN` | Verificar repo público y GLM.md | `.dev.vars` | `wrangler secret put` |
| `JWT_SECRET` | Firmar la cookie de sesión (HS256) | `.dev.vars` | `wrangler secret put` |
| `ADMIN_GITHUB_USERNAMES` | Logins admin separados por coma | `.dev.vars` | `wrangler secret put` |
| Binding `DB` | Base de datos D1 | `wrangler.jsonc` | `wrangler.jsonc` |

## Scripts npm

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `:3000` con bindings de D1 |
| `npm run build` | Build estándar de Next.js |
| `npm run preview` | Build de OpenNext + preview del Worker con wrangler |
| `npm run deploy` | Build de OpenNext + deploy a Cloudflare |
| `npm run db:generate` | Genera migraciones SQL desde `lib/db/schema.ts` |
| `npm run db:migrate:local` | Aplica migraciones a la D1 local |
| `npm run db:migrate:remote` | Aplica migraciones a la D1 remota |
| `npm run db:seed:local` | Inserta datos demo en la D1 local |

## Seguridad implementada

- Cookies de sesión **HttpOnly + SameSite=Lax** (Secure en https) con JWT HS256 firmado con `jose`.
- Flujo OAuth con parámetro `state` en cookie HttpOnly para evitar CSRF.
- El panel `/admin` y sus API verifican `is_admin = 1` contra la base de datos en cada petición (no se confía solo en el JWT).
- El GLM.md se renderiza con `marked` y se **desinfecta con DOMPurify** antes de inyectarse en el DOM (se ejecuta en el navegador porque jsdom no está disponible dentro de Workers).
- Validación de entradas con `zod` en todas las API que escriben.
- Solo se aceptan repositorios públicos; el contenido del GLM.md nunca se ejecuta, solo se renderiza desinfectado.

## Solución de problemas

- **"No se pudo acceder al contexto de Cloudflare"**: estás corriendo la app sin el proxy de Wrangler. Usa `npm run dev` (no `next start` en local).
- **"no such table"**: aplica las migraciones (`npm run db:migrate:local`).
- **El login redirige con error `oauth_config`**: faltan `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` o `JWT_SECRET` en `.dev.vars`.
- **"GitHub respondió 403/429 al consultar el repositorio"**: tu `GITHUB_TOKEN` quedó sin cuota (rate limit) o no tiene permisos de lectura; genera uno nuevo.
- **El botón de sesión no guarda estado en `http://localhost`**: la cookie marca `Secure` solo en dominios https; en localhost el código la deja funcional automáticamente.
- **Cambiaste el schema**: `npm run db:generate` y vuelve a aplicar migraciones.
