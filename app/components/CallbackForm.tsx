"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "../i18n/LocaleProvider";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  preferredTime: "",
  message: "",
};

type Status = { state: "idle" | "submitting" | "success" | "error"; message?: string };

// `enquiry` turns the callback form into a project enquiry: the request is
// tagged with its topic, and an email address is enough to be answered.
export type EnquiryCopy = {
  topic: string;
  phone: string;
  email: string;
  message: string;
  required: string;
  submit: string;
};

export default function CallbackForm({ enquiry }: { enquiry?: EnquiryCopy }) {
  const { messages } = useLocale();
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const updateField = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const reachable = form.phone.trim() || (enquiry && form.email.trim());
    if (!form.name.trim() || !reachable) {
      setStatus({ state: "error", message: enquiry?.required ?? messages.contact.required });
      return;
    }

    setStatus({ state: "submitting", message: messages.contact.sending });

    try {
      const response = await fetch("/api/callback-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, topic: enquiry?.topic }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Submission failed.");

      setStatus({ state: "success", message: messages.contact.success });
      setForm(initialForm);
    } catch (error) {
      setStatus({
        state: "error",
        message: error instanceof Error ? error.message : messages.contact.failed,
      });
    }
  };

  const inputClass =
    "detail-input w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors";

  return (
    <section
      aria-labelledby={enquiry ? undefined : "callback-heading"}
      className={enquiry ? undefined : "mt-16"}
    >
      {!enquiry && (
        <div className="flex items-center gap-4">
          <h2
            id="callback-heading"
            className="detail-muted text-xs font-semibold uppercase tracking-[0.32em]"
          >
            {messages.contact.callback}
          </h2>
          <div className="detail-rule h-px flex-1" />
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 grid gap-4 sm:grid-cols-2">
        <input
          type="text"
          required
          placeholder={messages.contact.name}
          aria-label={messages.contact.name}
          value={form.name}
          onChange={(e) => updateField("name", e.target.value)}
          className={inputClass}
        />
        <input
          type="tel"
          required={!enquiry}
          placeholder={enquiry?.phone ?? messages.contact.phone}
          aria-label={enquiry?.phone ?? messages.contact.phone}
          value={form.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          className={inputClass}
        />
        <input
          type="email"
          placeholder={enquiry?.email ?? messages.contact.email}
          aria-label={messages.common.email}
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          className={inputClass}
        />
        <input
          type="text"
          placeholder={messages.contact.time}
          aria-label={messages.contact.time}
          value={form.preferredTime}
          onChange={(e) => updateField("preferredTime", e.target.value)}
          className={inputClass}
        />
        <textarea
          placeholder={enquiry?.message ?? messages.contact.message}
          aria-label={enquiry?.message ?? messages.contact.message}
          value={form.message}
          onChange={(e) => updateField("message", e.target.value)}
          rows={3}
          className={`${inputClass} sm:col-span-2 resize-none`}
        />

        <div className="flex items-center gap-4 sm:col-span-2">
          <button
            type="submit"
            disabled={status.state === "submitting"}
            className="detail-action-primary rounded-full px-6 py-3 text-sm font-semibold hover:-translate-y-1 disabled:pointer-events-none disabled:opacity-60"
          >
            {status.state === "submitting" ? messages.contact.sending : enquiry?.submit ?? messages.contact.callback}
          </button>
          {status.message && (
            <p
              role="status"
              className={`text-sm ${
                status.state === "success"
                  ? "detail-success"
                  : status.state === "error"
                    ? "detail-error"
                    : "detail-muted"
              }`}
            >
              {status.message}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
