package photos

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strconv"
)

type Photo struct {

	ID string `json:"id"`
	Src string `json:"src"`

	Width int `json:"width"`
	Height int `json:"height"`

	Caption string `json:"caption,omitempty"`

}

// Matches the photo tuples in the page data, so layout changes to the page don't matter.
var photoPattern = regexp.MustCompile(`\["(AF1Qip[\w-]+)",\["(https://lh3\.googleusercontent\.com/pw/[\w-]+)",(\d+),(\d+)`)

const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

const maxPageBytes = 16 << 20

func FetchAlbum(ctx context.Context, client *http.Client, url string) ([]Photo, error) {

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)

	if err != nil {

		return nil, err

	}

	req.Header.Set("User-Agent", userAgent)
	req.Header.Set("Accept-Language", "en-US,en;q=0.9")

	res, err := client.Do(req)

	if err != nil {

		return nil, err

	}

	defer res.Body.Close()

	if res.StatusCode != http.StatusOK {

		return nil, fmt.Errorf("album returned %s", res.Status)

	}

	page, err := io.ReadAll(io.LimitReader(res.Body, maxPageBytes))

	if err != nil {

		return nil, err

	}

	photos := parseAlbum(page)

	if len(photos) == 0 {

		return nil, errors.New("no photos found in album page")

	}

	return photos, nil

}

func parseAlbum(page []byte) []Photo {

	matches := photoPattern.FindAllSubmatch(page, -1)

	last := make(map[string]int, len(matches))

	for i, m := range matches {

		last[string(m[1])] = i

	}

	photos := make([]Photo, 0, len(last))

	// The album cover is listed first and again at its real position; keep the last occurrence.
	for i, m := range matches {

		id := string(m[1])

		if last[id] != i {

			continue

		}

		width, _ := strconv.Atoi(string(m[3]))
		height, _ := strconv.Atoi(string(m[4]))

		photos = append(photos, Photo{ID: id, Src: string(m[2]), Width: width, Height: height})

	}

	return photos

}
