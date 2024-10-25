import Link from "next/link";
import "../../styles/form-fields/text-link.css";

type textLinkProps = {
    href: string,
    text: string
}
export default function TextLink ({href, text}: textLinkProps){
    return(
        <Link className="custom_text_link" href={href}>{text}</Link>
    )
}