"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { ArrowRightIcon, CheckIcon } from "@/app/(component)/Icons";
import {
  CopyIcon,
  MailIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "./ContactIcons";

const CONTACT = {
  email: "info@company.com",
  phoneDisplay: "+1 (234) 567-8900",
  phoneHref: "tel:+1234567890",
  whatsappDisplay: "+1 (234) 567-8900",
  whatsappHref: "https://wa.me/1234567890",
};

const TOPICS = [
  "Order or delivery",
  "Product question",
  "Gifting & custom boxes",
  "Wholesale",
  "Something else",
];

const FAQS = [
  {
    question: "How quickly will I hear back?",
    answer:
      "We are a small team, so replies usually arrive within one business day. Messages that arrive over the weekend are answered on the next working day.",
  },
  {
    question: "Can I include a gift note?",
    answer:
      "Yes. Tell us the note you would like in your message and we will add it to the box before it leaves the chocolate kitchen.",
  },
  {
    question: "Do you make custom boxes for events?",
    answer:
      "We do small runs for weddings, gifting and offices. Share the date, quantity and any dietary needs, and we will reply with options.",
  },
  {
    question: "Something is wrong with my order.",
    answer:
      "Send your order number and a photo of what arrived. We will look into it and make it right as quickly as we can.",
  },
];

type CopyTarget = "email" | "phone" | "whatsapp" | "draft";

async function writeToClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to the legacy path below.
  }

  try {
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "0";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(field);
    return copied;
  } catch {
    return false;
  }
}

export default function ContactContent() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: "",
    message: "",
  });
  const [draft, setDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  function update(field: keyof typeof form) {
    return (
      event: ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
      setDraft(null);
    };
  }

  async function handleCopy(value: string, target: CopyTarget) {
    const succeeded = await writeToClipboard(value);
    setCopied(succeeded ? target : null);
    setAnnouncement(
      succeeded
        ? "Copied to clipboard."
        : "Could not copy automatically. Please select the text and copy it.",
    );

    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => {
      setCopied(null);
      setAnnouncement("");
    }, 3200);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim();
    const topic = form.topic || TOPICS[0];
    const message = form.message.trim();
    if (!name || !email || !message) return;

    const body = [
      `From: ${name} (${email})`,
      `Topic: ${topic}`,
      "",
      message,
    ].join("\n");

    setDraft(body);

    const subject = encodeURIComponent(`${topic} — message from ${name}`);
    window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${encodeURIComponent(body)}`;
  }

  const channels = [
    {
      key: "email" as const,
      icon: <MailIcon size={20} />,
      label: "Email",
      value: CONTACT.email,
      hint: "Best for orders, gifting and anything that needs detail.",
      href: `mailto:${CONTACT.email}`,
      action: "Write to us",
      copyLabel: "Copy email address",
      external: false,
    },
    {
      key: "phone" as const,
      icon: <PhoneIcon size={20} />,
      label: "Phone",
      value: CONTACT.phoneDisplay,
      hint: "Prefer to talk it through? Give the team a ring.",
      href: CONTACT.phoneHref,
      action: "Call the team",
      copyLabel: "Copy phone number",
      external: false,
    },
    {
      key: "whatsapp" as const,
      icon: <WhatsAppIcon size={20} />,
      label: "WhatsApp",
      value: CONTACT.whatsappDisplay,
      hint: "Quick questions, photos and order updates.",
      href: CONTACT.whatsappHref,
      action: "Open WhatsApp",
      copyLabel: "Copy WhatsApp number",
      external: true,
    },
  ];

  return (
    <>
      <section className="contact-hero">
        <div className="cacao-container contact-hero__inner">
          <div className="contact-hero__copy">
            <p className="cacao-eyebrow cacao-eyebrow--dark">Contact us</p>
            <h1>Let’s talk chocolate.</h1>
            <p className="contact-hero__lede">
              Questions about an order, a gift, or a custom box? 
            </p>
            <div className="contact-hero__actions">
              <a
                className="cacao-pill-btn cacao-pill-btn--gold"
                href="#message"
              >
                Send a message
                <ArrowRightIcon size={18} />
              </a>
              <a
                className="cacao-pill-btn cacao-pill-btn--secondary"
                href={CONTACT.whatsappHref}
                rel="noreferrer"
                target="_blank"
              >
                <WhatsAppIcon size={18} />
                Chat on WhatsApp
              </a>
            </div>
         
          </div>

          <div className="contact-hero__art" aria-hidden="true">
            <svg fill="none" viewBox="0 0 260 320">
              <path
                d="M130 286c-40 0-68-38-68-88 0-62 30-116 68-116s68 54 68 116c0 50-28 88-68 88Z"
                stroke="currentColor"
                strokeWidth="2.5"
              />
              <path
                d="M130 82c-20 34-28 74-28 116 0 40 8 68 28 88M130 82c20 34 28 74 28 116 0 40-8 68-28 88M104 104c8 22 12 50 12 78 0 44-6 80-14 100M156 104c-8 22-12 50-12 78 0 44 6 80 14 100"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.4"
              />
              <path
                d="M130 82V54c0-10 6-18 16-22"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
              <circle cx="130" cy="188" fill="currentColor" opacity=".85" r="6" />
              <circle
                cx="130"
                cy="112"
                fill="currentColor"
                opacity=".35"
                r="3.5"
              />
              <circle
                cx="130"
                cy="264"
                fill="currentColor"
                opacity=".35"
                r="3.5"
              />
            </svg>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="contact-channels-title"
        className="contact-channels"
      >
        <div className="cacao-container">
          <header className="contact-section-head">
            <p className="cacao-eyebrow cacao-eyebrow--light">Direct lines</p>
            <h2 id="contact-channels-title">Reach us directly</h2>
          </header>

          <div className="contact-channels__grid">
            {channels.map((channel) => {
              const isCopied = copied === channel.key;
              return (
                <article className="contact-channel" key={channel.key}>
                  <span className="contact-channel__icon">{channel.icon}</span>
                  <div>
                    <p className="contact-channel__label">{channel.label}</p>
                    <a
                      className="contact-channel__value"
                      href={channel.href}
                      {...(channel.external
                        ? { rel: "noreferrer", target: "_blank" }
                        : {})}
                    >
                      {channel.value}
                    </a>
                    <p className="contact-channel__hint">{channel.hint}</p>
                  </div>
                  <div className="contact-channel__footer">
                    <a
                      className="contact-channel__cta"
                      href={channel.href}
                      {...(channel.external
                        ? { rel: "noreferrer", target: "_blank" }
                        : {})}
                    >
                      {channel.action}
                      <ArrowRightIcon size={16} />
                    </a>
                    <button
                      aria-label={channel.copyLabel}
                      className="contact-copy"
                      data-copied={isCopied}
                      onClick={() => void handleCopy(channel.value, channel.key)}
                      type="button"
                    >
                      {isCopied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                      {isCopied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="contact-form-title"
        className="contact-main"
        id="message"
      >
        <div className="cacao-container contact-main__grid">
          <div className="contact-form-card">
            <header>
              <p className="cacao-eyebrow cacao-eyebrow--light">Write to us</p>
              <h2 id="contact-form-title">Send a message</h2>
              <p className="contact-form-card__intro">
                Tell us a little about what you need. We will open your email
                app with the message ready to send — nothing leaves your device
                until you press send.
              </p>
            </header>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-form__row">
                <div className="contact-field">
                  <label htmlFor="contact-name">Your name</label>
                  <input
                    autoComplete="name"
                    id="contact-name"
                    name="name"
                    onChange={update("name")}
                    placeholder="Amelia Hart"
                    required
                    type="text"
                    value={form.name}
                  />
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-email">Email address</label>
                  <input
                    autoComplete="email"
                    id="contact-email"
                    inputMode="email"
                    name="email"
                    onChange={update("email")}
                    placeholder="you@example.com"
                    required
                    type="email"
                    value={form.email}
                  />
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-topic">What is it about?</label>
                <select
                  id="contact-topic"
                  name="topic"
                  onChange={update("topic")}
                  required
                  value={form.topic}
                >
                  <option disabled value="">
                    Choose a topic
                  </option>
                  {TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              <div className="contact-field">
                <div className="contact-field__top">
                  <label htmlFor="contact-message">Your message</label>
                  <span className="contact-field__count" aria-hidden="true">
                    {form.message.length}/1200
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  maxLength={1200}
                  name="message"
                  onChange={update("message")}
                  placeholder="Order number, dates, dietary needs or anything else that helps us help you."
                  required
                  rows={5}
                  value={form.message}
                />
              </div>

              <div className="contact-form__footer">
                <p className="contact-form__note" id="contact-form-note">
                  Takes about two minutes. No account needed.
                </p>
                <button
                  className="cacao-pill-btn cacao-pill-btn--primary contact-form__submit"
                  type="submit"
                >
                  Compose email
                  <ArrowRightIcon size={18} />
                </button>
              </div>
            </form>

            {draft && (
              <div className="contact-draft" role="status">
                <p className="contact-draft__head">
                  <CheckIcon size={17} />
                  Your email draft is ready
                </p>
                <p>
                  If your email app did not open, copy the message and send it
                  to <strong>{CONTACT.email}</strong>.
                </p>
                <div className="contact-draft__actions">
                  <button
                    className="contact-copy"
                    data-copied={copied === "draft"}
                    onClick={() => void handleCopy(draft, "draft")}
                    type="button"
                  >
                    {copied === "draft" ? (
                      <CheckIcon size={15} />
                    ) : (
                      <CopyIcon size={15} />
                    )}
                    {copied === "draft" ? "Copied" : "Copy message"}
                  </button>
                  <a
                    className="contact-copy contact-copy--link"
                    href={`mailto:${CONTACT.email}`}
                  >
                    <MailIcon size={15} />
                    Open email app
                  </a>
                </div>
              </div>
            )}
          </div>

          <aside className="contact-aside">
            <section
              aria-labelledby="contact-next-title"
              className="contact-next"
            >
              <h2 id="contact-next-title">What happens next</h2>
              <ol>
                <li>
                  <span className="contact-next__num">1</span>
                  <div>
                    <strong>We read it</strong>
                    <p>Every message reaches a real person on the team.</p>
                  </div>
                </li>
                <li>
                  <span className="contact-next__num">2</span>
                  <div>
                    <strong>We reply with options</strong>
                    <p>
                      Answers, timings and next steps — in plain language.
                    </p>
                  </div>
                </li>
                <li>
                  <span className="contact-next__num">3</span>
                  <div>
                    <strong>We pack with care</strong>
                    <p>
                      If something needs to ship, it leaves the kitchen wrapped
                      by hand.
                    </p>
                  </div>
                </li>
              </ol>
            </section>

            <section aria-labelledby="contact-faq-title" className="contact-faq">
              <h2 id="contact-faq-title">Good to know</h2>
              <div className="contact-faq__list">
                {FAQS.map((item) => (
                  <details className="contact-faq__item" key={item.question}>
                    <summary>{item.question}</summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </section>

      <p className="contact-visually-hidden" role="status">
        {announcement}
      </p>
    </>
  );
}
