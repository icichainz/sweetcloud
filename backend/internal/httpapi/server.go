package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"sweetcloud/backend/internal/models"
	"sweetcloud/backend/internal/store"
)

type Server struct {
	log      *slog.Logger
	store    store.Repository
	deployer Deployer
	mux      *http.ServeMux
}

type Deployer interface {
	Deploy(ctx context.Context, appName string, req models.DeployApplicationRequest) (models.DeployApplicationResult, error)
	Logs(ctx context.Context, appName string, tail string) (string, error)
}

func NewServer(log *slog.Logger, store store.Repository, deployer Deployer) *Server {
	server := &Server{
		log:      log,
		store:    store,
		deployer: deployer,
		mux:      http.NewServeMux(),
	}
	server.routes()
	return server
}

func (s *Server) Handler() http.Handler {
	return withCORS(withRequestLog(s.log, s.mux))
}

func (s *Server) routes() {
	s.mux.HandleFunc("GET /healthz", s.health)
	s.mux.HandleFunc("GET /api/v1/health", s.health)

	s.mux.HandleFunc("GET /api/v1/projects", s.listProjects)
	s.mux.HandleFunc("POST /api/v1/projects", s.createProject)
	s.mux.HandleFunc("GET /api/v1/projects/{slug}", s.getProject)

	s.mux.HandleFunc("GET /api/v1/applications", s.listApplications)
	s.mux.HandleFunc("POST /api/v1/applications", s.createApplication)
	s.mux.HandleFunc("GET /api/v1/applications/{name}", s.getApplication)
	s.mux.HandleFunc("POST /api/v1/applications/{name}/deploy", s.deployApplication)
	s.mux.HandleFunc("GET /api/v1/applications/{name}/logs", s.applicationLogs)

	s.mux.HandleFunc("GET /api/v1/deployments", s.listDeployments)
	s.mux.HandleFunc("GET /api/v1/deployments/{id}", s.getDeployment)

	s.mux.HandleFunc("GET /api/v1/domains", s.listDomains)
	s.mux.HandleFunc("GET /api/v1/secrets", s.listSecrets)
	s.mux.HandleFunc("GET /api/v1/volumes", s.listVolumes)
	s.mux.HandleFunc("GET /api/v1/services", s.listServices)
	s.mux.HandleFunc("GET /api/v1/registries", s.listRegistries)
	s.mux.HandleFunc("GET /api/v1/backups", s.listBackups)
	s.mux.HandleFunc("GET /api/v1/activity", s.listActivity)

	s.mux.HandleFunc("POST /api/v1/auth/login", s.authNoop("login accepted"))
	s.mux.HandleFunc("POST /api/v1/auth/signup", s.authNoop("signup accepted"))
	s.mux.HandleFunc("POST /api/v1/auth/logout", s.authNoop("logout accepted"))
}

func (s *Server) health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, models.Health{
		Status:    "ok",
		Service:   "sweetcloud-api",
		Timestamp: time.Now().UTC(),
	})
}

func (s *Server) listProjects(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"projects": s.store.ListProjects()})
}

func (s *Server) getProject(w http.ResponseWriter, r *http.Request) {
	project, err := s.store.GetProject(r.PathValue("slug"))
	if err != nil {
		writeStoreError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, envelope{"project": project})
}

func (s *Server) createProject(w http.ResponseWriter, r *http.Request) {
	var req models.CreateProjectRequest
	if !decodeJSON(w, r, &req) {
		return
	}

	if strings.TrimSpace(req.Slug) == "" || strings.TrimSpace(req.Name) == "" {
		writeError(w, http.StatusBadRequest, "slug and name are required")
		return
	}

	project, err := s.store.CreateProject(req)
	if err != nil {
		writeStoreError(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, envelope{"project": project})
}

func (s *Server) listApplications(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"applications": s.store.ListApplications(r.URL.Query().Get("project"))})
}

func (s *Server) getApplication(w http.ResponseWriter, r *http.Request) {
	app, err := s.store.GetApplication(r.PathValue("name"))
	if err != nil {
		writeStoreError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, envelope{"application": app})
}

func (s *Server) createApplication(w http.ResponseWriter, r *http.Request) {
	var req models.CreateApplicationRequest
	if !decodeJSON(w, r, &req) {
		return
	}

	if strings.TrimSpace(req.Name) == "" || strings.TrimSpace(req.Project) == "" || strings.TrimSpace(req.Image) == "" {
		writeError(w, http.StatusBadRequest, "name, project, and image are required")
		return
	}

	app, err := s.store.CreateApplication(req)
	if err != nil {
		writeStoreError(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, envelope{"application": app})
}

func (s *Server) deployApplication(w http.ResponseWriter, r *http.Request) {
	if s.deployer == nil {
		writeError(w, http.StatusServiceUnavailable, "deployment manager is not configured")
		return
	}

	req := models.DeployApplicationRequest{Pull: true}
	if r.Body != nil && r.ContentLength != 0 {
		if !decodeJSON(w, r, &req) {
			return
		}
	}

	ctx, cancel := context.WithTimeout(r.Context(), 10*time.Minute)
	defer cancel()

	result, err := s.deployer.Deploy(ctx, r.PathValue("name"), req)
	if err != nil {
		writeJSON(w, http.StatusBadGateway, envelope{"deployment": result.Deployment, "output": result.Output, "error": err.Error()})
		return
	}
	writeJSON(w, http.StatusCreated, envelope{"result": result})
}

func (s *Server) applicationLogs(w http.ResponseWriter, r *http.Request) {
	if s.deployer == nil {
		writeError(w, http.StatusServiceUnavailable, "deployment manager is not configured")
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 30*time.Second)
	defer cancel()

	logs, err := s.deployer.Logs(ctx, r.PathValue("name"), r.URL.Query().Get("tail"))
	if err != nil {
		writeError(w, http.StatusBadGateway, fmt.Sprintf("read logs failed: %s", err))
		return
	}
	writeJSON(w, http.StatusOK, envelope{"logs": logs})
}

func (s *Server) listDeployments(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"deployments": s.store.ListDeployments(r.URL.Query().Get("project"))})
}

func (s *Server) getDeployment(w http.ResponseWriter, r *http.Request) {
	deployment, err := s.store.GetDeployment(r.PathValue("id"))
	if err != nil {
		writeStoreError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, envelope{"deployment": deployment})
}

func (s *Server) listDomains(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"domains": s.store.ListDomains(r.URL.Query().Get("project"))})
}

func (s *Server) listSecrets(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"secrets": s.store.ListSecrets(r.URL.Query().Get("project"))})
}

func (s *Server) listVolumes(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"volumes": s.store.ListVolumes(r.URL.Query().Get("project"))})
}

func (s *Server) listServices(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"services": s.store.ListServices(r.URL.Query().Get("project"))})
}

func (s *Server) listRegistries(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"registries": s.store.ListRegistries()})
}

func (s *Server) listBackups(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"backups": s.store.ListBackups(r.URL.Query().Get("project"))})
}

func (s *Server) listActivity(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, envelope{"activity": s.store.ListActivity(r.URL.Query().Get("project"))})
}

func (s *Server) authNoop(message string) http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, envelope{"message": message})
	}
}

type envelope map[string]any

func decodeJSON(w http.ResponseWriter, r *http.Request, dst any) bool {
	defer r.Body.Close()
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	if err := decoder.Decode(dst); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return false
	}
	return true
}

func writeStoreError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, store.ErrNotFound):
		writeError(w, http.StatusNotFound, "resource not found")
	case errors.Is(err, store.ErrConflict):
		writeError(w, http.StatusConflict, "resource already exists")
	default:
		writeError(w, http.StatusInternalServerError, "internal server error")
	}
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, envelope{"error": message})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func withRequestLog(log *slog.Logger, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		log.Info("request", "method", r.Method, "path", r.URL.Path, "duration", time.Since(start))
	})
}
