// Demo seed records use "DEMO-" phone numbers and must never look callable
export const isDemoContact = (phone) => !phone || String(phone).toUpperCase().startsWith("DEMO");
