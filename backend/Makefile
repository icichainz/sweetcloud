DB_DRIVER ?= sqlite
DB_DSN ?= data/sweetcloud.db
CTL = SWEETCLOUD_DB_DRIVER=$(DB_DRIVER) SWEETCLOUD_DB_DSN=$(DB_DSN) go run ./cmd/sweetcloudctl

.PHONY: run test db-stats db-migrate users-list projects-list apps-list

run:
	go run ./cmd/sweetcloudd

test:
	go test ./...

db-migrate:
	$(CTL) db migrate

db-stats:
	$(CTL) db stats

users-list:
	$(CTL) users list

projects-list:
	$(CTL) projects list

apps-list:
	$(CTL) apps list

apps-deploy:
	$(CTL) apps deploy --name $(APP)
