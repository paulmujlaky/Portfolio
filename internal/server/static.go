package server

import (
	"io/fs"
	"net/http"
	"strings"
)

func staticHandler(dist fs.FS) http.Handler {

	files := http.FileServerFS(dist)

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		name := strings.TrimPrefix(r.URL.Path, "/")

		if name == "" || name == "index.html" {

			w.Header().Set("Cache-Control", "no-cache")

		} else if _, err := fs.Stat(dist, name); err == nil {

			// Bundled assets carry content hashes in their names, so they never change in place.
			w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")

		}

		files.ServeHTTP(w, r)

	})

}
