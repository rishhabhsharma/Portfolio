import { useState } from "react";
import { toast } from "sonner";
import { Instagram, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HERO_IMAGES, INSTAGRAM_URL, WHATSAPP_NUMBER, WHATSAPP_LINK } from "@/data/brand";
import { submitInquiryApi } from "@/lib/api";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await submitInquiryApi(form);
      toast.success("Thank you! Our concierge will contact you shortly.");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch {
      toast.error("Could not submit inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="contact-page">
      <section className="relative mb-10 overflow-hidden border border-[#E5E0D8]" data-testid="contact-hero-banner">
        <img src={HERO_IMAGES[1]} alt="Palace courtyard" className="h-56 w-full object-cover object-center md:h-64" data-testid="contact-hero-image" />
        <div className="absolute inset-0 bg-[#2d110f]/45" />
        <div className="absolute inset-0 flex items-end p-6 md:p-8">
          <p className="font-royal text-2xl italic text-[#FDFCF8]" data-testid="contact-hero-caption">A private consultation, tailored to your occasion.</p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2" data-testid="contact-layout-grid">
        <section className="space-y-4" data-testid="contact-info-section">
          <p className="text-xs uppercase tracking-[0.2em] text-[#1B5E6D]" data-testid="contact-kicker">Concierge Service</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]" data-testid="contact-title">Let us curate your legacy.</h1>
          <p className="text-sm text-[#d8c8ae]" data-testid="contact-description">
            Share your event, color mood, and drape preference. Our team will guide you with styling and custom inquiry support.
          </p>

          <div className="flex flex-wrap gap-3" data-testid="contact-quick-cta-row">
            <a href={WHATSAPP_LINK()} target="_blank" rel="noreferrer" data-testid="contact-whatsapp-link">
              <Button className="rounded-none bg-[#4A0404] text-xs uppercase tracking-[0.18em] text-[#FDFCF8] hover:bg-[#2A0202]">
                <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp
              </Button>
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" data-testid="contact-instagram-link">
              <Button variant="outline" className="rounded-none border-[#C5A059] text-xs uppercase tracking-[0.18em] text-[#4A0404] hover:bg-[#F4F1EA]">
                <Instagram className="mr-2 h-4 w-4" /> Instagram DM
              </Button>
            </a>
          </div>

          <p className="text-sm text-[#d8c8ae]" data-testid="contact-phone">Phone: +{WHATSAPP_NUMBER}</p>
          <p className="text-sm text-[#d8c8ae]" data-testid="contact-instagram-url">IG: @arcloomofficial</p>
        </section>

        <form className="space-y-4 border border-[#5d3a2c] bg-[#170f0f] p-6" onSubmit={handleSubmit} data-testid="contact-form">
          <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Your Name" value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} required data-testid="contact-input-name" />
          <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" type="email" placeholder="Your Email" value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} required data-testid="contact-input-email" />
          <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" placeholder="Phone Number" value={form.phone} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} data-testid="contact-input-phone" />
          <textarea
            className="min-h-36 w-full rounded-none border border-[#5d3a2c] bg-[#0f0909] px-3 py-2 text-sm text-[#F4E7CF] focus:border-[#C5A059] focus:outline-none"
            placeholder="Tell us your occasion, preferred colors, and outfit type"
            value={form.message}
            onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
            required
            data-testid="contact-input-message"
          />
          <Button className="rounded-none bg-[#4A0404] px-8 py-3 text-xs uppercase tracking-[0.18em] text-[#FDFCF8] hover:bg-[#2A0202]" disabled={submitting} data-testid="contact-submit-button">
            {submitting ? "Sending..." : "Send Inquiry"}
          </Button>
        </form>
      </div>
    </main>
  );
}
