import type { BunPlugin } from "bun"

// Leaves /fonts/* to the server so fonts stay files instead of being inlined into the stylesheet.
const externalFonts: BunPlugin = {

	name: "external-fonts",

	setup(build) {

		build.onResolve({ filter: /^\/fonts\// }, (args) => ({ path: args.path, external: true }))

	},

}

export default externalFonts
