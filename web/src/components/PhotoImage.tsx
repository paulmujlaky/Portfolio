import { useState, type CSSProperties } from "react"
import { cn } from "../lib/cn"
import { photoAlt, photoSrcSet, photoUrl, type Photo } from "../lib/photos"

type PhotoImageProps = {

	photo: Photo
	sizes: string
	alt?: string

	isPriority?: boolean

	className?: string
	style?: CSSProperties

}

const PhotoImage = ({ photo, sizes, alt, isPriority, className, style }: PhotoImageProps) => {

	const [isLoaded, setIsLoaded] = useState(false)

	return (

		<img
			src={photoUrl(photo, 1600)}
			srcSet={photoSrcSet(photo)}
			sizes={sizes}
			alt={alt ?? photoAlt(photo)}

			width={photo.width}
			height={photo.height}
			loading={isPriority ? "eager" : "lazy"}
			fetchPriority={isPriority ? "high" : "auto"}
			decoding="async"
			referrerPolicy="no-referrer"
			onLoad={() => setIsLoaded(true)}

			className={cn("transition-opacity duration-700 motion-reduce:transition-none", isLoaded ? "opacity-100" : "opacity-0", className)}
			style={style}
		/>

	)

}

export default PhotoImage
