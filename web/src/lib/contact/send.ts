import type { ContactMessage } from "./validate";

interface SendOptions {
  apiKey: string;
  from: string;
  to: string;
}

/**
 * Sends a contact message to your inbox through Resend's REST API.
 * Replying to the email replies to the visitor (`reply_to`).
 * Docs: https://resend.com/docs/api-reference/emails/send-email
 */
export async function sendContactEmail(message: ContactMessage, options: SendOptions): Promise<void> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: options.from,
      to: [options.to],
      reply_to: message.email,
      subject: `slpdev.com — message from ${message.name}`,
      text: `${message.message}\n\n— ${message.name} <${message.email}>`,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend responded ${response.status}: ${await response.text()}`);
  }
}
