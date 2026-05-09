package deploy

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"sweetcloud/backend/internal/models"
	"sweetcloud/backend/internal/store"
)

func TestDeployWritesComposeAndRecordsDeployment(t *testing.T) {
	repo := store.NewMemoryStore()
	app, err := repo.CreateApplication(models.CreateApplicationRequest{
		Name:    "demo-web",
		Project: "commerce",
		Domain:  "demo.example.com",
		Image:   "nginx:alpine",
		Port:    "80",
		Env: map[string]string{
			"NODE_ENV": "production",
		},
	})
	if err != nil {
		t.Fatalf("create app: %v", err)
	}

	manager := NewManager(repo, Config{
		AppsDir:       t.TempDir(),
		Network:       "sweetcloud_apps",
		ComposeBinary: "/usr/bin/true",
	})

	result, err := manager.Deploy(context.Background(), app.Name, models.DeployApplicationRequest{Pull: false})
	if err != nil {
		t.Fatalf("deploy: %v", err)
	}

	if result.Deployment.State != "success" {
		t.Fatalf("expected successful deployment, got %q", result.Deployment.State)
	}

	compose, err := os.ReadFile(result.ComposeFile)
	if err != nil {
		t.Fatalf("read compose: %v", err)
	}
	composeText := string(compose)
	for _, expected := range []string{
		`image: "nginx:alpine"`,
		"caddy: demo.example.com",
		`caddy.reverse_proxy: "{{upstreams 80}}"`,
		"sweetcloud_apps:",
		"external: true",
	} {
		if !strings.Contains(composeText, expected) {
			t.Fatalf("compose file missing %q:\n%s", expected, composeText)
		}
	}

	env, err := os.ReadFile(filepath.Join(filepath.Dir(result.ComposeFile), ".env"))
	if err != nil {
		t.Fatalf("read env: %v", err)
	}
	if got := strings.TrimSpace(string(env)); got != "NODE_ENV=production" {
		t.Fatalf("unexpected env content %q", got)
	}
}
