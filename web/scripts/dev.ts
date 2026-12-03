import page from "../src/index.html"

const api = process.env.API_URL ?? "http://localhost:8080"

// Starts the Go API alongside unless an external one is given.
const goServer = process.env.API_URL ? null : Bun.spawn(["go", "run", "./cmd/site"], {

	cwd: "..",
	env: { ...process.env, PORT: new URL(api).port },

	stdout: "inherit",
	stderr: "inherit",

})

const proxy = (req: Request) => {

	const url = new URL(req.url)

	return fetch(api + url.pathname + url.search, { redirect: "manual" })

}

const server = Bun.serve({

	port: Number(process.env.PORT ?? 3000),
	development: true,

	routes: {

		"/": page,
		"/api/*": proxy,
		"/og.jpg": proxy,
		"/fonts/*": (req) => new Response(Bun.file(`public${new URL(req.url).pathname}`)),

	},

})

const stop = () => {

	goServer?.kill()
	process.exit(0)

}

process.on("SIGINT", stop)
process.on("SIGTERM", stop)

console.log(`dev server on ${server.url} (API from ${api})`)
