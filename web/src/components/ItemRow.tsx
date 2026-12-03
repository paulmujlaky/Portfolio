import { ArrowUpRight } from "lucide-react"
import type { Item } from "../lib/content"

type ItemRowProps = {

	item: Item

}

const ItemRow = ({ item }: ItemRowProps) => {

	const Wrapper = item.href ? "a" : "div"
	const isExternal = item.href?.startsWith("http")
	const linkProps = item.href ? { href: item.href, ...(isExternal && { target: "_blank", rel: "noreferrer" }) } : {}

	return (

		<li className="border-t border-line last:border-b">

			<Wrapper {...linkProps} className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-5 md:grid-cols-[16rem_1fr_auto] md:items-baseline">

				<span className="flex items-center gap-1.5 font-serif text-xl">

					{item.title}

					{item.href && <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden className="text-muted transition-colors group-hover:text-foreground" />}

				</span>

				<span className="col-span-2 row-start-2 text-muted transition-colors group-hover:text-foreground md:col-span-1 md:row-start-1 md:col-start-2">{item.summary}</span>

				<span className="text-right text-sm text-muted tabular-nums md:col-start-3">{item.years}</span>

			</Wrapper>

		</li>

	)

}

export default ItemRow
