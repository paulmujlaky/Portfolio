package server

import (
	"encoding/json"
	"io/fs"
	"net/http"

	"github.com/paulmujlaky/portfolio/internal/photos"
)

type Server struct {

	photos *photos.Store
	siteURL string
	index []byte

}

func New(store *photos.Store, dist fs.FS, siteURL string) http.Handler {

	s := &Server{photos: store, siteURL: siteURL, index: readIndex(dist)}

	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/photos", s.handlePhotos)
	mux.HandleFunc("GET /og.jpg", s.handleOGImage)
	mux.HandleFunc("GET /robots.txt", s.handleRobots)
	mux.HandleFunc("GET /sitemap.xml", s.handleSitemap)

	mux.HandleFunc("GET /{$}", s.handleIndex)
	mux.Handle("GET /", staticHandler(dist))

	return withHeaders(mux)

}

func (s *Server) handlePhotos(w http.ResponseWriter, r *http.Request) {

	selection, ok := s.photos.Current()

	if !ok {

		http.Error(w, "photos are still loading", http.StatusServiceUnavailable)
		return

	}

	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "public, max-age=300")

	json.NewEncoder(w).Encode(selection)

}

func withHeaders(next http.Handler) http.Handler {

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "strict-origin-when-cross-origin")

		next.ServeHTTP(w, r)

	})

}
