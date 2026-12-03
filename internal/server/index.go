package server

import (
	"bytes"
	"encoding/json"
	"fmt"
	"html"
	"io/fs"
	"net/http"
	"strings"

	"github.com/paulmujlaky/portfolio/internal/photos"
)

const fontPreloads = `<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin />
`

// Must match the widths in web/src/lib/photos.ts so the browser reuses the preloaded image.
var heroWidths = []int{640, 1024, 1600, 2400}

func readIndex(dist fs.FS) []byte {

	page, err := fs.ReadFile(dist, "index.html")

	if err != nil {

		return []byte("<!DOCTYPE html><title>Site not built</title><p>Run the web build before building the server.</p>")

	}

	return page

}

// Puts the photo selection and the first hero image in the page, so they load alongside the bundle instead of after it.
func (s *Server) handleIndex(w http.ResponseWriter, r *http.Request) {

	head := fontPreloads

	if selection, ok := s.photos.Current(); ok {

		data, err := json.Marshal(selection)

		if err == nil {

			head += heroPreload(selection.Hero) + `<script id="photo-data" type="application/json">` + string(data) + "</script>\n"

		}

	}

	page := bytes.Replace(s.index, []byte("</head>"), []byte(head+"</head>"), 1)

	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-cache")

	writeCompressed(w, r, page)

}

func heroPreload(hero []photos.Photo) string {

	if len(hero) == 0 {

		return ""

	}

	src := hero[0].Src
	set := make([]string, len(heroWidths))

	for i, width := range heroWidths {

		set[i] = fmt.Sprintf("%s=w%d %dw", src, width, width)

	}

	return fmt.Sprintf(`<link rel="preload" as="image" href="%s" imagesrcset="%s" imagesizes="100vw" fetchpriority="high" referrerpolicy="no-referrer" />`+"\n", html.EscapeString(src+"=w1600"), html.EscapeString(strings.Join(set, ", ")))

}
