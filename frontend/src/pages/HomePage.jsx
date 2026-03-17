import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { fetchProducts } from "@/lib/api";
import { ProductCard } from "@/components/product/ProductCard";
import { DynastyMarquee } from "@/components/common/DynastyMarquee";
import {
  BRAND_HERITAGE_LINE,
  BRAND_NAME,
  BRAND_QUOTE,
  BRAND_TAGLINE,
  HERO_IMAGES,
  HERITAGE_BANNERS,
  INSTAGRAM_URL,
  REEL_EMBED_LINKS,
  REFERENCE_FEED_IMAGES,
  TEXTURE_IMAGES,
  WHATSAPP_LINK,
} from "@/data/brand";

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredError, setFeaturedError] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadFeatured = async () => {
      setLoadingFeatured(true);
      setFeaturedError("");
      try {
        const data = await fetchProducts({ featured: true });
        setFeaturedProducts(data.products || []);
      } catch {
        setFeaturedError("Unable to load featured products right now.");
      } finally {
        setLoadingFeatured(false);
      }
    };
    loadFeatured();
  }, []);

  return (
    <main className="bg-[#0e0808] text-[#F4E7CF]" data-testid="home-page">
      <section className="relative h-[82vh] overflow-hidden border-b border-[#5d3a2c]" data-testid="hero-section">
        <img
          src={HERO_IMAGES[heroIndex]}
          alt="ArcLoom royal heritage backdrop"
          className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-700"
          data-testid="hero-image"
        />
        <div className="absolute inset-0 bg-black/50" />
        <img src={TEXTURE_IMAGES[0]} alt="Silk texture overlay" className="texture-overlay" data-testid="hero-texture-overlay" />
        <div className="absolute inset-0 mx-auto flex w-full max-w-7xl items-center px-4 md:px-8">
          <div className="max-w-2xl space-y-6 text-[#FDFCF8] fade-in-up" data-testid="hero-content">
            <p className="text-sm uppercase tracking-[0.28em]">{BRAND_NAME} Couture</p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl">{BRAND_TAGLINE}</h1>
            <p className="max-w-xl text-sm md:text-base">{BRAND_QUOTE}. Designed for women who wear legacy with modern ease.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/collections" data-testid="hero-view-collections-link">
                <Button className="rounded-none bg-[#4A0404] px-8 py-3 text-xs uppercase tracking-[0.2em] text-[#FDFCF8] hover:bg-[#2A0202]">View Collections</Button>
              </Link>
              <a href={WHATSAPP_LINK()} target="_blank" rel="noreferrer" data-testid="hero-whatsapp-link">
                <Button variant="outline" className="rounded-none border-[#C5A059] bg-transparent px-8 py-3 text-xs uppercase tracking-[0.2em] text-[#FDFCF8] hover:bg-[#C5A059]/10">Inquire on WhatsApp</Button>
              </a>
            </div>
          </div>
        </div>
        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 md:left-8" data-testid="hero-slide-controls">
          {HERO_IMAGES.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setHeroIndex(index)}
              className={`h-1.5 w-8 border ${heroIndex === index ? "bg-[#C5A059] border-[#C5A059]" : "border-[#FDFCF8]/50 bg-[#FDFCF8]/20"}`}
              data-testid={`hero-slide-dot-${index}`}
            />
          ))}
        </div>
      </section>

      <DynastyMarquee />

      <section
        className="parallax-lite relative mx-auto mt-12 flex h-[58vh] w-full max-w-7xl items-end overflow-hidden border border-[#5d3a2c]"
        style={{ backgroundImage: `url(${HERO_IMAGES[1]})`, backgroundSize: "cover", backgroundPosition: "center" }}
        data-testid="palace-parallax-section"
      >
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative z-10 p-8 md:p-12" data-testid="palace-parallax-content">
          <p className="text-xs uppercase tracking-[0.24em] text-[#C5A059]">Royal Passage</p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl text-[#FDFCF8]">Where palace walls move with your story.</h2>
        </div>
      </section>

      <section className="relative mx-auto w-full max-w-7xl overflow-hidden border border-[#5d3a2c] bg-[#170f0f] px-6 py-14 md:mt-16 md:px-12" data-testid="heritage-manifesto-section">
        <img src={TEXTURE_IMAGES[1]} alt="Embroidery texture" className="texture-overlay" data-testid="manifesto-texture-overlay" />
        <p className="relative z-10 text-xs uppercase tracking-[0.24em] text-[#C5A059]" data-testid="heritage-manifesto-kicker">A Glittering Showcase</p>
        <h2 className="relative z-10 mt-3 font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]" data-testid="heritage-manifesto-title">
          The Opulence of Zardozi
        </h2>
        <p className="relative z-10 mt-4 max-w-4xl font-royal text-2xl italic text-[#C5A059]" data-testid="heritage-manifesto-quote">
          “To delve into history, we need courage, patience, and purity of intention.”
        </p>
        <p className="relative z-10 mt-4 max-w-3xl text-sm text-[#d8c8ae]" data-testid="heritage-manifesto-description">
          {BRAND_HERITAGE_LINE}. ArcLoom celebrates handcraft through legacy silhouettes, rich textures, and regal detail.
        </p>
      </section>

      <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 py-16 md:grid-cols-2 md:px-8 md:py-24" data-testid="legacy-story-section">
        <div className="space-y-4" data-testid="legacy-story-text">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C5A059]">The Royal Legacy</p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]">Maximalism, refined.</h2>
          <p className="text-sm text-[#d8c8ae]">Each drape draws from dynasty archives, regal architecture, and artisanal embroidery translated for contemporary celebrations.</p>
          <Link to="/collections" className="inline-block text-sm text-[#C5A059] underline decoration-[#C5A059] underline-offset-4" data-testid="legacy-explore-link">Explore the Treasury</Link>
        </div>
        <div className="overflow-hidden border border-[#5d3a2c]" data-testid="legacy-story-image-container">
          <img src={REFERENCE_FEED_IMAGES[0]} alt="ArcLoom pink royal saree look" className="aspect-[4/5] w-full object-cover" data-testid="legacy-story-image" />
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-8 md:pb-24" data-testid="heritage-banners-section">
        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]" data-testid="heritage-banners-title">Curated Legacy Edits</h2>
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2" data-testid="heritage-banners-grid">
          {HERITAGE_BANNERS.map((banner, index) => (
            <Link
              key={banner.subtitle}
              to={`/collections?category=${encodeURIComponent(index % 2 === 0 ? "Sarees" : "Couture")}`}
              className="group relative overflow-hidden border border-[#E5E0D8]"
              data-testid={`heritage-banner-card-${index}`}
            >
              <img src={banner.image} alt={banner.subtitle} className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105" data-testid={`heritage-banner-image-${index}`} />
              <div className="absolute inset-0 bg-[#2b110f]/35" />
              <div className="absolute bottom-0 left-0 p-5 text-[#FDFCF8]">
                <p className="text-xs uppercase tracking-[0.2em]" data-testid={`heritage-banner-title-${index}`}>{banner.title}</p>
                <h3 className="font-display text-3xl" data-testid={`heritage-banner-subtitle-${index}`}>{banner.subtitle}</h3>
                <p className="mt-1 text-xs uppercase tracking-[0.18em]" data-testid={`heritage-banner-cta-${index}`}>Explore</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-8 md:pb-24" data-testid="featured-products-section">
        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]">The Treasury</h2>
        <p className="mt-2 max-w-xl text-sm text-[#d8c8ae]" data-testid="featured-products-subtitle">Handpicked couture edits inspired by maroon, gold, aqua, and pink frames from ArcLoom’s visual language.</p>
        {loadingFeatured && (
          <p className="mt-6 text-sm text-[#5A5A5A]" data-testid="featured-products-loading-text">
            Loading featured products...
          </p>
        )}
        {featuredError && (
          <p className="mt-6 text-sm text-red-600" data-testid="featured-products-error-text">
            {featuredError}
          </p>
        )}
        {!loadingFeatured && !featuredError && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4" data-testid="featured-products-grid">
            {featuredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-8 md:pb-24" data-testid="runway-reels-section">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]" data-testid="runway-reels-title">The Runway Bracket</h2>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-[0.2em] text-[#C5A059] underline decoration-[#C5A059] underline-offset-4" data-testid="runway-reels-instagram-link">Watch on Instagram</a>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3" data-testid="runway-reels-grid">
          {REEL_EMBED_LINKS.map((reel, index) => (
            <a
              key={reel.text}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="group relative overflow-hidden border border-[#E5E0D8] bg-[#F4F1EA]"
              data-testid={`runway-reel-card-${index}`}
            >
              <img src={reel.image} alt={reel.text} className="aspect-[9/16] w-full object-cover transition-transform duration-700 group-hover:scale-105" data-testid={`runway-reel-image-${index}`} />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#1c0505]/70" />
              <div className="absolute bottom-0 left-0 p-4 text-[#FDFCF8]">
                <p className="text-[11px] uppercase tracking-[0.2em]" data-testid={`runway-reel-label-${index}`}>{reel.text}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em]" data-testid={`runway-reel-play-${index}`}>Play Reel</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-8 md:pb-24" data-testid="court-chronicles-section">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]" data-testid="court-chronicles-title">The Court Chronicles</h2>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-[0.2em] text-[#C5A059] underline decoration-[#C5A059] underline-offset-4" data-testid="court-chronicles-instagram-link">
            View Instagram
          </a>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4" data-testid="court-chronicles-grid">
          {REFERENCE_FEED_IMAGES.map((image, index) => (
            <div key={image} className="overflow-hidden border border-[#5d3a2c] bg-[#170f0f]" data-testid={`court-chronicle-card-${index}`}>
              <img src={image} alt={`ArcLoom reference frame ${index + 1}`} className="aspect-[3/4] w-full object-cover" data-testid={`court-chronicle-image-${index}`} />
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mb-16 w-full max-w-7xl border border-[#5d3a2c] bg-[#170f0f] px-6 py-12 md:px-12" data-testid="final-inquiry-cta-section">
        <p className="text-xs uppercase tracking-[0.24em] text-[#C5A059]" data-testid="final-inquiry-cta-kicker">Private Consultation</p>
        <h2 className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]" data-testid="final-inquiry-cta-title">Book your royal styling conversation.</h2>
        <p className="mt-3 max-w-2xl text-sm text-[#d8c8ae]" data-testid="final-inquiry-cta-description">For bridal edits, family curation, and custom drapes — our team is available on WhatsApp and Instagram.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={WHATSAPP_LINK()} target="_blank" rel="noreferrer" data-testid="final-inquiry-whatsapp-link">
            <Button className="rounded-none bg-[#4A0404] px-8 py-3 text-xs uppercase tracking-[0.2em] text-[#FDFCF8] hover:bg-[#2A0202]">Start on WhatsApp</Button>
          </a>
          <Link to="/contact" data-testid="final-inquiry-contact-link">
            <Button variant="outline" className="rounded-none border-[#C5A059] bg-transparent px-8 py-3 text-xs uppercase tracking-[0.2em] text-[#F4E7CF] hover:bg-[#2a1714]">Contact Concierge</Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
