import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { submitContactMessage } from "../lib/feedback-store";
import { absoluteUrl } from "../lib/seo-constants";
import ogImagePath from "../assets/header-logo.webp?url";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({
    meta: [
      { title: "Contact | SnapyFile" },
      {
        name: "description",
        content:
          "Get in touch with SnapyFile. Questions, feedback, or bug reports, we'd love to hear from you.",
      },
      { property: "og:title", content: "Contact SnapyFile" },
      {
        property: "og:description",
        content: "Send us questions, feedback, or bug reports.",
      },
      { property: "og:url", content: absoluteUrl("/contact") },
      { property: "og:image", content: absoluteUrl(ogImagePath) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: absoluteUrl(ogImagePath) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/contact") }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const result = await submitContactMessage({ name, email, message });
    setBusy(false);
    if (!result.ok) {
      setError(
        result.errors["form"] ??
          result.errors["name"] ??
          result.errors["email"] ??
          result.errors["message"] ??
          "Something went wrong.",
      );
      return;
    }
    setError("");
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
    setTimeout(() => setSent(false), 5000);
  }

  const inputClass =
    "w-full h-14 px-5 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-body-md";
  const labelClass = "block font-label-md text-label-md text-navy font-semibold mb-3";

  return (
    <section className="max-w-7xl mx-auto px-margin-mobile md:px-margin-desktop py-xl md:py-2xl">
      <div className="flex flex-col items-center text-center mb-lg">
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-navy mb-xs">
          Get in touch
        </h1>
        <p className="font-body-lg text-body-lg text-slate-gray max-w-2xl">
          Questions, feedback, or found a bug? We'd love to hear from you.
        </p>
      </div>

      <div className="flex justify-center">
        <div className="w-full max-w-2xl bg-light-gray border border-cool-gray rounded-2xl shadow-sm p-6 sm:p-10 md:p-12">
          {sent && (
            <div
              role="status"
              className="mb-5 p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 flex items-center gap-2"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body-md text-body-md">
                Thanks, your message has been sent. We'll get back to you shortly.
              </span>
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 font-body-md text-body-md"
            >
              {error}
            </div>
          )}
          <form onSubmit={onSubmit} className="flex flex-col gap-7">
            <div>
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                maxLength={255}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="message" className={labelClass}>
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                maxLength={2000}
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
                className="w-full p-5 rounded-xl bg-white border border-cool-gray text-navy placeholder:text-slate-gray/70 focus:border-coral focus:ring-2 focus:ring-coral/30 transition-all duration-200 outline-none font-body-md text-body-md resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full h-14 bg-coral hover:bg-coral-hover disabled:opacity-60 text-white font-label-md text-label-md font-semibold rounded-xl shadow-sm hover:shadow-md active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2"
            >
              <span>{busy ? "Sending…" : "Send message"}</span>
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 20 }}
                aria-hidden="true"
              >
                send
              </span>
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-cool-gray flex flex-col items-center gap-1">
            <span className="font-label-sm text-label-sm text-slate-gray uppercase tracking-widest">
              Or email us directly
            </span>
            <a
              href="mailto:snapyfile@gmail.com"
              className="font-body-md text-body-md text-coral font-semibold hover:underline flex items-center gap-2"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: 18 }}
                aria-hidden="true"
              >
                mail
              </span>
              snapyfile@gmail.com
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
