package models

import "time"

type User struct {
	ID           uint       `json:"id" gorm:"primaryKey"`
	Email        string     `json:"email" gorm:"uniqueIndex;not null"`
	Name         string     `json:"name"`
	Role         string     `json:"role"`
	PasswordHash string     `json:"-"`
	Active       bool       `json:"active"`
	CreatedAt    time.Time  `json:"created_at"`
	UpdatedAt    time.Time  `json:"updated_at"`
	DisabledAt   *time.Time `json:"disabled_at,omitempty"`
}

type Project struct {
	Slug        string `json:"slug" gorm:"primaryKey"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Owner       string `json:"owner"`
	Environment string `json:"environment"`
	Status      string `json:"status"`
	Budget      string `json:"budget"`
}

type Application struct {
	Name      string            `json:"name" gorm:"primaryKey"`
	Project   string            `json:"project"`
	Domain    string            `json:"domain"`
	Image     string            `json:"image"`
	Port      string            `json:"port"`
	Status    string            `json:"status"`
	Health    string            `json:"health"`
	Updated   string            `json:"updated"`
	CPU       string            `json:"cpu"`
	Memory    string            `json:"memory"`
	Replicas  string            `json:"replicas"`
	Env       map[string]string `json:"env,omitempty" gorm:"serializer:json"`
	CreatedAt time.Time         `json:"created_at"`
}

type Deployment struct {
	ID       string `json:"id" gorm:"primaryKey"`
	App      string `json:"app"`
	Project  string `json:"project"`
	Event    string `json:"event"`
	Actor    string `json:"actor"`
	Time     string `json:"time"`
	Duration string `json:"duration"`
	State    string `json:"state"`
	Image    string `json:"image"`
}

type Domain struct {
	Host        string `json:"host" gorm:"primaryKey"`
	App         string `json:"app"`
	Project     string `json:"project"`
	Target      string `json:"target"`
	TLS         string `json:"tls"`
	Certificate string `json:"certificate"`
	Updated     string `json:"updated"`
}

type Secret struct {
	Key     string `json:"key" gorm:"primaryKey"`
	Scope   string `json:"scope" gorm:"primaryKey"`
	Project string `json:"project" gorm:"primaryKey"`
	Updated string `json:"updated"`
	Status  string `json:"status"`
}

type Volume struct {
	Name    string `json:"name" gorm:"primaryKey"`
	App     string `json:"app"`
	Project string `json:"project"`
	Mount   string `json:"mount"`
	Size    string `json:"size"`
	Backup  string `json:"backup"`
}

type Service struct {
	Name    string `json:"name" gorm:"primaryKey"`
	Kind    string `json:"kind"`
	Project string `json:"project"`
	Image   string `json:"image"`
	Port    string `json:"port"`
	Status  string `json:"status"`
}

type Registry struct {
	Name    string `json:"name"`
	Host    string `json:"host" gorm:"primaryKey"`
	Auth    string `json:"auth"`
	Status  string `json:"status"`
	Updated string `json:"updated"`
}

type BackupJob struct {
	Volume   string `json:"volume" gorm:"primaryKey"`
	App      string `json:"app"`
	Project  string `json:"project"`
	Schedule string `json:"schedule"`
	LastRun  string `json:"last_run"`
	Status   string `json:"status"`
}

type ActivityEvent struct {
	ID       uint   `json:"id" gorm:"primaryKey"`
	Event    string `json:"event"`
	Actor    string `json:"actor"`
	Target   string `json:"target"`
	Project  string `json:"project"`
	Time     string `json:"time"`
	Severity string `json:"severity"`
}

type Health struct {
	Status    string    `json:"status"`
	Service   string    `json:"service"`
	Timestamp time.Time `json:"timestamp"`
}

type CreateProjectRequest struct {
	Slug        string `json:"slug"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Owner       string `json:"owner"`
	Environment string `json:"environment"`
}

type CreateApplicationRequest struct {
	Name    string            `json:"name"`
	Project string            `json:"project"`
	Domain  string            `json:"domain"`
	Image   string            `json:"image"`
	Port    string            `json:"port"`
	Env     map[string]string `json:"env"`
}

type DeployApplicationRequest struct {
	Pull bool `json:"pull"`
}

type DeployApplicationResult struct {
	Application string     `json:"application"`
	Project     string     `json:"project"`
	ComposeFile string     `json:"compose_file"`
	EnvFile     string     `json:"env_file"`
	Deployment  Deployment `json:"deployment"`
	Output      string     `json:"output"`
}

type CreateUserRequest struct {
	Email    string
	Name     string
	Role     string
	Password string
}
