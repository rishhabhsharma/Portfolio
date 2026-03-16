export const DynastyMarquee = () => {
  return (
    <section className="overflow-hidden border-y border-[#C5A059]/40 bg-[#F4F1EA] py-4" data-testid="dynasty-marquee-section">
      <div className="dynasty-marquee-track" data-testid="dynasty-marquee-track">
        <span className="mx-8 text-xs uppercase tracking-[0.34em] text-[#4A0404]">Dynasty</span>
        <span className="text-[#C5A059]" data-testid="dynasty-marquee-separator-1">✦</span>
        <span className="mx-8 text-xs uppercase tracking-[0.34em] text-[#4A0404]">Heritage</span>
        <span className="text-[#C5A059]" data-testid="dynasty-marquee-separator-2">✦</span>
        <span className="mx-8 text-xs uppercase tracking-[0.34em] text-[#4A0404]">Craft</span>
        <span className="text-[#C5A059]" data-testid="dynasty-marquee-separator-3">✦</span>
        <span className="mx-8 text-xs uppercase tracking-[0.34em] text-[#4A0404]">Dynasty</span>
        <span className="text-[#C5A059]" data-testid="dynasty-marquee-separator-4">✦</span>
        <span className="mx-8 text-xs uppercase tracking-[0.34em] text-[#4A0404]">Heritage</span>
        <span className="text-[#C5A059]" data-testid="dynasty-marquee-separator-5">✦</span>
        <span className="mx-8 text-xs uppercase tracking-[0.34em] text-[#4A0404]">Craft</span>
      </div>
    </section>
  );
};
