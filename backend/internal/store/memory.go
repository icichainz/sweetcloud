package store

import (
	"fmt"
	"slices"
	"sync"
	"time"

	"sweetcloud/backend/internal/models"
)

type MemoryStore struct {
	mu          sync.RWMutex
	projects    []models.Project
	apps        []models.Application
	deployments []models.Deployment
	domains     []models.Domain
	secrets     []models.Secret
	volumes     []models.Volume
	services    []models.Service
	registries  []models.Registry
	backups     []models.BackupJob
	activity    []models.ActivityEvent
}

func NewMemoryStore() *MemoryStore {
	now := time.Now().UTC()

	return &MemoryStore{
		projects: []models.Project{
			{Slug: "commerce", Name: "Commerce", Description: "Customer-facing API, site, queue workers, and persistent data.", Owner: "platform", Environment: "production", Status: "healthy", Budget: "$420/mo"},
			{Slug: "internal-tools", Name: "Internal Tools", Description: "Admin utilities, private services, and automation jobs.", Owner: "operations", Environment: "staging", Status: "attention", Budget: "$120/mo"},
			{Slug: "system", Name: "System", Description: "SweetCloud controller, proxy, registry cache, and shared services.", Owner: "platform", Environment: "system", Status: "healthy", Budget: "$80/mo"},
		},
		apps: []models.Application{
			{Name: "api-production", Project: "commerce", Domain: "api.sweetcloud.local", Image: "ghcr.io/sweetcloud/api:1.8.2", Port: "8080", Status: "running", Health: "healthy", Updated: "4m ago", CPU: "18%", Memory: "420 MB", Replicas: "1/1", CreatedAt: now},
			{Name: "marketing-site", Project: "commerce", Domain: "www.sweetcloud.local", Image: "ghcr.io/sweetcloud/site:stable", Port: "3000", Status: "running", Health: "healthy", Updated: "16m ago", CPU: "6%", Memory: "188 MB", Replicas: "1/1", CreatedAt: now},
			{Name: "worker-queue", Project: "commerce", Domain: "internal", Image: "ghcr.io/sweetcloud/worker:latest", Port: "-", Status: "restarting", Health: "pending", Updated: "1m ago", CPU: "31%", Memory: "612 MB", Replicas: "0/1", CreatedAt: now},
			{Name: "postgres-main", Project: "commerce", Domain: "internal", Image: "postgres:16-alpine", Port: "5432", Status: "running", Health: "healthy", Updated: "2h ago", CPU: "11%", Memory: "1.3 GB", Replicas: "1/1", CreatedAt: now},
		},
		deployments: []models.Deployment{
			{ID: "dep_1042", App: "api-production", Project: "commerce", Event: "Pulled image and recreated service", Actor: "system", Time: "14:42", Duration: "48s", State: "success", Image: "ghcr.io/sweetcloud/api:1.8.2"},
			{ID: "dep_1041", App: "worker-queue", Project: "commerce", Event: "Restart policy triggered after exit code 1", Actor: "docker", Time: "14:38", Duration: "8s", State: "warning", Image: "ghcr.io/sweetcloud/worker:latest"},
			{ID: "dep_1040", App: "marketing-site", Project: "commerce", Event: "Caddy labels synced and certificate checked", Actor: "caddy", Time: "14:12", Duration: "12s", State: "success", Image: "ghcr.io/sweetcloud/site:stable"},
		},
		domains: []models.Domain{
			{Host: "api.sweetcloud.local", App: "api-production", Project: "commerce", Target: "api-production:8080", TLS: "active", Certificate: "managed by Caddy", Updated: "4m ago"},
			{Host: "www.sweetcloud.local", App: "marketing-site", Project: "commerce", Target: "marketing-site:3000", TLS: "active", Certificate: "managed by Caddy", Updated: "16m ago"},
			{Host: "admin.sweetcloud.local", App: "sweetcloud-dashboard", Project: "system", Target: "frontend:3000", TLS: "pending", Certificate: "waiting for DNS", Updated: "31m ago"},
		},
		secrets: []models.Secret{
			{Key: "DATABASE_URL", Scope: "api-production", Project: "commerce", Updated: "2h ago", Status: "synced"},
			{Key: "REGISTRY_TOKEN", Scope: "global", Project: "system", Updated: "1d ago", Status: "synced"},
			{Key: "SENTRY_DSN", Scope: "marketing-site", Project: "commerce", Updated: "3d ago", Status: "unused"},
		},
		volumes: []models.Volume{
			{Name: "postgres_main_data", App: "postgres-main", Project: "commerce", Mount: "/var/lib/postgresql/data", Size: "18.4 GB", Backup: "enabled"},
			{Name: "api_uploads", App: "api-production", Project: "commerce", Mount: "/app/uploads", Size: "2.1 GB", Backup: "enabled"},
			{Name: "caddy_data", App: "system", Project: "system", Mount: "/data", Size: "84 MB", Backup: "disabled"},
		},
		services: []models.Service{
			{Name: "postgres-main", Kind: "Postgres", Project: "commerce", Image: "postgres:16-alpine", Port: "5432", Status: "running"},
			{Name: "redis-main", Kind: "Redis", Project: "commerce", Image: "redis:7-alpine", Port: "6379", Status: "running"},
			{Name: "caddy", Kind: "Proxy", Project: "system", Image: "lucaslorentz/caddy-docker-proxy", Port: "80/443", Status: "running"},
		},
		registries: []models.Registry{
			{Name: "GitHub Container Registry", Host: "ghcr.io", Auth: "token", Status: "connected", Updated: "1d ago"},
			{Name: "Docker Hub", Host: "registry-1.docker.io", Auth: "password", Status: "connected", Updated: "4d ago"},
		},
		backups: []models.BackupJob{
			{Volume: "postgres_main_data", App: "postgres-main", Project: "commerce", Schedule: "02:00 daily", LastRun: "today", Status: "success"},
			{Volume: "api_uploads", App: "api-production", Project: "commerce", Schedule: "03:30 daily", LastRun: "today", Status: "success"},
		},
		activity: []models.ActivityEvent{
			{Event: "Secret DATABASE_URL updated", Actor: "admin", Target: "api-production", Project: "commerce", Time: "15:08", Severity: "info"},
			{Event: "Domain api.sweetcloud.local validated", Actor: "caddy", Target: "domains", Project: "commerce", Time: "14:51", Severity: "success"},
			{Event: "worker-queue restarted", Actor: "docker", Target: "worker-queue", Project: "commerce", Time: "14:38", Severity: "warning"},
		},
	}
}

func (s *MemoryStore) ListProjects() []models.Project {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return slices.Clone(s.projects)
}

func (s *MemoryStore) GetProject(slug string) (models.Project, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	for _, project := range s.projects {
		if project.Slug == slug {
			return project, nil
		}
	}

	return models.Project{}, ErrNotFound
}

func (s *MemoryStore) CreateProject(req models.CreateProjectRequest) (models.Project, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	for _, project := range s.projects {
		if project.Slug == req.Slug {
			return models.Project{}, ErrConflict
		}
	}

	project := models.Project{
		Slug:        req.Slug,
		Name:        req.Name,
		Description: req.Description,
		Owner:       req.Owner,
		Environment: req.Environment,
		Status:      "healthy",
		Budget:      "$0/mo",
	}
	s.projects = append(s.projects, project)
	return project, nil
}

func (s *MemoryStore) ListApplications(project string) []models.Application {
	s.mu.RLock()
	defer s.mu.RUnlock()

	if project == "" {
		return slices.Clone(s.apps)
	}

	var apps []models.Application
	for _, app := range s.apps {
		if app.Project == project {
			apps = append(apps, app)
		}
	}
	return apps
}

func (s *MemoryStore) GetApplication(name string) (models.Application, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	for _, app := range s.apps {
		if app.Name == name {
			return app, nil
		}
	}
	return models.Application{}, ErrNotFound
}

func (s *MemoryStore) CreateApplication(req models.CreateApplicationRequest) (models.Application, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	for _, app := range s.apps {
		if app.Name == req.Name {
			return models.Application{}, ErrConflict
		}
	}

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
	s.apps = append(s.apps, app)
	s.activity = append([]models.ActivityEvent{{
		Event:    fmt.Sprintf("Application %s created", app.Name),
		Actor:    "api",
		Target:   app.Name,
		Project:  app.Project,
		Time:     "now",
		Severity: "success",
	}}, s.activity...)
	return app, nil
}

func (s *MemoryStore) UpdateApplicationRuntime(name string, status string, health string, replicas string) (models.Application, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	for index, app := range s.apps {
		if app.Name == name {
			s.apps[index].Status = status
			s.apps[index].Health = health
			s.apps[index].Replicas = replicas
			s.apps[index].Updated = "now"
			return s.apps[index], nil
		}
	}
	return models.Application{}, ErrNotFound
}

func (s *MemoryStore) ListDeployments(project string) []models.Deployment {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return filterByProject(s.deployments, project, func(item models.Deployment) string { return item.Project })
}

func (s *MemoryStore) GetDeployment(id string) (models.Deployment, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	for _, deployment := range s.deployments {
		if deployment.ID == id {
			return deployment, nil
		}
	}
	return models.Deployment{}, ErrNotFound
}

func (s *MemoryStore) RecordDeployment(deployment models.Deployment) (models.Deployment, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	for _, item := range s.deployments {
		if item.ID == deployment.ID {
			return models.Deployment{}, ErrConflict
		}
	}
	s.deployments = append([]models.Deployment{deployment}, s.deployments...)
	s.activity = append([]models.ActivityEvent{{
		Event:    deployment.Event,
		Actor:    deployment.Actor,
		Target:   deployment.App,
		Project:  deployment.Project,
		Time:     deployment.Time,
		Severity: deploymentStateSeverity(deployment.State),
	}}, s.activity...)
	return deployment, nil
}

func (s *MemoryStore) ListDomains(project string) []models.Domain {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return filterByProject(s.domains, project, func(item models.Domain) string { return item.Project })
}

func (s *MemoryStore) ListSecrets(project string) []models.Secret {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return filterByProject(s.secrets, project, func(item models.Secret) string { return item.Project })
}

func (s *MemoryStore) ListVolumes(project string) []models.Volume {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return filterByProject(s.volumes, project, func(item models.Volume) string { return item.Project })
}

func (s *MemoryStore) ListServices(project string) []models.Service {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return filterByProject(s.services, project, func(item models.Service) string { return item.Project })
}

func (s *MemoryStore) ListRegistries() []models.Registry {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return slices.Clone(s.registries)
}

func (s *MemoryStore) ListBackups(project string) []models.BackupJob {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return filterByProject(s.backups, project, func(item models.BackupJob) string { return item.Project })
}

func (s *MemoryStore) ListActivity(project string) []models.ActivityEvent {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return filterByProject(s.activity, project, func(item models.ActivityEvent) string { return item.Project })
}

func filterByProject[T any](items []T, project string, projectOf func(T) string) []T {
	if project == "" {
		return slices.Clone(items)
	}

	var filtered []T
	for _, item := range items {
		if projectOf(item) == project {
			filtered = append(filtered, item)
		}
	}
	return filtered
}
