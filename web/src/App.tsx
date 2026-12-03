import { domAnimation, LazyMotion, MotionConfig } from "motion/react"
import { usePhotos } from "./lib/photos"
import { useSmoothScroll } from "./lib/smooth-scroll"

import Contact from "./sections/Contact"
import Experience from "./sections/Experience"
import Hero from "./sections/Hero"
import Photography from "./sections/Photography"
import Work from "./sections/Work"

const App = () => {

	const photos = usePhotos()
	const selection = photos.status === "ready" ? photos.data : null

	useSmoothScroll()

	return (

		<LazyMotion features={domAnimation} strict>

			<MotionConfig reducedMotion="user">

				<Hero photos={selection?.hero ?? []} />

				<main>

					<Work projectPhotos={selection?.projects ?? {}} />

					<Experience />

					<Photography state={photos} />

				</main>

				<Contact />

			</MotionConfig>

		</LazyMotion>

	)

}

export default App
