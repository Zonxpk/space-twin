/**
 * Web3Forms sends each request to the inbox this key was made for. The key is public by design:
 * it can only send mail to that inbox. Without a key the page does not offer the form.
 */
export const ACCESS_KEY = import.meta.env?.VITE_ACCESS_KEY ?? "";
const ENDPOINT = "https://api.web3forms.com/submit";

/** Sends one request. It resolves only when the service says it was accepted. */
export async function requestAccess({ email, property, trap = false }, { key = ACCESS_KEY, post = fetch } = {}) {
  const response = await post(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: key,
      subject: "Space Twin access request",
      from_name: "Space Twin",
      email,
      property: property || "Not given",
      botcheck: trap,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.success) throw new Error(result.message ?? `HTTP ${response.status}`);
}
