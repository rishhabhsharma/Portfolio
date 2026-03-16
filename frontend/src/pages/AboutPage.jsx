const aboutImage =
  "https://images.unsplash.com/photo-1628058494685-6c2f796ac24a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDB8MHwxfHNlYXJjaHwzfHxqZXdlbGxlcnklMjBhcnRpc2FuJTIwaGFuZHMlMjB3b3JraW5nJTIwc2lsdmVyfGVufDB8fHx8MTc3MzY4Nzc4Mnww&ixlib=rb-4.1.0&q=85";

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="about-page">
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2" data-testid="about-content-grid">
        <div className="space-y-5" data-testid="about-text-section">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500" data-testid="about-kicker">Our Story</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-stone-900" data-testid="about-title">Crafted with heritage, worn with ease.</h1>
          <p className="text-sm text-stone-600" data-testid="about-paragraph-1">
            Lumina Silver was born from a love for Indian craftsmanship and modern minimalism. Every design reflects old-world techniques while staying easy to style every day.
          </p>
          <p className="text-sm text-stone-600" data-testid="about-paragraph-2">
            We work with artisans who hand-finish each piece in 925 silver, so your jewellery feels personal, timeless, and made to last.
          </p>
        </div>
        <div className="overflow-hidden border border-stone-200 bg-white" data-testid="about-image-container">
          <img src={aboutImage} alt="Artisan making silver jewellery" className="aspect-[4/5] w-full object-cover" data-testid="about-image" />
        </div>
      </div>
    </main>
  );
}
