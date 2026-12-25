# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

# Bases de datos

El proyecto usa dos bases de datos:

## 1. Cloudflare D1 (`schema.sql`)
Datos "core" transaccionales:
- users, projects, challenges, badges, user_badges, submissions, votes, project_votes, challenge_votes

`schema.sql` es un dump de la base real (incluye datos de ejemplo).
Para un entorno limpio, usa las migraciones originales.

## 2. TiDB Cloud (`tidb_schema.sql`)
Capa social de alto volumen:
- follows (seguidores)
- profile_likes (kudos al perfil)
- comments (comentarios en proyectos, máx. 500 caracteres)
- notifications (campana de notificaciones)

La conexión se configura con la variable `URL_TIDB`.