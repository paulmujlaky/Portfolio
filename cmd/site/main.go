package main

import (
	"context"
	"errors"
	"flag"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/paulmujlaky/portfolio/content"
	"github.com/paulmujlaky/portfolio/internal/photos"
	"github.com/paulmujlaky/portfolio/internal/server"
	"github.com/paulmujlaky/portfolio/web"
)

func main() {

	addr := flag.String("addr", ":"+env("PORT", "8080"), "listen address")
	siteURL := flag.String("site", env("SITE_URL", "https://paulujlaky.com"), "public site URL")
	refresh := flag.Duration("refresh", 6*time.Hour, "photo refresh interval")
	photoFile := flag.String("photos", "", "photo config file; defaults to the embedded content/photos.json")

	flag.Parse()

	log := slog.New(slog.NewTextHandler(os.Stderr, nil))

	if err := run(log, *addr, *siteURL, *refresh, *photoFile); err != nil {

		log.Error("server stopped", "err", err)
		os.Exit(1)

	}

}

func run(log *slog.Logger, addr, siteURL string, refresh time.Duration, photoFile string) error {

	cfg, err := loadPhotoConfig(photoFile)

	if err != nil {

		return err

	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	store := photos.NewStore(cfg, log)
	go store.Run(ctx, refresh)

	srv := &http.Server{

		Addr: addr,
		Handler: server.New(store, web.Dist(), siteURL),

		ReadHeaderTimeout: 10 * time.Second,

	}

	go func() {

		<-ctx.Done()

		shutdown, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		srv.Shutdown(shutdown)

	}()

	log.Info("listening", "addr", addr)

	if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {

		return err

	}

	return nil

}

func loadPhotoConfig(path string) (photos.Config, error) {

	if path == "" {

		return photos.ParseConfig(content.Photos)

	}

	data, err := os.ReadFile(path)

	if err != nil {

		return photos.Config{}, err

	}

	return photos.ParseConfig(data)

}

func env(key, fallback string) string {

	if value := os.Getenv(key); value != "" {

		return value

	}

	return fallback

}
