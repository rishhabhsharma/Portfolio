import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (event) => {
    event.preventDefault();
    toast.success("Thank you! We will get back to you soon.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="contact-page">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2" data-testid="contact-layout-grid">
        <section className="space-y-4" data-testid="contact-info-section">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500" data-testid="contact-kicker">Get in Touch</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-stone-900" data-testid="contact-title">Let us help you find your piece.</h1>
          <p className="text-sm text-stone-600" data-testid="contact-description">
            For custom orders, bridal sets, or styling help, send us a message and we’ll reach out shortly.
          </p>
          <p className="text-sm text-stone-700" data-testid="contact-email">Email: hello@luminasilver.in</p>
          <p className="text-sm text-stone-700" data-testid="contact-phone">Phone: +91 98765 43210</p>
        </section>

        <form className="space-y-4 border border-stone-200 bg-white p-6" onSubmit={handleSubmit} data-testid="contact-form">
          <Input className="rounded-none border-stone-300" placeholder="Your Name" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required data-testid="contact-input-name" />
          <Input className="rounded-none border-stone-300" type="email" placeholder="Your Email" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} required data-testid="contact-input-email" />
          <textarea
            className="min-h-36 w-full rounded-none border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
            placeholder="Your Message"
            value={form.message}
            onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
            required
            data-testid="contact-input-message"
          />
          <Button className="rounded-none bg-stone-900 px-8 py-3 text-xs uppercase tracking-[0.18em] text-white hover:bg-stone-800" data-testid="contact-submit-button">Send Message</Button>
        </form>
      </div>
    </main>
  );
}
