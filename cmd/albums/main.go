package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"sort"
	"time"

	"github.com/paulmujlaky/portfolio/content"
	"github.com/paulmujlaky/portfolio/internal/photos"
)

const previewSize = "=w600"

func main() {

	cfg, err := photos.ParseConfig(content.Photos)

	if err != nil {

		fail(err)

	}

	keys := os.Args[1:]

	if len(keys) == 0 {

		for key := range cfg.Albums {

			keys = append(keys, key)

		}

		sort.Strings(keys)

	}

	client := &http.Client{Timeout: 30 * time.Second}

	for _, key := range keys {

		album, ok := cfg.Albums[key]

		if !ok {

			fail(fmt.Errorf("unknown album %q", key))

		}

		list, err := photos.FetchAlbum(context.Background(), client, album.URL)

		if err != nil {

			fail(fmt.Errorf("%s: %w", key, err))

		}

		fmt.Printf("# %s (%s), %d photos\n", key, album.Caption, len(list))

		for i, photo := range list {

			fmt.Printf("%d\t%s\t%dx%d\t%s%s\n", i, photo.ID, photo.Width, photo.Height, photo.Src, previewSize)

		}

	}

}

func fail(err error) {

	fmt.Fprintln(os.Stderr, err)
	os.Exit(1)

}
