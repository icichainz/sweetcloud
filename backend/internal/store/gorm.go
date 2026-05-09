package store

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"sweetcloud/backend/internal/models"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/postgres"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

type Config struct {
	Driver string
	DSN    string
}

type GormStore struct {
	db *gorm.DB
}

func NewGormStore(cfg Config) (*GormStore, error) {
	driver := cfg.Driver
	if driver == "" {
		driver = "sqlite"
	}

	dsn := cfg.DSN
	if dsn == "" {
		dsn = "data/sweetcloud.db"
	}

	var dialector gorm.Dialector
	switch driver {
	case "sqlite":
		if err := os.MkdirAll(filepath.Dir(dsn), 0o755); err != nil {
			return nil, fmt.Errorf("create sqlite data dir: %w", err)
		}
		dialector = sqlite.Open(dsn)
	case "postgres", "postgresql":
		dialector = postgres.Open(dsn)
	default:
		return nil, fmt.Errorf("unsupported database driver %q", driver)
	}

	db, err := gorm.Open(dialector, &gorm.Config{TranslateError: true})
	if err != nil {
		return nil, fmt.Errorf("open database: %w", err)
	}

	store := &GormStore{db: db}
	if err := store.migrate(); err != nil {
		return nil, err
	}
	if err := store.seed(); err != nil {
		return nil, err
	}
	return store, nil
}

func (s *GormStore) migrate() error {
	if err := s.db.AutoMigrate(
		&models.Project{},
		&models.User{},
		&models.Application{},
		&models.Deployment{},
		&models.Domain{},
		&models.Secret{},
		&models.Volume{},
		&models.Service{},
		&models.Registry{},
		&models.BackupJob{},
		&models.ActivityEvent{},
	); err != nil {
		return fmt.Errorf("migrate database: %w", err)
	}
	return nil
}

func (s *GormStore) Stats() (map[string]int64, error) {
	stats := map[string]int64{}
	modelsToCount := map[string]any{
		"users":        &models.User{},
		"projects":     &models.Project{},
		"applications": &models.Application{},
		"deployments":  &models.Deployment{},
		"domains":      &models.Domain{},
		"secrets":      &models.Secret{},
		"volumes":      &models.Volume{},
		"services":     &models.Service{},
		"registries":   &models.Registry{},
		"backups":      &models.BackupJob{},
		"activity":     &models.ActivityEvent{},
	}

	for name, model := range modelsToCount {
		var count int64
		if err := s.db.Model(model).Count(&count).Error; err != nil {
			return nil, err
		}
		stats[name] = count
	}

	return stats, nil
}

func (s *GormStore) CreateUser(req models.CreateUserRequest) (models.User, error) {
	role := strings.TrimSpace(req.Role)
	if role == "" {
		role = "admin"
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return models.User{}, err
	}

	user := models.User{
		Email:        strings.ToLower(strings.TrimSpace(req.Email)),
		Name:         strings.TrimSpace(req.Name),
		Role:         role,
		PasswordHash: string(hash),
		Active:       true,
	}
	if err := s.db.Create(&user).Error; err != nil {
		return models.User{}, mapError(err)
	}
	return user, nil
}

func (s *GormStore) ListUsers() ([]models.User, error) {
	var users []models.User
	if err := s.db.Order("email").Find(&users).Error; err != nil {
		return nil, err
	}
	return users, nil
}

func (s *GormStore) DisableUser(email string) (models.User, error) {
	var user models.User
	if err := s.db.First(&user, "email = ?", strings.ToLower(strings.TrimSpace(email))).Error; err != nil {
		return models.User{}, mapError(err)
	}

	now := time.Now().UTC()
	user.Active = false
	user.DisabledAt = &now
	if err := s.db.Save(&user).Error; err != nil {
		return models.User{}, mapError(err)
	}
	return user, nil
}

func (s *GormStore) seed() error {
	var count int64
	if err := s.db.Model(&models.Project{}).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	now := time.Now().UTC()
	return s.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&[]models.Project{
			{Slug: "commerce", Name: "Commerce", Description: "Customer-facing API, site, queue workers, and persistent data.", Owner: "platform", Environment: "production", Status: "healthy", Budget: "$420/mo"},
			{Slug: "internal-tools", Name: "Internal Tools", Description: "Admin utilities, private services, and automation jobs.", Owner: "operations", Environment: "staging", Status: "attention", Budget: "$120/mo"},
			{Slug: "system", Name: "System", Description: "SweetCloud controller, proxy, registry cache, and shared services.", Owner: "platform", Environment: "system", Status: "healthy", Budget: "$80/mo"},
		}).Error; err != nil {
			return err
		}

		if err := tx.Create(&[]models.Application{
			{Name: "api-production", Project: "commerce", Domain: "api.sweetcloud.local", Image: "ghcr.io/sweetcloud/api:1.8.2", Port: "8080", Status: "running", Health: "healthy", Updated: "4m ago", CPU: "18%", Memory: "420 MB", Replicas: "1/1", CreatedAt: now},
			{Name: "marketing-site", Project: "commerce", Domain: "www.sweetcloud.local", Image: "ghcr.io/sweetcloud/site:stable", Port: "3000", Status: "running", Health: "healthy", Updated: "16m ago", CPU: "6%", Memory: "188 MB", Replicas: "1/1", CreatedAt: now},
			{Name: "worker-queue", Project: "commerce", Domain: "internal", Image: "ghcr.io/sweetcloud/worker:latest", Port: "-", Status: "restarting", Health: "pending", Updated: "1m ago", CPU: "31%", Memory: "612 MB", Replicas: "0/1", CreatedAt: now},
			{Name: "postgres-main", Project: "commerce", Domain: "internal", Image: "postgres:16-alpine", Port: "5432", Status: "running", Health: "healthy", Updated: "2h ago", CPU: "11%", Memory: "1.3 GB", Replicas: "1/1", CreatedAt: now},
		}).Error; err != nil {
			return err
		}

		if err := tx.Create(&[]models.Deployment{
			{ID: "dep_1042", App: "api-production", Project: "commerce", Event: "Pulled image and recreated service", Actor: "system", Time: "14:42", Duration: "48s", State: "success", Image: "ghcr.io/sweetcloud/api:1.8.2"},
			{ID: "dep_1041", App: "worker-queue", Project: "commerce", Event: "Restart policy triggered after exit code 1", Actor: "docker", Time: "14:38", Duration: "8s", State: "warning", Image: "ghcr.io/sweetcloud/worker:latest"},
			{ID: "dep_1040", App: "marketing-site", Project: "commerce", Event: "Caddy labels synced and certificate checked", Actor: "caddy", Time: "14:12", Duration: "12s", State: "success", Image: "ghcr.io/sweetcloud/site:stable"},
		}).Error; err != nil {
			return err
		}

		if err := tx.Create(&[]models.Domain{
			{Host: "api.sweetcloud.local", App: "api-production", Project: "commerce", Target: "api-production:8080", TLS: "active", Certificate: "managed by Caddy", Updated: "4m ago"},
			{Host: "www.sweetcloud.local", App: "marketing-site", Project: "commerce", Target: "marketing-site:3000", TLS: "active", Certificate: "managed by Caddy", Updated: "16m ago"},
			{Host: "admin.sweetcloud.local", App: "sweetcloud-dashboard", Project: "system", Target: "frontend:3000", TLS: "pending", Certificate: "waiting for DNS", Updated: "31m ago"},
		}).Error; err != nil {
			return err
		}

		if err := tx.Create(&[]models.Secret{
			{Key: "DATABASE_URL", Scope: "api-production", Project: "commerce", Updated: "2h ago", Status: "synced"},
			{Key: "REGISTRY_TOKEN", Scope: "global", Project: "system", Updated: "1d ago", Status: "synced"},
			{Key: "SENTRY_DSN", Scope: "marketing-site", Project: "commerce", Updated: "3d ago", Status: "unused"},
		}).Error; err != nil {
			return err
		}

		if err := tx.Create(&[]models.Volume{
			{Name: "postgres_main_data", App: "postgres-main", Project: "commerce", Mount: "/var/lib/postgresql/data", Size: "18.4 GB", Backup: "enabled"},
			{Name: "api_uploads", App: "api-production", Project: "commerce", Mount: "/app/uploads", Size: "2.1 GB", Backup: "enabled"},
			{Name: "caddy_data", App: "system", Project: "system", Mount: "/data", Size: "84 MB", Backup: "disabled"},
		}).Error; err != nil {
			return err
		}

		if err := tx.Create(&[]models.Service{
			{Name: "postgres-main", Kind: "Postgres", Project: "commerce", Image: "postgres:16-alpine", Port: "5432", Status: "running"},
			{Name: "redis-main", Kind: "Redis", Project: "commerce", Image: "redis:7-alpine", Port: "6379", Status: "running"},
			{Name: "caddy", Kind: "Proxy", Project: "system", Image: "lucaslorentz/caddy-docker-proxy", Port: "80/443", Status: "running"},
		}).Error; err != nil {
			return err
		}

		if err := tx.Create(&[]models.Registry{
			{Name: "GitHub Container Registry", Host: "ghcr.io", Auth: "token", Status: "connected", Updated: "1d ago"},
			{Name: "Docker Hub", Host: "registry-1.docker.io", Auth: "password", Status: "connected", Updated: "4d ago"},
		}).Error; err != nil {
			return err
		}

		if err := tx.Create(&[]models.BackupJob{
			{Volume: "postgres_main_data", App: "postgres-main", Project: "commerce", Schedule: "02:00 daily", LastRun: "today", Status: "success"},
			{Volume: "api_uploads", App: "api-production", Project: "commerce", Schedule: "03:30 daily", LastRun: "today", Status: "success"},
		}).Error; err != nil {
			return err
		}

		return tx.Create(&[]models.ActivityEvent{
			{Event: "Secret DATABASE_URL updated", Actor: "admin", Target: "api-production", Project: "commerce", Time: "15:08", Severity: "info"},
			{Event: "Domain api.sweetcloud.local validated", Actor: "caddy", Target: "domains", Project: "commerce", Time: "14:51", Severity: "success"},
			{Event: "worker-queue restarted", Actor: "docker", Target: "worker-queue", Project: "commerce", Time: "14:38", Severity: "warning"},
		}).Error
	})
}

func (s *GormStore) ListProjects() []models.Project {
	var projects []models.Project
	s.db.Order("slug").Find(&projects)
	return projects
}

func (s *GormStore) GetProject(slug string) (models.Project, error) {
	var project models.Project
	if err := s.db.First(&project, "slug = ?", slug).Error; err != nil {
		return models.Project{}, mapError(err)
	}
	return project, nil
}

func (s *GormStore) CreateProject(req models.CreateProjectRequest) (models.Project, error) {
	project := models.Project{
		Slug:        req.Slug,
		Name:        req.Name,
		Description: req.Description,
		Owner:       req.Owner,
		Environment: req.Environment,
		Status:      "healthy",
		Budget:      "$0/mo",
	}
	if err := s.db.Create(&project).Error; err != nil {
		return models.Project{}, mapError(err)
	}
	return project, nil
}

func (s *GormStore) ListApplications(project string) []models.Application {
	var apps []models.Application
	projectQuery(s.db, project).Order("name").Find(&apps)
	return apps
}

func (s *GormStore) GetApplication(name string) (models.Application, error) {
	var app models.Application
	if err := s.db.First(&app, "name = ?", name).Error; err != nil {
		return models.Application{}, mapError(err)
	}
	return app, nil
}

func (s *GormStore) CreateApplication(req models.CreateApplicationRequest) (models.Application, error) {
	app := models.Application{
		Name:      req.Name,
		Project:   req.Project,
		Domain:    req.Domain,
		Image:     req.Image,
		Port:      req.Port,
		Status:    "created",
		Health:    "pending",
		Updated:   "now",
		CPU:       "0%",
		Memory:    "0 MB",
		Replicas:  "0/1",
		Env:       req.Env,
		CreatedAt: time.Now().UTC(),
	}
	err := s.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&app).Error; err != nil {
			return err
		}
		return tx.Create(&models.ActivityEvent{
			Event:    fmt.Sprintf("Application %s created", app.Name),
			Actor:    "api",
			Target:   app.Name,
			Project:  app.Project,
			Time:     "now",
			Severity: "success",
		}).Error
	})
	if err != nil {
		return models.Application{}, mapError(err)
	}
	return app, nil
}

func (s *GormStore) UpdateApplicationRuntime(name string, status string, health string, replicas string) (models.Application, error) {
	var app models.Application
	if err := s.db.First(&app, "name = ?", name).Error; err != nil {
		return models.Application{}, mapError(err)
	}

	app.Status = status
	app.Health = health
	app.Replicas = replicas
	app.Updated = "now"
	if err := s.db.Save(&app).Error; err != nil {
		return models.Application{}, mapError(err)
	}
	return app, nil
}

func (s *GormStore) ListDeployments(project string) []models.Deployment {
	var deployments []models.Deployment
	projectQuery(s.db, project).Order("id desc").Find(&deployments)
	return deployments
}

func (s *GormStore) GetDeployment(id string) (models.Deployment, error) {
	var deployment models.Deployment
	if err := s.db.First(&deployment, "id = ?", id).Error; err != nil {
		return models.Deployment{}, mapError(err)
	}
	return deployment, nil
}

func (s *GormStore) RecordDeployment(deployment models.Deployment) (models.Deployment, error) {
	if err := s.db.Create(&deployment).Error; err != nil {
		return models.Deployment{}, mapError(err)
	}

	activity := models.ActivityEvent{
		Event:    deployment.Event,
		Actor:    deployment.Actor,
		Target:   deployment.App,
		Project:  deployment.Project,
		Time:     deployment.Time,
		Severity: deploymentStateSeverity(deployment.State),
	}
	if err := s.db.Create(&activity).Error; err != nil {
		return models.Deployment{}, mapError(err)
	}

	return deployment, nil
}

func (s *GormStore) ListDomains(project string) []models.Domain {
	var domains []models.Domain
	projectQuery(s.db, project).Order("host").Find(&domains)
	return domains
}

func (s *GormStore) ListSecrets(project string) []models.Secret {
	var secrets []models.Secret
	projectQuery(s.db, project).Order("key").Find(&secrets)
	return secrets
}

func (s *GormStore) ListVolumes(project string) []models.Volume {
	var volumes []models.Volume
	projectQuery(s.db, project).Order("name").Find(&volumes)
	return volumes
}

func (s *GormStore) ListServices(project string) []models.Service {
	var services []models.Service
	projectQuery(s.db, project).Order("name").Find(&services)
	return services
}

func (s *GormStore) ListRegistries() []models.Registry {
	var registries []models.Registry
	s.db.Order("host").Find(&registries)
	return registries
}

func (s *GormStore) ListBackups(project string) []models.BackupJob {
	var backups []models.BackupJob
	projectQuery(s.db, project).Order("volume").Find(&backups)
	return backups
}

func (s *GormStore) ListActivity(project string) []models.ActivityEvent {
	var activity []models.ActivityEvent
	projectQuery(s.db, project).Order("id desc").Find(&activity)
	return activity
}

func projectQuery(db *gorm.DB, project string) *gorm.DB {
	if project == "" {
		return db
	}
	return db.Where("project = ?", project)
}

func deploymentStateSeverity(state string) string {
	switch state {
	case "success":
		return "success"
	case "failed", "warning":
		return "warning"
	default:
		return "info"
	}
}

func mapError(err error) error {
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return ErrNotFound
	}
	if errors.Is(err, gorm.ErrDuplicatedKey) {
		return ErrConflict
	}
	return err
}
