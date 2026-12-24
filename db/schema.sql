PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE IF NOT EXISTS "d1_migrations"(
		id         INTEGER PRIMARY KEY AUTOINCREMENT,
		name       TEXT UNIQUE,
		applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(1,'0000_init.sql','2026-12-06 19:28:09');
CREATE TABLE `projects` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`repo_url` text NOT NULL,
	`glm_model` text NOT NULL,
	`glm_md_content` text NOT NULL,
	`glm_md_verified` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL, stars INTEGER DEFAULT 0, rejection_reason TEXT,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
INSERT INTO "projects" ("id","user_id","slug","title","description","repo_url","glm_model","glm_md_content","glm_md_verified","status","created_at","updated_at","stars","rejection_reason") VALUES(1,1,'nebula-enginer-8363','Nebula Enginer','motor grafico para equipos de bajos recursos','https://github.com/yisotechnologies-sudo/Nebula_engine.git','GLM-5.2','',0,'approved','2026-12-12T20:23:18.363Z','2026-12-18T13:48:05.220Z',1,NULL);
CREATE TABLE `submissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`challenge_id` integer NOT NULL,
	`project_id` integer NOT NULL,
	`user_id` integer NOT NULL,
	`notes` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`challenge_id`) REFERENCES `challenges`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`github_id` integer NOT NULL,
	`username` text NOT NULL,
	`avatar_url` text,
	`is_admin` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL
, is_featured_builder INTEGER DEFAULT 0);
INSERT INTO "users" ("id","github_id","username","avatar_url","is_admin","created_at","is_featured_builder") VALUES(1,357503551,'yisotechnologies-sudo','https://avatars.githubusercontent.com/u/357503551?v=4',1,'2026-12-11T19:12:13.125Z',1);
CREATE TABLE `votes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`submission_id` integer NOT NULL,
	`user_id` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`submission_id`) REFERENCES `submissions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
CREATE TABLE project_votes (id INTEGER PRIMARY KEY AUTOINCREMENT, project_id INTEGER NOT NULL, user_id INTEGER NOT NULL, created_at TEXT NOT NULL, UNIQUE(project_id, user_id), FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
INSERT INTO "project_votes" ("id","project_id","user_id","created_at") VALUES(3,1,1,'2026-12-18T13:49:01.929Z');
CREATE TABLE challenges (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT, winner_username TEXT, status TEXT DEFAULT 'active', created_at TEXT NOT NULL, completed_at TEXT, ends_at TEXT);
CREATE TABLE badges (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, icon TEXT NOT NULL, color TEXT DEFAULT 'primary', description TEXT, animation TEXT DEFAULT 'none', code TEXT, is_automatic INTEGER DEFAULT 0);
INSERT INTO "badges" ("id","name","icon","color","description","animation","code","is_automatic") VALUES(1,'Primer Aporte','bi-star-fill','warning',NULL,'pulse','primer-aporte',1);
INSERT INTO "badges" ("id","name","icon","color","description","animation","code","is_automatic") VALUES(4,'El creador ','bi-brightness-alt-high-fill','light','creo toda la infraestuctura de la pagina','glow',NULL,0);
INSERT INTO "badges" ("id","name","icon","color","description","animation","code","is_automatic") VALUES(5,'Verificado','bi-patch-check-fill','success','Tu AI.md fue validado contra tu repositorio de GitHub','glow','verificado-glm',1);
INSERT INTO "badges" ("id","name","icon","color","description","animation","code","is_automatic") VALUES(6,'Artesano','bi-hammer','info','Demuestras dominio del código con 20% o menos de cambios manuales','none','artesano',1);
INSERT INTO "badges" ("id","name","icon","color","description","animation","code","is_automatic") VALUES(7,'Poliglota','bi-code-slash','primary','Has publicado 3 o más proyectos aprobados','none','poliglota',1);
INSERT INTO "badges" ("id","name","icon","color","description","animation","code","is_automatic") VALUES(8,'Reto Ganador','bi-trophy-fill','warning','Ganaste un reto oficial de la comunidad','glow','reto-ganador',1);
CREATE TABLE user_badges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  badge_id INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, badge_id),
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY(badge_id) REFERENCES badges(id) ON DELETE CASCADE
);
INSERT INTO "user_badges" ("id","user_id","badge_id","created_at") VALUES(1,1,4,'2026-12-14T19:59:51.486Z');
CREATE TABLE challenge_votes (id INTEGER PRIMARY KEY AUTOINCREMENT, challenge_id INTEGER NOT NULL, project_id INTEGER NOT NULL, user_id INTEGER NOT NULL, created_at TEXT NOT NULL, UNIQUE(challenge_id, user_id));
DELETE FROM sqlite_sequence;
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('d1_migrations',1);
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('users',1);
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('projects',1);
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('project_votes',3);
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('challenges',4);
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('badges',8);
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('user_badges',2);
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('submissions',1);
CREATE UNIQUE INDEX `projects_slug_uq` ON `projects` (`slug`);
CREATE INDEX `projects_status_idx` ON `projects` (`status`);
CREATE INDEX `projects_user_id_idx` ON `projects` (`user_id`);
CREATE INDEX `projects_repo_url_idx` ON `projects` (`repo_url`);
CREATE UNIQUE INDEX `submissions_challenge_project_uq` ON `submissions` (`challenge_id`,`project_id`);
CREATE INDEX `submissions_challenge_idx` ON `submissions` (`challenge_id`);
CREATE INDEX `submissions_project_idx` ON `submissions` (`project_id`);
CREATE UNIQUE INDEX `users_github_id_uq` ON `users` (`github_id`);
CREATE INDEX `users_username_idx` ON `users` (`username`);
CREATE UNIQUE INDEX `votes_submission_user_uq` ON `votes` (`submission_id`,`user_id`);
CREATE INDEX `votes_user_idx` ON `votes` (`user_id`);
