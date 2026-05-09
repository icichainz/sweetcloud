package main

import (
	"context"
	"encoding/json"
	"flag"
	"fmt"
	"os"
	"sort"
	"strings"
	"time"

	"sweetcloud/backend/internal/deploy"
	"sweetcloud/backend/internal/models"
	"sweetcloud/backend/internal/store"
)

func main() {
	if len(os.Args) < 2 {
		usage()
		os.Exit(2)
	}

	repo, err := openStore()
	if err != nil {
		fatal(err)
	}

	args := os.Args[1:]
	switch args[0] {
	case "help", "-h", "--help":
		usage()
	case "db":
		handleDB(repo, args[1:])
	case "users":
		handleUsers(repo, args[1:])
	case "projects":
		handleProjects(repo, args[1:])
	case "apps":
		handleApps(repo, args[1:])
	case "list":
		handleList(repo, args[1:])
	default:
		fatalf("unknown command %q\n\nRun sweetcloudctl help", args[0])
	}
}

func openStore() (*store.GormStore, error) {
	return store.NewGormStore(store.Config{
		Driver: getenv("SWEETCLOUD_DB_DRIVER", "sqlite"),
		DSN:    getenv("SWEETCLOUD_DB_DSN", "data/sweetcloud.db"),
	})
}

func handleDB(repo *store.GormStore, args []string) {
	if len(args) == 0 {
		fatal("missing db subcommand")
	}

	switch args[0] {
	case "migrate":
		fmt.Println("database migrated and seed data checked")
	case "stats":
		stats, err := repo.Stats()
		if err != nil {
			fatal(err)
		}
		keys := make([]string, 0, len(stats))
		for key := range stats {
			keys = append(keys, key)
		}
		sort.Strings(keys)
		for _, key := range keys {
			fmt.Printf("%-14s %d\n", key, stats[key])
		}
	default:
		fatalf("unknown db subcommand %q", args[0])
	}
}

func handleUsers(repo *store.GormStore, args []string) {
	if len(args) == 0 {
		fatal("missing users subcommand")
	}

	switch args[0] {
	case "create":
		fs := flag.NewFlagSet("users create", flag.ExitOnError)
		email := fs.String("email", "", "email address")
		name := fs.String("name", "", "display name")
		role := fs.String("role", "admin", "role name")
		password := fs.String("password", "", "password")
		mustParse(fs, args[1:])

		if *email == "" || *password == "" {
			fatal("users create requires --email and --password")
		}

		user, err := repo.CreateUser(models.CreateUserRequest{
			Email:    *email,
			Name:     *name,
			Role:     *role,
			Password: *password,
		})
		if err != nil {
			fatal(err)
		}
		fmt.Printf("created user %s (%s)\n", user.Email, user.Role)
	case "list":
		users, err := repo.ListUsers()
		if err != nil {
			fatal(err)
		}
		for _, user := range users {
			status := "disabled"
			if user.Active {
				status = "active"
			}
			fmt.Printf("%-28s %-18s %-10s %s\n", user.Email, user.Name, user.Role, status)
		}
	case "disable":
		fs := flag.NewFlagSet("users disable", flag.ExitOnError)
		email := fs.String("email", "", "email address")
		mustParse(fs, args[1:])
		if *email == "" {
			fatal("users disable requires --email")
		}

		user, err := repo.DisableUser(*email)
		if err != nil {
			fatal(err)
		}
		fmt.Printf("disabled user %s\n", user.Email)
	default:
		fatalf("unknown users subcommand %q", args[0])
	}
}

func handleProjects(repo *store.GormStore, args []string) {
	if len(args) == 0 {
		fatal("missing projects subcommand")
	}

	switch args[0] {
	case "list":
		for _, project := range repo.ListProjects() {
			fmt.Printf("%-18s %-18s %-12s %s\n", project.Slug, project.Owner, project.Environment, project.Status)
		}
	case "create":
		fs := flag.NewFlagSet("projects create", flag.ExitOnError)
		slug := fs.String("slug", "", "project slug")
		name := fs.String("name", "", "project name")
		owner := fs.String("owner", "platform", "owner")
		environment := fs.String("environment", "production", "environment")
		description := fs.String("description", "", "description")
		mustParse(fs, args[1:])
		if *slug == "" || *name == "" {
			fatal("projects create requires --slug and --name")
		}

		project, err := repo.CreateProject(models.CreateProjectRequest{
			Slug:        *slug,
			Name:        *name,
			Owner:       *owner,
			Environment: *environment,
			Description: *description,
		})
		if err != nil {
			fatal(err)
		}
		fmt.Printf("created project %s\n", project.Slug)
	default:
		fatalf("unknown projects subcommand %q", args[0])
	}
}

func handleApps(repo *store.GormStore, args []string) {
	if len(args) == 0 {
		fatal("missing apps subcommand")
	}

	switch args[0] {
	case "list":
		fs := flag.NewFlagSet("apps list", flag.ExitOnError)
		project := fs.String("project", "", "project slug")
		mustParse(fs, args[1:])
		for _, app := range repo.ListApplications(*project) {
			fmt.Printf("%-22s %-12s %-12s %s\n", app.Name, app.Project, app.Status, app.Image)
		}
	case "create":
		fs := flag.NewFlagSet("apps create", flag.ExitOnError)
		name := fs.String("name", "", "application name")
		project := fs.String("project", "", "project slug")
		image := fs.String("image", "", "container image")
		domain := fs.String("domain", "internal", "domain")
		port := fs.String("port", "", "internal port")
		env := fs.String("env", "", "comma-separated KEY=VALUE pairs")
		mustParse(fs, args[1:])
		if *name == "" || *project == "" || *image == "" {
			fatal("apps create requires --name, --project, and --image")
		}

		app, err := repo.CreateApplication(models.CreateApplicationRequest{
			Name:    *name,
			Project: *project,
			Image:   *image,
			Domain:  *domain,
			Port:    *port,
			Env:     parseEnv(*env),
		})
		if err != nil {
			fatal(err)
		}
		fmt.Printf("created application %s in project %s\n", app.Name, app.Project)
	case "deploy":
		fs := flag.NewFlagSet("apps deploy", flag.ExitOnError)
		name := fs.String("name", "", "application name")
		pull := fs.Bool("pull", true, "pull image before compose up")
		mustParse(fs, args[1:])
		if *name == "" {
			fatal("apps deploy requires --name")
		}

		manager := deploy.NewManager(repo, deploy.Config{
			AppsDir:       getenv("SWEETCLOUD_APPS_DIR", "/var/lib/sweetcloud/apps"),
			Network:       getenv("SWEETCLOUD_APPS_NETWORK", "sweetcloud_apps"),
			ComposeBinary: getenv("SWEETCLOUD_COMPOSE_BINARY", "docker"),
		})
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Minute)
		defer cancel()
		result, err := manager.Deploy(ctx, *name, models.DeployApplicationRequest{Pull: *pull})
		if err != nil {
			fmt.Print(result.Output)
			fatal(err)
		}
		fmt.Printf("deployed %s: %s\n", result.Application, result.Deployment.State)
		fmt.Printf("compose: %s\n", result.ComposeFile)
	case "logs":
		fs := flag.NewFlagSet("apps logs", flag.ExitOnError)
		name := fs.String("name", "", "application name")
		tail := fs.String("tail", "200", "number of log lines")
		mustParse(fs, args[1:])
		if *name == "" {
			fatal("apps logs requires --name")
		}

		manager := deploy.NewManager(repo, deploy.Config{
			AppsDir:       getenv("SWEETCLOUD_APPS_DIR", "/var/lib/sweetcloud/apps"),
			Network:       getenv("SWEETCLOUD_APPS_NETWORK", "sweetcloud_apps"),
			ComposeBinary: getenv("SWEETCLOUD_COMPOSE_BINARY", "docker"),
		})
		ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()
		logs, err := manager.Logs(ctx, *name, *tail)
		if err != nil {
			fatal(err)
		}
		fmt.Print(logs)
	default:
		fatalf("unknown apps subcommand %q", args[0])
	}
}

func handleList(repo *store.GormStore, args []string) {
	if len(args) == 0 {
		fatal("missing resource type")
	}

	fs := flag.NewFlagSet("list", flag.ExitOnError)
	project := fs.String("project", "", "project slug")
	format := fs.String("format", "table", "table or json")
	mustParse(fs, args[1:])

	var payload any
	switch args[0] {
	case "deployments":
		payload = repo.ListDeployments(*project)
	case "domains":
		payload = repo.ListDomains(*project)
	case "secrets":
		payload = repo.ListSecrets(*project)
	case "volumes":
		payload = repo.ListVolumes(*project)
	case "services":
		payload = repo.ListServices(*project)
	case "registries":
		payload = repo.ListRegistries()
	case "backups":
		payload = repo.ListBackups(*project)
	case "activity":
		payload = repo.ListActivity(*project)
	default:
		fatalf("unknown resource type %q", args[0])
	}

	if *format == "json" {
		writeJSON(payload)
		return
	}
	writeTable(args[0], payload)
}

func writeTable(kind string, payload any) {
	switch rows := payload.(type) {
	case []models.Deployment:
		for _, row := range rows {
			fmt.Printf("%-10s %-22s %-12s %s\n", row.ID, row.App, row.State, row.Event)
		}
	case []models.Domain:
		for _, row := range rows {
			fmt.Printf("%-28s %-22s %-10s %s\n", row.Host, row.App, row.TLS, row.Target)
		}
	case []models.Secret:
		for _, row := range rows {
			fmt.Printf("%-24s %-18s %-12s %s\n", row.Key, row.Scope, row.Project, row.Status)
		}
	case []models.Volume:
		for _, row := range rows {
			fmt.Printf("%-24s %-18s %-10s %s\n", row.Name, row.App, row.Size, row.Backup)
		}
	case []models.Service:
		for _, row := range rows {
			fmt.Printf("%-18s %-12s %-12s %s\n", row.Name, row.Kind, row.Status, row.Image)
		}
	case []models.Registry:
		for _, row := range rows {
			fmt.Printf("%-28s %-28s %-12s %s\n", row.Name, row.Host, row.Auth, row.Status)
		}
	case []models.BackupJob:
		for _, row := range rows {
			fmt.Printf("%-24s %-18s %-14s %s\n", row.Volume, row.App, row.Schedule, row.Status)
		}
	case []models.ActivityEvent:
		for _, row := range rows {
			fmt.Printf("%-8s %-12s %-18s %s\n", row.Time, row.Actor, row.Target, row.Event)
		}
	default:
		fatalf("cannot render %s as table", kind)
	}
}

func parseEnv(raw string) map[string]string {
	env := map[string]string{}
	if strings.TrimSpace(raw) == "" {
		return env
	}

	for _, pair := range strings.Split(raw, ",") {
		key, value, ok := strings.Cut(pair, "=")
		if !ok {
			continue
		}
		env[strings.TrimSpace(key)] = strings.TrimSpace(value)
	}
	return env
}

func writeJSON(value any) {
	encoder := json.NewEncoder(os.Stdout)
	encoder.SetIndent("", "  ")
	if err := encoder.Encode(value); err != nil {
		fatal(err)
	}
}

func mustParse(fs *flag.FlagSet, args []string) {
	if err := fs.Parse(args); err != nil {
		fatal(err)
	}
}

func getenv(key string, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}

func fatal(err any) {
	fmt.Fprintln(os.Stderr, "error:", err)
	os.Exit(1)
}

func fatalf(format string, args ...any) {
	fatal(fmt.Sprintf(format, args...))
}

func usage() {
	fmt.Print(`sweetcloudctl manages SweetCloud from the command line.

Usage:
  sweetcloudctl db migrate
  sweetcloudctl db stats

  sweetcloudctl users create --email admin@example.com --name "Admin" --password secret [--role admin]
  sweetcloudctl users list
  sweetcloudctl users disable --email admin@example.com

  sweetcloudctl projects list
  sweetcloudctl projects create --slug commerce --name Commerce [--owner platform] [--environment production]

  sweetcloudctl apps list [--project commerce]
  sweetcloudctl apps create --name api --project commerce --image nginx:alpine [--domain api.example.com] [--port 80] [--env A=B,C=D]
  sweetcloudctl apps deploy --name api [--pull=false]
  sweetcloudctl apps logs --name api [--tail 200]

  sweetcloudctl list deployments|domains|secrets|volumes|services|registries|backups|activity [--project commerce] [--format json]

Environment:
  SWEETCLOUD_DB_DRIVER=sqlite|postgres
  SWEETCLOUD_DB_DSN=data/sweetcloud.db

`)
}
