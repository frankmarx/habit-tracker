# Database and deploy commands. DB_URL comes from Secrets Manager:
# local/habit-tracker = Neon local branch (test data), prod/habit-tracker =
# production. Uses your AWS CLI login. Schema lives in src/db/schema.mjs.
#
#   make db-generate              write a migration from schema changes (no DB)
#   make db-migrate-local         apply pending migrations to the local branch
#   make db-migrate-prod          apply pending migrations to production (asks first)
#   make db-status-local / -prod  list applied and pending migrations
#   make deploy                   sam build + sam deploy (the habit-tracker stack)

.PHONY: db-generate db-migrate-local db-migrate-prod db-status-local db-status-prod deploy

db-generate:
	@printf "Migration name (e.g. add_habit_goal): "; read -r NAME; \
	if [ -z "$$NAME" ]; then echo "Error: name is required"; exit 1; fi; \
	npx drizzle-kit generate --name "$$NAME"

db-migrate-local:
	@node scripts/db.mjs migrate local

db-migrate-prod:
	@node scripts/db.mjs status production && \
	printf "Apply pending migrations to PRODUCTION? [y/N]: " && read -r CONFIRM && \
	if [ "$$CONFIRM" != "y" ] && [ "$$CONFIRM" != "Y" ]; then echo "Aborted."; exit 1; fi && \
	node scripts/db.mjs migrate production

db-status-local:
	@node scripts/db.mjs status local

db-status-prod:
	@node scripts/db.mjs status production

deploy:
	sam build && sam deploy
