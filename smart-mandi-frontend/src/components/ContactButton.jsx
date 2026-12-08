import { Phone, Info } from "lucide-react";
import { isDemoContact } from "../utils/contact";

function ContactButton({ phone, name }) {
    if (isDemoContact(phone)) {
        return (
            <span className="contact-demo" title="Development-only demo record. No real contact available.">
                <Info size={14} aria-hidden="true" /> Demo record, no contact
            </span>
        );
    }
    return (
        <a className="btn btn-sm btn-outline" href={`tel:${phone}`} onClick={(e) => e.stopPropagation()} aria-label={`Call ${name}`}>
            <Phone size={14} aria-hidden="true" /> {phone}
        </a>
    );
}

export default ContactButton;
