export const Footer = () => {
  return (
    <footer className="border-t border-stone-200 bg-white" data-testid="main-footer">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <p className="font-display text-base tracking-[0.12em] text-stone-900" data-testid="footer-brand-name">
            LUMINA SILVER
          </p>
          <p className="mt-1 text-sm text-stone-500" data-testid="footer-brand-tagline">
            Indian-inspired silver jewellery, crafted with intention.
          </p>
        </div>
        <p className="text-xs uppercase tracking-[0.18em] text-stone-500" data-testid="footer-copyright">
          © {new Date().getFullYear()} Lumina Silver
        </p>
      </div>
    </footer>
  );
};
