import { ArrowUpRight } from "lucide-react"
import { images, type Feature } from "../lib/content"
import type { Photo } from "../lib/photos"
import PhotoImage from "./PhotoImage"

type FeatureTileProps = {

	feature: Feature
	photo?: Photo

}

const imageClass = "h-full w-full object-cover opacity-90 transition-opacity duration-300 group-hover:opacity-100"

const FeatureTile = ({ feature, photo }: FeatureTileProps) => {

	const Wrapper = feature.href ? "a" : "div"
	const linkProps = feature.href ? { href: feature.href, target: "_blank", rel: "noreferrer" } : {}
	const image = feature.image ? images[feature.image] : undefined

	return (

		<Wrapper {...linkProps} className="group block">

			<div className="aspect-[16/10] overflow-hidden rounded-lg bg-surface">

				{image && <img src={image} alt={feature.alt} loading="lazy" decoding="async" className={imageClass} />}

				{!image && photo && <PhotoImage photo={photo} alt={feature.alt} sizes="(min-width: 768px) 32rem, 100vw" className={imageClass} />}

			</div>

			<div className="mt-6 flex items-baseline justify-between gap-4">

				<h3 className="flex items-center gap-2 font-serif text-3xl">

					{feature.title}

					{feature.href && <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden className="text-muted transition-colors group-hover:text-foreground" />}

				</h3>

				<span className="text-sm text-muted tabular-nums">{feature.years}</span>

			</div>

			<p className="mt-1">{feature.summary}</p>
			<p className="mt-3 leading-relaxed text-muted">{feature.detail}</p>

		</Wrapper>

	)

}

export default FeatureTile
