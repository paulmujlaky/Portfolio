import tailwind from "bun-plugin-tailwind"
import { cp, mkdir, readdir, rm } from "node:fs/promises"
import { brotliCompressSync, constants } from "node:zlib"
import externalFonts from "./external-fonts"

const outdir = "dist"

// Empties the folder rather than deleting it, which Windows refuses while anything holds it open.
await mkdir(outdir, { recursive: true })

for (const entry of await readdir(outdir)) {

	await rm(`${outdir}/${entry}`, { recursive: true, force: true })

}

const result = await Bun.build({

	entrypoints: ["src/index.html"],
	outdir,

	minify: true,
	plugins: [tailwind, externalFonts],
	define: { "process.env.NODE_ENV": JSON.stringify("production") },

})

if (!result.success) {

	for (const log of result.logs) {

		console.error(log)

	}

	process.exit(1)

}

// Fonts stay as plain files; bundling would inline the smaller one into the stylesheet.
await cp("public", outdir, { recursive: true })

// Precompressed copies let the server send small responses without compressing per request.
for (const output of result.outputs) {

	if (!/\.(js|css|svg)$/.test(output.path)) {

		continue

	}

	const data = new Uint8Array(await output.arrayBuffer())

	await Bun.write(`${output.path}.gz`, Bun.gzipSync(data, { level: 9 }))
	await Bun.write(`${output.path}.br`, brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }))

}

// Keeps the folder in git so the Go embed compiles before the first build.
await Bun.write(`${outdir}/.gitkeep`, "")

for (const output of result.outputs) {

	console.log(`${output.path.replace(process.cwd(), ".")}  ${(output.size / 1024).toFixed(1)} KB`)

}
