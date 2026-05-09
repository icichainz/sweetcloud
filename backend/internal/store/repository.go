package store

import (
	"errors"

	"sweetcloud/backend/internal/models"
)

var (
	ErrNotFound = errors.New("not found")
	ErrConflict = errors.New("already exists")
)

type Repository interface {
	ListProjects() []models.Project
	GetProject(slug string) (models.Project, error)
	CreateProject(req models.CreateProjectRequest) (models.Project, error)

	ListApplications(project string) []models.Application
	GetApplication(name string) (models.Application, error)
	CreateApplication(req models.CreateApplicationRequest) (models.Application, error)
	UpdateApplicationRuntime(name string, status string, health string, replicas string) (models.Application, error)

	ListDeployments(project string) []models.Deployment
	GetDeployment(id string) (models.Deployment, error)
	RecordDeployment(deployment models.Deployment) (models.Deployment, error)

	ListDomains(project string) []models.Domain
	ListSecrets(project string) []models.Secret
	ListVolumes(project string) []models.Volume
	ListServices(project string) []models.Service
	ListRegistries() []models.Registry
	ListBackups(project string) []models.BackupJob
	ListActivity(project string) []models.ActivityEvent
}
