import ItemRow from "../components/ItemRow"
import Reveal from "../components/Reveal"
import SectionHeading from "../components/SectionHeading"
import { content } from "../lib/content"

const Contact = () => (

	<footer aria-labelledby="contact" className="mx-auto max-w-5xl px-6 pt-24 pb-10 md:pt-32">

		<SectionHeading id="contact">Contact</SectionHeading>

		<Reveal>

			<ul>

				{content.contact.map((item) => <ItemRow key={item.title} item={item} />)}

			</ul>

		</Reveal>

		<p className="mt-16 text-sm text-muted">© {new Date().getFullYear()} {content.name}</p>

	</footer>

)

export default Contact
