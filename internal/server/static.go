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

		info, err := fs.Stat(dist, name)

		if name == "" || err != nil || info.IsDir() {

			files.ServeHTTP(w, r)
			return

		}

		// Bundled assets carry content hashes in their names, so they never change in place.
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")

		if servePrecompressed(w, r, dist, name) {

			return

		}

		files.ServeHTTP(w, r)

	})

}
