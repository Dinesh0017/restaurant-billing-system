import { Resend } from "resend";

let client: Resend | null = null;

// Create the client on first use, not at import time, so the build
// does not fail when RESEND_API_KEY is not set.
export function getResend(): Resend {
  if (!client) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY is not set");
    }
    client = new Resend(apiKey);
  }
  return client;
}
