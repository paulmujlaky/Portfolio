import ItemRow from "../components/ItemRow"
import Reveal from "../components/Reveal"
import SectionHeading from "../components/SectionHeading"
import { content } from "../lib/content"

const Experience = () => (

	<section aria-labelledby="experience" className="mx-auto max-w-5xl px-6 pt-24 md:pt-32">

		<SectionHeading id="experience">Experience</SectionHeading>

		<Reveal>

			<ul>

				{content.experience.map((item) => <ItemRow key={item.title} item={item} />)}

			</ul>

		</Reveal>

	</section>

)

export default Experience
