import { sdk } from "@/lib/config";

export type ContactFormPayload = {
  name: string;
  email: string;
  message: string;
  phone?: string;
  subject?: string;
};

export type ContactFormResponse = {
  success: boolean;
  error?: string;
};

export type NewsletterSubscribeResponse = {
  success: boolean;
  error?: string;
};

export async function subscribeToNewsletter(
  email: string
): Promise<NewsletterSubscribeResponse> {
  return sdk.client.fetch<NewsletterSubscribeResponse>("/store/custom/contact", {
    method: "POST",
    body: { email: email.trim() },
  });
}

export async function submitContactForm(
  payload: ContactFormPayload
): Promise<ContactFormResponse> {
  return sdk.client.fetch<ContactFormResponse>("/store/custom/contact", {
    method: "POST",
    body: payload,
  });
}
