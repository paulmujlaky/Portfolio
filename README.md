# Portfolio

A Go server that embeds a Bun-built React site and serves photos scraped from public Google Photos albums.

## Content

- `content/site.json`: name, projects, experience and skills.
- `content/photos.json`: albums, the hero, the photo strip and project photos. Each photo is an album key and index; the `id` pins it, so the selection stays correct if the album is reordered.

List an album's photos with their indexes and IDs:

```sh
go run ./cmd/albums dumbo-26
```

## Develop

```sh
bun run --cwd web dev
```

Serves the site on :3000 and starts the Go API on :8080 behind it. Set `API_URL` to use an API that is already running instead. Restart after editing `content/`, which the dev server doesn't watch.

## Build

```sh
bun install --cwd web
bun run --cwd web build
go build -o site ./cmd/site
./site -addr :8080 -site https://paulujlaky.com
```

`-photos path/to/photos.json` overrides the embedded selection without a rebuild. Photos refresh every six hours (`-refresh`); a failed refresh keeps the last good set.
