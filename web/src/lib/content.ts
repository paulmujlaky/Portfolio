import site from "../../../content/site.json"
import foodWaste from "../assets/food-waste.jpg"
import graniteos from "../assets/graniteos.png"

export type Item = {

	title: string
	summary: string

	years?: string
	href?: string

}

export type Feature = Item & {

	detail: string
	alt: string

	image?: string
	photo?: string

}

export type Site = {

	name: string
	role: string

	links: { label: string, href: string }[]

	featured: Feature[]
	projects: Item[]
	experience: Item[]
	contact: Item[]

}

export const content: Site = site

export const images: Record<string, string> = { graniteos, "food-waste": foodWaste }
