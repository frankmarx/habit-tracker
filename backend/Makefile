# Database and deploy commands. DB_URL comes from the prod/habit-tracker
# secret (the one Neon database). Uses your AWS CLI login. Schema lives in
# src/db/schema.mjs.
#
#   make db-generate     write a migration from schema changes (no DB)
#   make db-status       list applied and pending migrations
#   make db-migrate      apply pending migrations (shows them, asks first)
#   make deploy          sam build + sam deploy (the habit-tracker stack)

.PHONY: db-generate db-status db-migrate deploy

db-generate:
	@printf "Migration name (e.g. add_habit_goal): "; read -r NAME; \
	if [ -z "$$NAME" ]; then echo "Error: name is required"; exit 1; fi; \
	npx drizzle-kit generate --name "$$NAME"

db-status:
	@node scripts/db.mjs status production

db-migrate:
	@node scripts/db.mjs status production && \
	printf "Apply pending migrations to the database? [y/N]: " && read -r CONFIRM && \
	if [ "$$CONFIRM" != "y" ] && [ "$$CONFIRM" != "Y" ]; then echo "Aborted."; exit 1; fi && \
	node scripts/db.mjs migrate production

deploy:
	sam build && sam deploy
