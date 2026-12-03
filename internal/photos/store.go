package photos

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"sync"
	"time"
)

type Selection struct {

	Hero []Photo `json:"hero"`
	Strip []Photo `json:"strip"`
	Projects map[string]Photo `json:"projects"`

}

type Store struct {

	cfg Config
	client *http.Client
	log *slog.Logger

	mu sync.RWMutex
	albums map[string][]Photo
	current *Selection

}

const retryInterval = time.Minute

func NewStore(cfg Config, log *slog.Logger) *Store {

	return &Store{

		cfg: cfg,
		client: &http.Client{Timeout: 30 * time.Second},
		log: log,

		albums: map[string][]Photo{},

	}

}

func (s *Store) Current() (Selection, bool) {

	s.mu.RLock()
	defer s.mu.RUnlock()

	if s.current == nil {

		return Selection{}, false

	}

	return *s.current, true

}

func (s *Store) Run(ctx context.Context, interval time.Duration) {

	for {

		wait := interval

		if err := s.Refresh(ctx); err != nil {

			s.log.Warn("photo refresh failed", "err", err)

			if _, ok := s.Current(); !ok {

				wait = retryInterval

			}

		}

		select {

		case <-ctx.Done():

			return

		case <-time.After(wait):

		}

	}

}

func (s *Store) Refresh(ctx context.Context) error {

	fetched, errs := s.fetchAll(ctx)

	s.mu.Lock()
	defer s.mu.Unlock()

	// A failed album keeps its last good copy rather than dropping out of the page.
	for key, photos := range fetched {

		s.albums[key] = photos

	}

	selection := s.resolve()
	s.current = &selection

	return errors.Join(errs...)

}

func (s *Store) fetchAll(ctx context.Context) (map[string][]Photo, []error) {

	var mu sync.Mutex
	var wg sync.WaitGroup

	fetched := map[string][]Photo{}
	var errs []error

	for key, album := range s.cfg.Albums {

		wg.Go(func() {

			photos, err := FetchAlbum(ctx, s.client, album.URL)

			mu.Lock()
			defer mu.Unlock()

			if err != nil {

				errs = append(errs, errors.New(key+": "+err.Error()))
				return

			}

			fetched[key] = photos

		})

	}

	wg.Wait()

	return fetched, errs

}

func (s *Store) resolve() Selection {

	selection := Selection{Hero: s.pickAll(s.cfg.Hero), Strip: s.pickAll(s.cfg.Strip), Projects: map[string]Photo{}}

	for key, p := range s.cfg.Projects {

		if photo, ok := s.pick(p); ok {

			selection.Projects[key] = photo

		}

	}

	return selection

}

func (s *Store) pickAll(picks []Pick) []Photo {

	photos := []Photo{}

	for _, p := range picks {

		if photo, ok := s.pick(p); ok {

			photos = append(photos, photo)

		}

	}

	return photos

}

func (s *Store) pick(p Pick) (Photo, bool) {

	photos := s.albums[p.Album]
	caption := s.cfg.Albums[p.Album].Caption

	if p.ID != "" {

		for _, photo := range photos {

			if photo.ID == p.ID {

				photo.Caption = caption
				return photo, true

			}

		}

		s.log.Warn("pinned photo missing from album", "album", p.Album, "id", p.ID)

		return Photo{}, false

	}

	if p.Index < 0 || p.Index >= len(photos) {

		return Photo{}, false

	}

	photo := photos[p.Index]
	photo.Caption = caption

	return photo, true

}
