package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"sweetcloud/backend/internal/deploy"
	"sweetcloud/backend/internal/httpapi"
	"sweetcloud/backend/internal/store"
)

func main() {
	log := slog.New(slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{
		Level: slog.LevelInfo,
	}))

	addr := getenv("SWEETCLOUD_API_ADDR", ":8080")
	repo, err := store.NewGormStore(store.Config{
		Driver: getenv("SWEETCLOUD_DB_DRIVER", "sqlite"),
		DSN:    getenv("SWEETCLOUD_DB_DSN", "data/sweetcloud.db"),
	})
	if err != nil {
		log.Error("initialize store", "error", err)
		os.Exit(1)
	}
	deployer := deploy.NewManager(repo, deploy.Config{
		AppsDir:       getenv("SWEETCLOUD_APPS_DIR", "/var/lib/sweetcloud/apps"),
		Network:       getenv("SWEETCLOUD_APPS_NETWORK", "sweetcloud_apps"),
		ComposeBinary: getenv("SWEETCLOUD_COMPOSE_BINARY", "docker"),
	})
	api := httpapi.NewServer(log, repo, deployer)

	server := &http.Server{
		Addr:              addr,
		Handler:           api.Handler(),
		ReadHeaderTimeout: 5 * time.Second,
	}

	errs := make(chan error, 1)
	go func() {
		log.Info("sweetcloud api listening", "addr", addr)
		errs <- server.ListenAndServe()
	}()

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	select {
	case <-ctx.Done():
		log.Info("shutdown requested")
	case serverErr := <-errs:
		if !errors.Is(serverErr, http.ErrServerClosed) {
			log.Error("server failed", "error", serverErr)
			os.Exit(1)
		}
	}

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := server.Shutdown(shutdownCtx); err != nil {
		log.Error("graceful shutdown failed", "error", err)
		os.Exit(1)
	}

	log.Info("server stopped")
}

func getenv(key string, fallback string) string {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}
	return value
}
