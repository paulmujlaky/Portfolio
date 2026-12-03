package server

import (
	"compress/gzip"
	"io/fs"
	"mime"
	"net/http"
	"path"
	"strings"
)

var encodings = []struct {

	name string
	ext string

}{

	{name: "br", ext: ".br"},
	{name: "gzip", ext: ".gz"},

}

func accepts(r *http.Request, encoding string) bool {

	for _, part := range strings.Split(r.Header.Get("Accept-Encoding"), ",") {

		name, params, _ := strings.Cut(strings.TrimSpace(part), ";")

		if strings.EqualFold(name, encoding) && strings.ReplaceAll(params, " ", "") != "q=0" {

			return true

		}

	}

	return false

}

// Serves the build's .br or .gz sibling of a file when the client takes it.
func servePrecompressed(w http.ResponseWriter, r *http.Request, dist fs.FS, name string) bool {

	for _, enc := range encodings {

		if !accepts(r, enc.name) {

			continue

		}

		if _, err := fs.Stat(dist, name+enc.ext); err != nil {

			continue

		}

		w.Header().Set("Content-Type", mime.TypeByExtension(path.Ext(name)))
		w.Header().Set("Content-Encoding", enc.name)
		w.Header().Add("Vary", "Accept-Encoding")

		http.ServeFileFS(w, r, dist, name+enc.ext)

		return true

	}

	return false

}

func writeCompressed(w http.ResponseWriter, r *http.Request, body []byte) {

	w.Header().Add("Vary", "Accept-Encoding")

	if !accepts(r, "gzip") {

		w.Write(body)
		return

	}

	w.Header().Set("Content-Encoding", "gzip")

	gz := gzip.NewWriter(w)
	gz.Write(body)
	gz.Close()

}
