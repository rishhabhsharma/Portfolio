import { BRAND_NAME, BRAND_TAGLINE, INSTAGRAM_URL, WHATSAPP_LINK } from "@/data/brand";

export const Footer = () => {
  return (
    <footer className="border-t border-[#E5E0D8] bg-[#FDFCF8]" data-testid="main-footer">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <p className="font-display text-base tracking-[0.12em] text-[#4A0404]" data-testid="footer-brand-name">
            {BRAND_NAME.toUpperCase()}
          </p>
          <p className="mt-1 text-sm text-[#5A5A5A]" data-testid="footer-brand-tagline">
            {BRAND_TAGLINE}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a href={WHATSAPP_LINK()} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-[0.18em] text-[#4A0404]" data-testid="footer-whatsapp-link">WhatsApp</a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-[0.18em] text-[#4A0404]" data-testid="footer-instagram-link">Instagram</a>
          <p className="text-xs uppercase tracking-[0.18em] text-[#5A5A5A]" data-testid="footer-copyright">
            © {new Date().getFullYear()} ARCLOOM
          </p>
        </div>
      </div>
    </footer>
  );
};
