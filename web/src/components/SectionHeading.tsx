type SectionHeadingProps = {

	id: string
	children: string

}

const SectionHeading = ({ id, children }: SectionHeadingProps) => <h2 id={id} className="mb-10 text-sm text-muted">{children}</h2>

export default SectionHeading
