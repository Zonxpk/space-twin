export const ACCESS_EMAIL = "pakawat.zon@gmail.com";

/** A link that opens the visitor's own mail app with the request already written. */
export function accessMail(property = "") {
  const body = `Hi,\n\nI would like access to Space Twin.\n\nProperty: ${property.trim()}\n`;
  return `mailto:${ACCESS_EMAIL}?subject=${encodeURIComponent("Space Twin access request")}&body=${encodeURIComponent(body.replaceAll("\n", "\r\n"))}`;
}
