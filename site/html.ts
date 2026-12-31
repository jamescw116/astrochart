/** Text as it is, also inside an attribute. */
export const esc = (text: string): string => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** An attribute that is only there when it is true. */
export const when = (on: boolean, attribute: string): string => (on ? ` ${attribute}` : "");
