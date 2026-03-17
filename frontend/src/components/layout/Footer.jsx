import { useState } from "react";
import { toast } from "sonner";
import { BRAND_NAME, BRAND_TAGLINE, INSTAGRAM_URL, WHATSAPP_LINK } from "@/data/brand";
import { subscribeNewsletterApi } from "@/lib/api";

export const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (event) => {
    event.preventDefault();
    setSubscribing(true);
    try {
      await subscribeNewsletterApi({ email });
      toast.success("You are now on the ArcLoom court list.");
      setEmail("");
    } catch {
      toast.error("Subscription failed. Please try again.");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="border-t border-[#5d3a2c] bg-[#120b0b]" data-testid="main-footer">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-10 md:grid-cols-[1.2fr_1fr] md:px-8">
        <div>
          <p className="font-display text-base tracking-[0.12em] text-[#F4E7CF]" data-testid="footer-brand-name">
            {BRAND_NAME.toUpperCase()}
          </p>
          <p className="mt-1 text-sm text-[#d8c8ae]" data-testid="footer-brand-tagline">
            {BRAND_TAGLINE}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <a href={WHATSAPP_LINK()} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-[0.18em] text-[#C5A059]" data-testid="footer-whatsapp-link">WhatsApp</a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-[0.18em] text-[#C5A059]" data-testid="footer-instagram-link">Instagram</a>
            <p className="text-xs uppercase tracking-[0.18em] text-[#d8c8ae]" data-testid="footer-copyright">
              © {new Date().getFullYear()} ARCLOOM
            </p>
          </div>
        </div>

        <form className="border border-[#5d3a2c] bg-[#170f0f] p-4" onSubmit={handleSubscribe} data-testid="footer-subscribe-form">
          <p className="font-royal text-2xl text-[#F4E7CF]" data-testid="footer-subscribe-title">Stay In Touch</p>
          <p className="mt-1 text-sm text-[#d8c8ae]" data-testid="footer-subscribe-subtitle">Receive new collection updates and court chronicles.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              className="h-10 flex-1 rounded-none border border-[#5d3a2c] bg-[#0f0909] px-3 text-sm text-[#F4E7CF] focus:border-[#C5A059] focus:outline-none"
              required
              data-testid="footer-subscribe-email-input"
            />
            <button
              type="submit"
              className="h-10 rounded-none bg-[#4A0404] px-4 text-xs uppercase tracking-[0.15em] text-[#FDFCF8]"
              disabled={subscribing}
              data-testid="footer-subscribe-button"
            >
              {subscribing ? "Joining..." : "Join"}
            </button>
          </div>
        </form>
      </div>
    </footer>
  );
};
