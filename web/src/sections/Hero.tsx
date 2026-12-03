import { AnimatePresence, m, useReducedMotion, useScroll, useTransform } from "motion/react"
import { useEffect, useRef, useState } from "react"

import PhotoImage from "../components/PhotoImage"
import { content } from "../lib/content"

import { photoSrcSet, photoUrl, type Photo } from "../lib/photos"

type HeroProps = {

	photos: Photo[]

}

const ease = [0.22, 1, 0.36, 1] as const
const rotateEvery = 7000
const fade = 1.4

const Hero = ({ photos }: HeroProps) => {

	const ref = useRef<HTMLElement>(null)
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
	const y = useTransform(scrollYProgress, [0, 1], ["0%", "16%"])

	const [index, setIndex] = useState(0)
	const isReduced = useReducedMotion()

	const photo = photos[index]
	const next = photos[(index + 1) % photos.length]

	useEffect(() => {

		if (photos.length < 2 || isReduced) {

			return

		}

		const timer = setInterval(() => !document.hidden && setIndex((i) => (i + 1) % photos.length), rotateEvery)

		return () => clearInterval(timer)

	}, [photos.length, isReduced])

	// Fetches the next photo ahead of time so it fades in fully loaded.
	useEffect(() => {

		if (!next || next === photo) {

			return

		}

		const image = new Image()
		image.sizes = "100vw"
		image.srcset = photoSrcSet(next)
		image.src = photoUrl(next, 1600)

	}, [next, photo])

	return (

		<header ref={ref} className="relative h-[92svh] min-h-[560px] overflow-hidden bg-surface">

			<m.div style={{ y }} className="absolute inset-0">

				<AnimatePresence initial={false}>

					{photo && (

						<m.div
							key={photo.id}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1, transition: { duration: fade, ease: "easeInOut" } }}
							exit={{ opacity: 0, transition: { delay: fade, duration: 0 } }}

							className="absolute inset-0"
						>

							<PhotoImage photo={photo} sizes="100vw" isPriority={index === 0} className="h-full w-full object-cover" />

						</m.div>

					)}

				</AnimatePresence>

			</m.div>

			<div aria-hidden className="absolute inset-0 bg-linear-to-t from-background via-background/30 to-background/10" />

			<div className="relative mx-auto flex h-full max-w-5xl flex-col justify-between px-6 pt-6 pb-12 md:pb-16">

				<nav aria-label="Profiles" className="flex justify-end gap-6 text-sm">

					{content.links.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="text-foreground/80 transition-colors hover:text-foreground">{link.label}</a>)}

				</nav>

				<div className="flex items-end justify-between gap-6">

					<m.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>

						<h1 className="font-serif text-6xl tracking-tight md:text-8xl">{content.name}</h1>
						<p className="mt-3 text-foreground/80">{content.role}</p>

					</m.div>

					<AnimatePresence mode="wait" initial={false}>

						{photo?.caption && (

							<m.p key={photo.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="hidden text-sm text-foreground/60 sm:block">

								{photo.caption}

							</m.p>

						)}

					</AnimatePresence>

				</div>

			</div>

		</header>

	)

}

export default Hero
