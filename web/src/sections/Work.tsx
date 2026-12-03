import FeatureTile from "../components/FeatureTile"
import ItemRow from "../components/ItemRow"
import Reveal from "../components/Reveal"
import SectionHeading from "../components/SectionHeading"

import { content } from "../lib/content"
import type { Photo } from "../lib/photos"

type WorkProps = {

	projectPhotos: Record<string, Photo>

}

const Work = ({ projectPhotos }: WorkProps) => (

	<section aria-labelledby="work" className="mx-auto max-w-5xl px-6 pt-24 md:pt-32">

		<SectionHeading id="work">Work</SectionHeading>

		<div className="grid gap-16 md:grid-cols-2 md:gap-10">

			{content.featured.map((feature, i) => (

				<Reveal key={feature.title} delay={i * 0.08}>

					<FeatureTile feature={feature} photo={feature.photo ? projectPhotos[feature.photo] : undefined} />

				</Reveal>

			))}

		</div>

		<Reveal className="mt-20">

			<ul>

				{content.projects.map((item) => <ItemRow key={item.title} item={item} />)}

			</ul>

		</Reveal>

	</section>

)

export default Work
