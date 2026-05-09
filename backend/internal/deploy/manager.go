package deploy

import (
	"bytes"
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"

	"sweetcloud/backend/internal/models"
	"sweetcloud/backend/internal/store"
)

type Config struct {
	AppsDir       string
	Network       string
	ComposeBinary string
}

type Manager struct {
	repo          store.Repository
	appsDir       string
	network       string
	composeBinary string
}

func NewManager(repo store.Repository, cfg Config) *Manager {
	appsDir := cfg.AppsDir
	if appsDir == "" {
		appsDir = "/var/lib/sweetcloud/apps"
	}

	network := cfg.Network
	if network == "" {
		network = "sweetcloud_apps"
	}

	composeBinary := cfg.ComposeBinary
	if composeBinary == "" {
		composeBinary = "docker"
	}

	return &Manager{
		repo:          repo,
		appsDir:       appsDir,
		network:       network,
		composeBinary: composeBinary,
	}
}

func (m *Manager) Deploy(ctx context.Context, appName string, req models.DeployApplicationRequest) (models.DeployApplicationResult, error) {
	start := time.Now()
	app, err := m.repo.GetApplication(appName)
	if err != nil {
		return models.DeployApplicationResult{}, err
	}

	paths, err := m.writeProject(app)
	if err != nil {
		return models.DeployApplicationResult{}, err
	}

	var output bytes.Buffer
	state := "success"
	event := "Generated compose project and deployed service"
	if req.Pull {
		if err := m.runCompose(ctx, paths.dir, &output, "pull"); err != nil {
			state = "failed"
			event = "Image pull failed"
		}
	}
	if state == "success" {
		if err := m.runCompose(ctx, paths.dir, &output, "up", "-d"); err != nil {
			state = "failed"
			event = "Compose up failed"
		}
	}

	duration := time.Since(start).Round(time.Millisecond).String()
	deployment := models.Deployment{
		ID:       fmt.Sprintf("dep_%d", time.Now().UnixNano()),
		App:      app.Name,
		Project:  app.Project,
		Event:    event,
		Actor:    "sweetcloud",
		Time:     time.Now().Format("15:04"),
		Duration: duration,
		State:    state,
		Image:    app.Image,
	}
	deployment, recordErr := m.repo.RecordDeployment(deployment)
	if recordErr != nil {
		return models.DeployApplicationResult{}, recordErr
	}

	if state == "success" {
		_, _ = m.repo.UpdateApplicationRuntime(app.Name, "running", "pending", "1/1")
	} else {
		_, _ = m.repo.UpdateApplicationRuntime(app.Name, "failed", "unhealthy", "0/1")
		return models.DeployApplicationResult{
			Application: app.Name,
			Project:     app.Project,
			ComposeFile: paths.composeFile,
			EnvFile:     paths.envFile,
			Deployment:  deployment,
			Output:      output.String(),
		}, fmt.Errorf("%s: %s", event, strings.TrimSpace(output.String()))
	}

	return models.DeployApplicationResult{
		Application: app.Name,
		Project:     app.Project,
		ComposeFile: paths.composeFile,
		EnvFile:     paths.envFile,
		Deployment:  deployment,
		Output:      output.String(),
	}, nil
}

func (m *Manager) Logs(ctx context.Context, appName string, tail string) (string, error) {
	app, err := m.repo.GetApplication(appName)
	if err != nil {
		return "", err
	}

	dir := m.appDir(app)
	if tail == "" {
		tail = "200"
	}

	var output bytes.Buffer
	err = m.runCompose(ctx, dir, &output, "logs", "--no-color", "--tail", tail)
	return output.String(), err
}

type projectPaths struct {
	dir         string
	composeFile string
	envFile     string
}

func (m *Manager) writeProject(app models.Application) (projectPaths, error) {
	dir := m.appDir(app)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return projectPaths{}, fmt.Errorf("create app dir: %w", err)
	}

	envFile := filepath.Join(dir, ".env")
	if err := os.WriteFile(envFile, []byte(renderEnv(app.Env)), 0o600); err != nil {
		return projectPaths{}, fmt.Errorf("write env file: %w", err)
	}

	composeFile := filepath.Join(dir, "docker-compose.yml")
	if err := os.WriteFile(composeFile, []byte(m.renderCompose(app)), 0o644); err != nil {
		return projectPaths{}, fmt.Errorf("write compose file: %w", err)
	}

	return projectPaths{dir: dir, composeFile: composeFile, envFile: envFile}, nil
}

func (m *Manager) appDir(app models.Application) string {
	return filepath.Join(m.appsDir, safeName(app.Project), safeName(app.Name))
}

func (m *Manager) renderCompose(app models.Application) string {
	service := safeName(app.Name)
	var b strings.Builder
	b.WriteString("services:\n")
	b.WriteString(fmt.Sprintf("  %s:\n", service))
	b.WriteString(fmt.Sprintf("    image: %q\n", app.Image))
	b.WriteString("    restart: unless-stopped\n")
	b.WriteString("    env_file:\n")
	b.WriteString("      - .env\n")
	if app.Domain != "" && app.Domain != "internal" && app.Port != "" && app.Port != "-" {
		b.WriteString("    labels:\n")
		b.WriteString(fmt.Sprintf("      caddy: %s\n", app.Domain))
		b.WriteString(fmt.Sprintf("      caddy.reverse_proxy: \"{{upstreams %s}}\"\n", app.Port))
	}
	b.WriteString("    networks:\n")
	b.WriteString(fmt.Sprintf("      - %s\n", m.network))
	b.WriteString("\nnetworks:\n")
	b.WriteString(fmt.Sprintf("  %s:\n", m.network))
	b.WriteString("    external: true\n")
	return b.String()
}

func (m *Manager) runCompose(ctx context.Context, dir string, output *bytes.Buffer, args ...string) error {
	fullArgs := args
	if filepath.Base(m.composeBinary) == "docker" {
		fullArgs = append([]string{"compose"}, args...)
	}
	cmd := exec.CommandContext(ctx, m.composeBinary, fullArgs...)
	cmd.Dir = dir
	cmd.Stdout = output
	cmd.Stderr = output
	return cmd.Run()
}

func renderEnv(env map[string]string) string {
	if len(env) == 0 {
		return ""
	}

	keys := make([]string, 0, len(env))
	for key := range env {
		keys = append(keys, key)
	}
	sort.Strings(keys)

	var b strings.Builder
	for _, key := range keys {
		b.WriteString(key)
		b.WriteString("=")
		b.WriteString(quoteEnvValue(env[key]))
		b.WriteString("\n")
	}
	return b.String()
}

func quoteEnvValue(value string) string {
	if strings.ContainsAny(value, " \n\r\t#'\"") {
		return fmt.Sprintf("%q", value)
	}
	return value
}

var unsafeName = regexp.MustCompile(`[^a-zA-Z0-9_.-]+`)

func safeName(value string) string {
	value = strings.Trim(unsafeName.ReplaceAllString(value, "-"), "-")
	if value == "" {
		return "app"
	}
	return strings.ToLower(value)
}
