# Database and deploy commands. DB_URL comes from Secrets Manager:
# dev/habit-tracker = Neon development branch, prod/habit-tracker =
# production. Uses your AWS CLI login. Schema lives in src/db/schema.mjs.
#
#   make db-generate              write a migration from schema changes (no DB)
#   make db-migrate-dev           apply pending migrations to development
#   make db-migrate-prod          apply pending migrations to production (asks first)
#   make db-status-dev / -prod    list applied and pending migrations
#   make deploy-dev               sam build + deploy the habit-tracker-dev stack
#   make deploy-prod              same for habit-tracker-prod

.PHONY: db-generate db-migrate-dev db-migrate-prod db-status-dev db-status-prod deploy-dev deploy-prod

db-generate:
	@printf "Migration name (e.g. add_habit_goal): "; read -r NAME; \
	if [ -z "$$NAME" ]; then echo "Error: name is required"; exit 1; fi; \
	npx drizzle-kit generate --name "$$NAME"

db-migrate-dev:
	@node scripts/db.mjs migrate development

db-migrate-prod:
	@node scripts/db.mjs status production && \
	printf "Apply pending migrations to PRODUCTION? [y/N]: " && read -r CONFIRM && \
	if [ "$$CONFIRM" != "y" ] && [ "$$CONFIRM" != "Y" ]; then echo "Aborted."; exit 1; fi && \
	node scripts/db.mjs migrate production

db-status-dev:
	@node scripts/db.mjs status development

db-status-prod:
	@node scripts/db.mjs status production

deploy-dev:
	sam build && sam deploy --config-env dev

deploy-prod:
	sam build && sam deploy --config-env prod
