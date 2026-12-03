import { useEffect, useState } from "react"

export type Photo = {

	id: string
	src: string

	width: number
	height: number

	caption?: string

}

export type PhotoSelection = {

	hero: Photo[]
	strip: Photo[]
	projects: Record<string, Photo>

}

export type PhotoState =
	| { status: "loading" }
	| { status: "error" }
	| { status: "ready", data: PhotoSelection }

const widths = [640, 1024, 1600, 2400]

export const photoUrl = (photo: Photo, width: number) => `${photo.src}=w${width}`

export const photoSrcSet = (photo: Photo) => widths.map((w) => `${photoUrl(photo, w)} ${w}w`).join(", ")

export const photoAlt = (photo: Photo) => (photo.caption ? `Photograph, ${photo.caption}` : "Photograph")

const attempts = 5
const retryDelay = 1500

// The server answers 503 until its first album scrape finishes, so early failures are retried.
const loadPhotos = async (signal: AbortSignal): Promise<PhotoSelection> => {

	for (let attempt = 1; ; attempt++) {

		try {

			const res = await fetch("/api/photos", { signal })

			if (res.ok) {

				return await res.json()

			}

			if (attempt >= attempts) {

				throw new Error(res.statusText)

			}

		} catch (err) {

			if (signal.aborted || attempt >= attempts) {

				throw err

			}

		}

		await new Promise((resolve) => setTimeout(resolve, retryDelay * attempt))

	}

}

// The server writes the selection into the page so the hero needn't wait for an API round trip.
const readEmbedded = (): PhotoSelection | null => {

	const text = document.getElementById("photo-data")?.textContent

	if (!text) {

		return null

	}

	try {

		return JSON.parse(text)

	} catch {

		return null

	}

}

const embedded = readEmbedded()

export const usePhotos = () => {

	const [state, setState] = useState<PhotoState>(embedded ? { status: "ready", data: embedded } : { status: "loading" })

	useEffect(() => {

		if (embedded) {

			return

		}

		const controller = new AbortController()

		loadPhotos(controller.signal)
			.then((data) => setState({ status: "ready", data }))
			.catch(() => !controller.signal.aborted && setState({ status: "error" }))

		return () => controller.abort()

	}, [])

	return state

}
