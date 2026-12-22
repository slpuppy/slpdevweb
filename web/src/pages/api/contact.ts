import type { APIRoute } from "astro";
import { CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL, RESEND_API_KEY } from "astro:env/server";
import { sendContactEmail } from "@/lib/contact/send";
import { validateContactForm } from "@/lib/contact/validate";

// The only route that runs on the server (a Cloudflare Worker); every page is static.
export const prerender = false;

type Status = "sent" | "error";

/**
 * Answers with JSON for the enhanced form (fetch from ContactForm.astro),
 * or redirects back to /contact when the browser submitted the form without JavaScript.
 */
function respond(request: Request, status: Status, message?: string): Response {
  const wantsJson = request.headers.get("accept")?.includes("application/json");
  if (wantsJson) {
    return Response.json({ status, message }, { status: status === "sent" ? 200 : 400 });
  }
  return Response.redirect(new URL(`/contact?status=${status}`, request.url), 303);
}

export const POST: APIRoute = async ({ request }) => {
  const result = validateContactForm(await request.formData());

  if (!result.ok) {
    // Bots get a fake success so they don't retry.
    if ("spam" in result) return respond(request, "sent");
    return respond(request, "error", result.error);
  }

  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set.");
    return respond(request, "error", "The contact form isn't set up yet. Please email me directly.");
  }

  try {
    await sendContactEmail(result.value, {
      apiKey: RESEND_API_KEY,
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
    });
    return respond(request, "sent");
  } catch (error) {
    console.error("[contact] Sending failed:", error);
    return respond(request, "error", "Something went wrong. Please email me directly.");
  }
};
