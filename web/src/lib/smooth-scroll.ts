import Lenis from "lenis"
import { useEffect } from "react"

export const useSmoothScroll = () => {

	useEffect(() => {

		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {

			return

		}

		const lenis = new Lenis({ autoRaf: true, anchors: true })

		return () => lenis.destroy()

	}, [])

}
