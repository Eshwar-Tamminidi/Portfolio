import { useState } from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { LiquidMetalButton } from "@/components/ui/liquid-metal-button";
import emailjs from "@emailjs/browser";

// ──────────────────────────────────────────────────────────────
// EMAILJS SETUP INSTRUCTIONS
// 1. Go to https://www.emailjs.com and create a free account
// 2. Add a new "Email Service" (connect your Gmail)
// 3. Create an "Email Template" with these variables:
//      {{from_name}}  {{from_email}}  {{subject}}  {{message}}
//    Set the "To Email" field in the template to: contact.eshwar.msg@gmail.com
// 4. Replace the three placeholders below with your actual IDs:
// ──────────────────────────────────────────────────────────────
const EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID";   // e.g. "service_abc123"
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID"; // e.g. "template_xyz789"
const EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY";   // e.g. "abcDEFghiJKL"

type Status = "idle" | "sending" | "success" | "error";

export function Contact() {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [form, setForm] = useState({ from: "", from_email: "", subject: "", body: "" });
  const [status, setStatus] = useState<Status>("idle");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    const hasEmailJSKeys =
      EMAILJS_SERVICE_ID &&
      EMAILJS_SERVICE_ID !== "YOUR_SERVICE_ID" &&
      EMAILJS_TEMPLATE_ID &&
      EMAILJS_TEMPLATE_ID !== "YOUR_TEMPLATE_ID" &&
      EMAILJS_PUBLIC_KEY &&
      EMAILJS_PUBLIC_KEY !== "YOUR_PUBLIC_KEY";

    if (hasEmailJSKeys) {
      try {
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          {
            from_name: form.from,
            from_email: form.from_email,
            subject: form.subject,
            message: form.body,
            to_email: "contact.eshwar.msg@gmail.com",
          },
          EMAILJS_PUBLIC_KEY
        );
        setStatus("success");
        setForm({ from: "", from_email: "", subject: "", body: "" });
        return;
      } catch (err) {
        console.warn("EmailJS send failed, using FormSubmit fallback...", err);
      }
    }

    // Direct background submission via FormSubmit (No email app opened!)
    try {
      const formData = new FormData();
      formData.append("name", form.from);
      formData.append("email", form.from_email);
      formData.append("_subject", form.subject || "Portfolio Contact Message");
      formData.append("message", form.body);
      formData.append("_captcha", "false");

      const response = await fetch("https://formsubmit.co/ajax/contact.eshwar.msg@gmail.com", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        setStatus("success");
        setForm({ from: "", from_email: "", subject: "", body: "" });
      } else {
        setStatus("error");
      }
    } catch (err) {
      console.error("Direct form submission error:", err);
      setStatus("error");
    }
  };

  return (
    <section className="contact-section" id="contact">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
        className="contact-inner"
      >
        <p className="section-eyebrow">Contact</p>
        <h2 className="section-title">Get In Touch</h2>
        <p className="contact-subtitle">
          Have a project in mind or just want to say hello? Drop me a message!
        </p>

        <motion.form
          className="contact-form-card"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2, duration: 0.7 }}
        >
          {/* Row 1: Name + Email */}
          <div className="contact-form-row">
            <div className="contact-field">
              <label className="contact-label" htmlFor="from">Your Name</label>
              <input
                id="from"
                name="from"
                type="text"
                className="contact-input"
                placeholder="John Doe"
                value={form.from}
                onChange={handleChange}
                required
              />
            </div>
            <div className="contact-field">
              <label className="contact-label" htmlFor="from_email">Your Email</label>
              <input
                id="from_email"
                name="from_email"
                type="email"
                className="contact-input"
                placeholder="john@example.com"
                value={form.from_email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Row 2: Subject */}
          <div className="contact-field">
            <label className="contact-label" htmlFor="subject">Subject</label>
            <input
              id="subject"
              name="subject"
              type="text"
              className="contact-input"
              placeholder="Project Collaboration"
              value={form.subject}
              onChange={handleChange}
              required
            />
          </div>

          {/* Row 3: Message */}
          <div className="contact-field">
            <label className="contact-label" htmlFor="body">Message</label>
            <textarea
              id="body"
              name="body"
              className="contact-input contact-textarea"
              placeholder="Hi Eshwar, I'd love to discuss..."
              rows={6}
              value={form.body}
              onChange={handleChange}
              required
            />
          </div>

          <div className="contact-submit-row">
            {status === "success" && (
              <motion.p className="contact-status contact-status--success"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                ✅ Message sent successfully!
              </motion.p>
            )}
            {status === "error" && (
              <motion.p className="contact-status contact-status--error"
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                ❌ Failed to send. Please try again or email directly.
              </motion.p>
            )}
            <LiquidMetalButton
              label={status === "sending" ? "Sending…" : "Send Message"}
              type="submit"
              disabled={status === "sending"}
            />
          </div>
        </motion.form>
      </motion.div>
    </section>
  );
}
