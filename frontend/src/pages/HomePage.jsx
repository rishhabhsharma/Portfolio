import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { fetchProducts } from "@/lib/api";
import { ProductCard } from "@/components/product/ProductCard";
import { DynastyMarquee } from "@/components/common/DynastyMarquee";
import { BRAND_NAME, BRAND_TAGLINE, HERO_IMAGES, INSTAGRAM_URL, REFERENCE_FEED_IMAGES, WHATSAPP_LINK } from "@/data/brand";

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredError, setFeaturedError] = useState("");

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
    <main className="bg-[#FDFCF8]" data-testid="home-page">
      <section className="relative h-[82vh] overflow-hidden border-b border-[#E5E0D8]" data-testid="hero-section">
        <img src={HERO_IMAGES[0]} alt="ArcLoom royal heritage backdrop" className="absolute inset-0 h-full w-full object-cover object-center" data-testid="hero-image" />
        <div className="absolute inset-0 bg-[#1a0d0d]/45" />
        <div className="absolute inset-0 mx-auto flex w-full max-w-7xl items-center px-4 md:px-8">
          <div className="max-w-2xl space-y-6 text-[#FDFCF8] fade-in-up" data-testid="hero-content">
            <p className="text-sm uppercase tracking-[0.28em]">{BRAND_NAME} Couture</p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl">{BRAND_TAGLINE}</h1>
            <p className="max-w-lg text-sm md:text-base">History as the backdrop. Craft in focus. Designed for women who wear legacy with modern ease.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/collections" data-testid="hero-view-collections-link">
                <Button className="rounded-none bg-[#4A0404] px-8 py-3 text-xs uppercase tracking-[0.2em] text-[#FDFCF8] hover:bg-[#2A0202]">View Collections</Button>
              </Link>
              <a href={WHATSAPP_LINK()} target="_blank" rel="noreferrer" data-testid="hero-whatsapp-link">
                <Button variant="outline" className="rounded-none border-[#C5A059] bg-[#FDFCF8]/5 px-8 py-3 text-xs uppercase tracking-[0.2em] text-[#FDFCF8] hover:bg-[#FDFCF8]/10">Inquire on WhatsApp</Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      <DynastyMarquee />

      <section className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 py-16 md:grid-cols-2 md:px-8 md:py-24" data-testid="legacy-story-section">
        <div className="space-y-4" data-testid="legacy-story-text">
          <p className="text-xs uppercase tracking-[0.2em] text-[#1B5E6D]">The Royal Legacy</p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#4A0404]">Maximalism, refined.</h2>
          <p className="text-sm text-[#5A5A5A]">Each drape draws from dynasty archives, regal architecture, and artisanal embroidery translated for contemporary celebrations.</p>
          <Link to="/collections" className="inline-block text-sm text-[#4A0404] underline decoration-[#C5A059] underline-offset-4" data-testid="legacy-explore-link">Explore the Treasury</Link>
        </div>
        <div className="overflow-hidden border border-[#C5A059]/40" data-testid="legacy-story-image-container">
          <img src={REFERENCE_FEED_IMAGES[0]} alt="ArcLoom pink royal saree look" className="aspect-[4/5] w-full object-cover" data-testid="legacy-story-image" />
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-8 md:pb-24" data-testid="featured-products-section">
        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#4A0404]">The Treasury</h2>
        <p className="mt-2 max-w-xl text-sm text-[#5A5A5A]" data-testid="featured-products-subtitle">Handpicked couture edits inspired by maroon, gold, aqua, and pink frames from ArcLoom’s visual language.</p>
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
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-8 md:pb-24" data-testid="court-chronicles-section">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#4A0404]" data-testid="court-chronicles-title">The Court Chronicles</h2>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-[0.2em] text-[#4A0404] underline decoration-[#C5A059] underline-offset-4" data-testid="court-chronicles-instagram-link">
            View Instagram
          </a>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4" data-testid="court-chronicles-grid">
          {REFERENCE_FEED_IMAGES.map((image, index) => (
            <div key={image} className="overflow-hidden border border-[#E5E0D8] bg-[#F4F1EA]" data-testid={`court-chronicle-card-${index}`}>
              <img src={image} alt={`ArcLoom reference frame ${index + 1}`} className="aspect-[3/4] w-full object-cover" data-testid={`court-chronicle-image-${index}`} />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
