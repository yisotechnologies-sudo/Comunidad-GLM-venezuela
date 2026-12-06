-- ============================================================
-- Seed de datos demo para Comunidad GLM Venezuela (SOLO LOCAL)
-- Ejecutar con: npm run db:seed:local
--   wrangler d1 execute DB --local --file=scripts/seed.sql
-- No contiene claves reales: los repos de GitHub son ficticios.
-- ============================================================

-- Insignias del catálogo
INSERT OR IGNORE INTO badges (id, slug, name, description, icon, created_at) VALUES
(1, 'primer-proyecto', 'Primer proyecto', 'Publicaste tu primer proyecto hecho con GLM.', 'bi-rocket-takeoff', strftime('%s','now')),
(2, 'glm-verificado', 'GLM.md verificado', 'Tu GLM.md coincidió con el de tu repositorio de GitHub.', 'bi-patch-check-fill', strftime('%s','now')),
(3, 'desafiante', 'Desafiante', 'Inscribiste un proyecto en un desafío de la comunidad.', 'bi-trophy', strftime('%s','now')),
(4, 'voz-comunidad', 'Voz de la comunidad', 'Emitiste tu primer voto en un desafío.', 'bi-hand-thumbs-up-fill', strftime('%s','now'));

-- Usuarios demo (is_admin = 1 para el moderador)
INSERT OR IGNORE INTO users (id, github_id, username, avatar_url, is_admin, created_at) VALUES
(1, 900000001, 'moderador-glm', 'https://avatars.githubusercontent.com/u/9919?v=4', 1, strftime('%s','now','-30 days')),
(2, 900000002, 'caracas-dev', 'https://avatars.githubusercontent.com/u/583231?v=4', 0, strftime('%s','now','-25 days')),
(3, 900000003, 'maracaibo-labs', 'https://avatars.githubusercontent.com/u/6154722?v=4', 0, strftime('%s','now','-20 days')),
(4, 900000004, 'valencia-js', 'https://avatars.githubusercontent.com/u/25402342?v=4', 0, strftime('%s','now','-15 days'));

-- Proyectos aprobados
INSERT OR IGNORE INTO projects (id, user_id, slug, title, description, repo_url, glm_model, glm_md_content, glm_md_verified, status, created_at, updated_at) VALUES
(1, 2, 'rutave-planificador-k3x9za', 'RutaVE · Planificador de viajes', 'Planifica rutas por carretera dentro de Venezuela con paradas seguras, precios de gasolina y recomendaciones usando GLM-4.6.', 'https://github.com/caracas-dev/rutave', 'GLM-4.6',
'# GLM.md — RutaVE

## ¿Qué es?
Planificador de rutas por carretera dentro de Venezuela: sugiere el trayecto, paradas seguras para descansar y estaciones de servicio confiables.

## Modelo GLM utilizado
GLM-4.6 vía la API de Z.ai, con streaming para la generación del itinerario.

## Cómo correr
1. `npm install`
2. Copia `.env.example` a `.env` y coloca tu API key.
3. `npm run dev`

## Prompts clave
- "Genera un itinerario entre {origen} y {destino} con paradas cada 3 horas."
- "Evalúa la seguridad de la zona de la parada según datos públicos."

## Lecciones aprendidas
Aprendimos a acotar las respuestas del modelo a municipios reales de Venezuela usando few-shot con datos de INE.', 1, 'approved', strftime('%s','now','-12 days'), strftime('%s','now','-11 days')),

(2, 3, 'facturave-api-m8p2rt', 'FacturaVE · API de facturación', 'API en TypeScript para emitir facturas electrónicas conformes al formato del SENIAT, con validaciones generadas con GLM-4.5.', 'https://github.com/maracaibo-labs/facturave-api', 'GLM-4.5',
'# GLM.md — FacturaVE

## ¿Qué es?
API REST para emitir y consultar facturas electrónicas con el formato exigido por el SENIAT en Venezuela.

## Modelo GLM utilizado
GLM-4.5 para generar y revisar las reglas de validación de RIF, fecha de emisión y cálculo de IVA.

## Cómo correr
1. `pnpm install`
2. `pnpm migrate`
3. `pnpm dev`

## Prompts clave
- "Genera un validador de RIF venezolano con dígito verificador."
- "Escribe pruebas para el cálculo de IVA al 16 por ciento."

## Lecciones aprendidas
Los modelos GLM son muy buenos generando casos borde para validadores fiscales si les das el reglamento como contexto.', 1, 'approved', strftime('%s','now','-10 days'), strftime('%s','now','-9 days')),

(3, 4, 'vocabve-anki-v2n4qr', 'VocabVE · Flashcards de inglés', 'App móvil web para aprender inglés con flashcards generadas a partir de series y canciones favoritas, usando GLM-4.5-Air.', 'https://github.com/valencia-js/vocabve', 'GLM-4.5-Air',
'# GLM.md — VocabVE

## ¿Qué es?
Aplicación web para aprender vocabulario de inglés: pega la letra de una canción o el subtítulo de una serie y la app genera flashcards con ejemplos y mnemotecnia en español venezolano.

## Modelo GLM utilizado
GLM-4.5-Air por su velocidad y bajo costo para generación masiva de tarjetas.

## Cómo correr
1. `npm install`
2. `npm run dev`
3. Abre http://localhost:3000

## Prompts clave
- "Extrae las 20 palabras más útiles de este texto para un nivel B1."
- "Crea una mnemotecnia para ''trade-off'' con referencias venezolanas."

## Lecciones aprendidas
Pedir formato JSON estricto desde el primer prompt evita tener que reparar respuestas.', 1, 'approved', strftime('%s','now','-8 days'), strftime('%s','now','-8 days')),

(4, 2, 'preciosve-scraper-t7w1kd', 'PreciosVE · Comparador de precios', 'Comparador de precios de supermercados venezolanos con scraping semanal y resúmenes generados con GLM-4.5.', 'https://github.com/caracas-dev/preciosve', 'GLM-4.5',
'# GLM.md — PreciosVE

## ¿Qué es?
Comparador de precios de la canasta básica entre supermercados venezolanos: scraping semanal + resumen semanal generado con IA.

## Modelo GLM utilizado
GLM-4.5 para resumir variaciones de precios y detectar outliers.

## Cómo correr
1. `python -m venv .venv && source .venv/bin/activate`
2. `pip install -r requirements.txt`
3. `python -m preciosve weekly --pdf-report`

## Prompts clave
- "Resume en 5 bullets la variación de precios de esta semana vs la anterior."
- "Detecta productos cuyo precio subió más del 20 por ciento y sugiere causas probables."

## Lecciones aprendidas
Usar GLM para detectar outliers reduce falsos positivos respecto a reglas fijas de desviación estándar.', 1, 'approved', strftime('%s','now','-6 days'), strftime('%s','now','-5 days')),

(5, 3, 'chamove-bot-q9f3xz', 'ChamoBot · Bot de Telegram', 'Bot de Telegram que responde preguntas sobre trámites y servicios públicos venezolanos citando fuentes oficiales, construido con GLM-4.6.', 'https://github.com/maracaibo-labs/chamove-bot', 'GLM-4.6',
'# GLM.md — ChamoBot

## ¿Qué es?
Bot de Telegram que responde dudas sobre trámites venezolanos (pasaporte, RIF, licencias) con respuestas concisas y enlaces a fuentes oficiales.

## Modelo GLM utilizado
GLM-4.6 con búsqueda web para actualizar información de trámites.

## Cómo correr
1. `npm install`
2. Configura `TELEGRAM_BOT_TOKEN` en `.env`
3. `npm run bot`

## Prompts clave
- "Responde como funcionario amable: requisitos para renovar el pasaporte en 2025."
- "Lista los pasos con emojis y máximo 200 caracteres."

## Lecciones aprendidas
Obligar al bot a citar fuente oficial reduce respuestas inventadas casi a cero.', 1, 'approved', strftime('%s','now','-4 days'), strftime('%s','now','-4 days')),

(6, 4, 'codenameve-game-r4t8vb', 'CodenameVE · Juego de palabras', 'Adaptación del juego Codenames con referencias culturales venezolanas, tablero generado con GLM-4.5-Flash y lógica en TypeScript.', 'https://github.com/valencia-js/codenameve', 'GLM-4.5-Flash',
'# GLM.md — CodenameVE

## ¿Qué es?
Juego web multiplayer tipo Codenames con palabras y pistas de la cultura venezolana: hallacas, ceviche deisher, perico, entre otros.

## Modelo GLM utilizado
GLM-4.5-Flash para generar tableros balanceados y pistas de spymaster.

## Cómo correr
1. `npm install`
2. `npm run dev`
3. Comparte el código de sala con tus amigos.

## Prompts clave
- "Genera un tablero de 25 palabras relacionadas con Venezuela, evita términos ofensivos."
- "Dame una pista de una palabra que conecte 3 de estas: {palabras}."

## Lecciones aprendidas
Flash es ideal para juegos en tiempo real: latencia mínima con buen humor venezolano.', 1, 'approved', strftime('%s','now','-2 days'), strftime('%s','now','-2 days'));

-- Proyectos pendientes y rechazados (para ver la moderación en acción)
INSERT OR IGNORE INTO projects (id, user_id, slug, title, description, repo_url, glm_model, glm_md_content, glm_md_verified, status, created_at, updated_at) VALUES
(7, 2, 'resumever-pdfs-s2d6hn', 'ResumeVE · Resumen de PDFs', 'Herramienta CLI que resume PDFs largos (leyes, licitaciones) en español con GLM-4.6.', 'https://github.com/caracas-dev/resumever', 'GLM-4.6',
'# GLM.md — ResumeVE

## ¿Qué es?
CLI en Node que lee PDFs y genera resúmenes por capítulos.

## Modelo GLM utilizado
GLM-4.6.

## Cómo correr
`npm i -g resumever`

## Prompts clave
- "Resume este capítulo en 10 bullets."

## Lecciones aprendidas
Trocear el PDF por secciones mejora la fidelidad del resumen.', 0, 'pending', strftime('%s','now','-1 days'), strftime('%s','now','-1 days')),

(8, 3, 'scrapve-deprecado-j5g2cp', 'ScrapVE · Monitor de bodega', 'Monitor de inventario de tiendas de tecnología (proyecto archivado por cambios en los portales).', 'https://github.com/maracaibo-labs/scrapve', 'GLM-4.5',
'# GLM.md — ScrapVE

## ¿Qué es?
Monitor de inventario de tiendas de tecnología en Venezuela.

## Modelo GLM utilizado
GLM-4.5.

## Cómo correr
Script interno, requiere acceso a la red interna.

## Prompts clave
- "Clasifica si el producto está disponible según el HTML."

## Lecciones aprendidas
Los portales cambiaron de stack y el scraper dejó de funcionar.', 0, 'rejected', strftime('%s','now','-14 days'), strftime('%s','now','-7 days'));

-- Desafíos
INSERT OR IGNORE INTO challenges (id, slug, title, description, starts_at, ends_at, is_active, created_at) VALUES
(1, 'mejor-cli-glm46-w2r8tn', 'Mejor CLI construida con GLM-4.6', 'Compite con la mejor herramienta de línea de comandos donde GLM generó al menos el núcleo de la lógica. Se valora documentación y UX de la CLI.', strftime('%s','now','-5 days'), strftime('%s','now','+21 days'), 1, strftime('%s','now','-5 days')),
(2, 'apps-con-glm-air-b7k4lm', 'Apps livianas con GLM-4.5-Air', 'Desafío para apps web rápidas y económicas construidas con GLM-4.5-Air. Gana la que mejor equilibre costo, latencia y calidad.', strftime('%s','now','-3 days'), strftime('%s','now','+30 days'), 1, strftime('%s','now','-3 days'));

-- Inscripciones
INSERT OR IGNORE INTO submissions (id, challenge_id, project_id, user_id, notes, created_at) VALUES
(1, 1, 1, 2, 'Reenvío con mejoras en el parsing de direcciones.', strftime('%s','now','-4 days')),
(2, 1, 5, 3, 'El bot ahora cita fuentes oficiales.', strftime('%s','now','-3 days')),
(3, 2, 3, 4, NULL, strftime('%s','now','-2 days')),
(4, 2, 4, 2, 'Reportes semanales por correo.', strftime('%s','now','-2 days'));

-- Votos
INSERT OR IGNORE INTO votes (id, submission_id, user_id, created_at) VALUES
(1, 1, 3, strftime('%s','now','-2 days')),
(2, 1, 4, strftime('%s','now','-2 days')),
(3, 1, 1, strftime('%s','now','-1 days')),
(4, 3, 2, strftime('%s','now','-1 days')),
(5, 2, 4, strftime('%s','now','-1 days'));

-- Insignias otorgadas
INSERT OR IGNORE INTO user_badges (id, user_id, badge_id, awarded_at) VALUES
(1, 2, 1, strftime('%s','now','-12 days')),
(2, 2, 2, strftime('%s','now','-12 days')),
(3, 2, 3, strftime('%s','now','-4 days')),
(4, 3, 1, strftime('%s','now','-10 days')),
(5, 3, 2, strftime('%s','now','-10 days')),
(6, 3, 3, strftime('%s','now','-3 days')),
(7, 4, 1, strftime('%s','now','-8 days')),
(8, 4, 2, strftime('%s','now','-8 days')),
(9, 4, 4, strftime('%s','now','-1 days')),
(10, 1, 1, strftime('%s','now','-13 days')),
(11, 1, 2, strftime('%s','now','-13 days'));
