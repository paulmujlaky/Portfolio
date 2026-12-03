package server

import (
	"fmt"
	"net/http"
)

const ogSize = "=w1200-h630-c"

func (s *Server) handleOGImage(w http.ResponseWriter, r *http.Request) {

	selection, ok := s.photos.Current()

	if !ok || len(selection.Hero) == 0 {

		http.NotFound(w, r)
		return

	}

	w.Header().Set("Cache-Control", "public, max-age=3600")

	http.Redirect(w, r, selection.Hero[0].Src+ogSize, http.StatusFound)

}

func (s *Server) handleRobots(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Content-Type", "text/plain; charset=utf-8")

	fmt.Fprintf(w, "User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n", s.siteURL)

}

func (s *Server) handleSitemap(w http.ResponseWriter, r *http.Request) {

	w.Header().Set("Content-Type", "application/xml; charset=utf-8")

	fmt.Fprintf(w, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	<url><loc>%s/</loc></url>
</urlset>
`, s.siteURL)

}
