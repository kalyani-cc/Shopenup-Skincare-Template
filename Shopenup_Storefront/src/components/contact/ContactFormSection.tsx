"use client";

import { FormEvent, useState } from "react";
import { submitContactForm } from "@/lib/shopenup/contact";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
};

const initialFormState: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  message: "",
};

export default function ContactFormSection() {
  const [form, setForm] = useState<FormState>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const email = form.email.trim();
    const message = form.message.trim();
    const name = [form.firstName.trim(), form.lastName.trim()]
      .filter(Boolean)
      .join(" ");

    if (!email) {
      setFeedback({ type: "error", message: "Email is required." });
      return;
    }

    if (!message) {
      setFeedback({ type: "error", message: "Message is required." });
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await submitContactForm({
        name: name || "Website visitor",
        email,
        message,
        subject: "Website contact form",
      });

      if (!response.success) {
        setFeedback({
          type: "error",
          message: response.error || "Failed to submit form.",
        });
        return;
      }

      setForm(initialFormState);
      setFeedback({
        type: "success",
        message: "Thank you! Your message has been sent successfully.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to submit form.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="contact-form">
        <form id="contact-form" onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6">
              <div className="form-group">
                <input
                  className="form-control"
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  value={form.firstName}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      firstName: event.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="form-group">
                <input
                  className="form-control"
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  value={form.lastName}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      lastName: event.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="col-12">
              <div className="form-group">
                <input
                  className="form-control"
                  type="email"
                  name="email"
                  placeholder="Email address"
                  value={form.email}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  required
                />
              </div>
            </div>
            <div className="col-12">
              <div className="form-group">
                <textarea
                  className="form-control"
                  name="message"
                  placeholder="Message"
                  value={form.message}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      message: event.target.value,
                    }))
                  }
                  required
                />
              </div>
            </div>
            <div className="col-12">
              <div className="form-group mb-0">
                <button
                  className="btn btn-sm"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "SENDING..." : "SUBMIT"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
      {feedback ? (
        <div
          className={`form-message mt-3 ${
            feedback.type === "success" ? "success" : "error"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}
    </>
  );
}
