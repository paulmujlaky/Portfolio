import { m, useScroll, useTransform } from "motion/react"
import { useLayoutEffect, useRef, useState } from "react"

import PhotoImage from "../components/PhotoImage"
import SectionHeading from "../components/SectionHeading"

import type { PhotoState } from "../lib/photos"

type PhotographyProps = {

	state: PhotoState

}

const gutter = "px-6 md:px-[max(1.5rem,calc((100vw-64rem)/2+1.5rem))]"
const frame = "h-[calc(100svh-var(--pad)-7.5rem)] max-h-[720px] min-h-[240px] shrink-0 rounded-lg bg-surface"

const Photography = ({ state }: PhotographyProps) => {

	const sectionRef = useRef<HTMLElement>(null)
	const trackRef = useRef<HTMLDivElement>(null)
	const [travel, setTravel] = useState(0)

	const photos = state.status === "ready" ? state.data.strip : []

	useLayoutEffect(() => {

		const track = trackRef.current

		if (!track) {

			return

		}

		const measure = () => setTravel(Math.max(0, track.scrollWidth - document.documentElement.clientWidth))

		measure()

		const observer = new ResizeObserver(measure)
		observer.observe(track)

		return () => observer.disconnect()

	}, [photos.length])

	const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] })
	const x = useTransform(scrollYProgress, [0, 1], [0, -travel])

	if (state.status === "error") {

		return (

			<section ref={sectionRef} aria-labelledby="photography" className="mx-auto max-w-5xl px-6">

				<SectionHeading id="photography">Photography</SectionHeading>

				<p className="text-muted">Photos couldn't be loaded right now.</p>

			</section>

		)

	}

	return (

		<section ref={sectionRef} aria-labelledby="photography" className="relative" style={{ height: `calc(100svh + ${travel}px)` }}>

			<div className="sticky top-0 h-svh overflow-hidden pt-(--pad) [--pad:6rem] md:[--pad:8rem]">

				<div className="mx-auto w-full max-w-5xl px-6">

					<SectionHeading id="photography">Photography</SectionHeading>

				</div>

				<m.div ref={trackRef} style={{ x }} className={`flex w-max gap-4 md:gap-6 ${gutter}`}>

					{state.status === "loading" && [3 / 2, 2 / 3, 3 / 2, 3 / 2].map((ratio, i) => <div key={i} className={frame} style={{ aspectRatio: ratio }} />)}

					{photos.map((photo) => {

						const ratio = photo.width / photo.height

						return (

							<figure key={photo.id} className="shrink-0">

								<PhotoImage photo={photo} sizes={`calc((100vh - 15rem) * ${ratio.toFixed(3)})`} className={`${frame} w-auto object-cover`} style={{ aspectRatio: ratio }} />

								<figcaption className="mt-3 text-sm text-muted">{photo.caption}</figcaption>

							</figure>

						)

					})}

				</m.div>

			</div>

		</section>

	)

}

export default Photography
