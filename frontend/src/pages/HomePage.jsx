import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { fetchProducts } from "@/lib/api";
import { ProductCard } from "@/components/product/ProductCard";
import { useStore } from "@/context/StoreContext";

const heroImage =
  "https://images.unsplash.com/photo-1644385769124-aaa3616737ae?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2ODh8MHwxfHNlYXJjaHwxfHxpbmRpYW4lMjB3b21hbiUyMHNpbHZlciUyMGpld2VsbGVyeSUyMHBvcnRyYWl0JTIwbWluaW1hbGlzdGljfGVufDB8fHx8MTc3MzY4Nzc3OXww&ixlib=rb-4.1.0&q=85";

const categories = [
  { label: "Earrings", image: "https://images.unsplash.com/photo-1699894717165-f23fe4ab9356?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODF8MHwxfHNlYXJjaHw0fHxzaWx2ZXIlMjBlYXJyaW5ncyUyMGluZGlhbiUyMHN0eWxlJTIwd2hpdGUlMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3MzY4Nzc4MXww&ixlib=rb-4.1.0&q=85" },
  { label: "Necklaces", image: "https://images.unsplash.com/photo-1718312267215-58bbba315a15?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzOTB8MHwxfHNlYXJjaHw0fHxveGlkaXplZCUyMHNpbHZlciUyMG5lY2tsYWNlJTIwaW5kaWFuJTIwamV3ZWxsZXJ5JTIwd2hpdGUlMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3MzY4Nzc5NXww&ixlib=rb-4.1.0&q=85" },
  { label: "Rings", image: "https://images.unsplash.com/photo-1624588057318-5f1b2eb81012?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDB8MHwxfHNlYXJjaHwxfHxqZXdlbGxlcnklMjBhcnRpc2FuJTIwaGFuZHMlMjB3b3JraW5nJTIwc2lsdmVyfGVufDB8fHx8MTc3MzY4Nzc4Mnww&ixlib=rb-4.1.0&q=85" },
];

export default function HomePage() {
  const { addToCart } = useStore();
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
    <main data-testid="home-page">
      <section className="relative min-h-[72vh] overflow-hidden border-b border-stone-200" data-testid="hero-section">
        <img src={heroImage} alt="Indian inspired silver jewellery" className="h-full w-full object-cover object-center" data-testid="hero-image" />
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 mx-auto flex w-full max-w-7xl items-center px-4 md:px-8">
          <div className="max-w-xl space-y-6 text-white fade-in-up" data-testid="hero-content">
            <p className="text-sm uppercase tracking-[0.2em]">Indian-inspired 925 silver</p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl">Minimal jewellery for modern rituals.</h1>
            <p className="max-w-md text-sm md:text-base">Discover handcrafted pieces designed for weddings, festive occasions, and everyday elegance.</p>
            <Link to="/shop" data-testid="hero-shop-now-link">
              <Button className="rounded-none bg-white px-8 py-3 text-xs uppercase tracking-[0.2em] text-stone-900 hover:bg-stone-100">Shop Now</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="category-section">
        <h2 className="font-display text-3xl text-stone-900">Shop by Category</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3" data-testid="category-grid">
          {categories.map((category) => (
            <Link to={`/shop?category=${encodeURIComponent(category.label)}`} key={category.label} className="group border border-stone-200 bg-white" data-testid={`category-card-${category.label.toLowerCase()}`}>
              <div className="aspect-[4/3] overflow-hidden bg-stone-100">
                <img src={category.image} alt={`${category.label} silver jewellery`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" data-testid={`category-image-${category.label.toLowerCase()}`} />
              </div>
              <div className="p-4">
                <p className="font-display text-2xl text-stone-900" data-testid={`category-name-${category.label.toLowerCase()}`}>{category.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-8 md:pb-24" data-testid="featured-products-section">
        <h2 className="font-display text-3xl text-stone-900">Featured Pieces</h2>
        {loadingFeatured && (
          <p className="mt-6 text-sm text-stone-500" data-testid="featured-products-loading-text">
            Loading featured products...
          </p>
        )}
        {featuredError && (
          <p className="mt-6 text-sm text-red-600" data-testid="featured-products-error-text">
            {featuredError}
          </p>
        )}
        {!loadingFeatured && !featuredError && (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" data-testid="featured-products-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
