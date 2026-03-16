import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchFilters, fetchProducts } from "@/lib/api";
import { ProductCard } from "@/components/product/ProductCard";
import { FilterSidebar } from "@/components/product/FilterSidebar";
import { TEXTURE_IMAGES } from "@/data/brand";

export default function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [occasions, setOccasions] = useState([]);
  const [loadingFilters, setLoadingFilters] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [filtersError, setFiltersError] = useState("");
  const [productsError, setProductsError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "All");
  const [selectedOccasion, setSelectedOccasion] = useState(searchParams.get("occasion") || "All");

  useEffect(() => {
    const loadFilters = async () => {
      setLoadingFilters(true);
      setFiltersError("");
      try {
        const response = await fetchFilters();
        setCategories(response.categories || []);
        setOccasions(response.occasions || []);
      } catch {
        setFiltersError("Unable to load filter options.");
      } finally {
        setLoadingFilters(false);
      }
    };
    loadFilters();
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      setLoadingProducts(true);
      setProductsError("");
      try {
        const response = await fetchProducts({
          category: selectedCategory,
          occasion: selectedOccasion,
        });
        setProducts(response.products || []);
      } catch {
        setProductsError("Unable to load products.");
      } finally {
        setLoadingProducts(false);
      }
    };

    const params = {};
    if (selectedCategory !== "All") params.category = selectedCategory;
    if (selectedOccasion !== "All") params.occasion = selectedOccasion;
    setSearchParams(params);

    loadProducts();
  }, [selectedCategory, selectedOccasion, setSearchParams]);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="collections-page">
      <div className="mb-8 space-y-3" data-testid="shop-header">
        <p className="text-xs uppercase tracking-[0.2em] text-[#1B5E6D]">ArcLoom Collections</p>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#4A0404]">Cultural Drapes & Couture</h1>
        <p className="max-w-2xl text-sm text-[#5A5A5A]" data-testid="collections-page-subtitle">Filter by style and occasion to discover silhouettes inherited from dynasties and reimagined for modern celebrations.</p>
      </div>

      <section className="relative mb-10 overflow-hidden border border-[#E5E0D8] bg-[#F4F1EA] p-5 md:p-8" data-testid="collections-intro-panel">
        <img src={TEXTURE_IMAGES[0]} alt="Collection panel texture" className="texture-overlay" data-testid="collections-intro-texture" />
        <p className="relative z-10 max-w-3xl font-royal text-2xl italic text-[#4A0404]" data-testid="collections-intro-quote">
          “Every thread is a memory. Every silhouette, a return to courtly grace.”
        </p>
      </section>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden" data-testid="mobile-filter-chips-row">
        {["All", ...categories].slice(0, 8).map((category, idx) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`whitespace-nowrap border px-3 py-2 text-xs uppercase tracking-[0.15em] ${selectedCategory === category ? "border-[#4A0404] bg-[#4A0404] text-[#FDFCF8]" : "border-[#C5A059]/60 bg-[#FDFCF8] text-[#4A0404]"}`}
            data-testid={`mobile-category-chip-${idx}`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[320px_1fr]" data-testid="shop-layout-grid">
        <div className="hidden lg:block" data-testid="desktop-filter-sidebar-wrapper">
          <FilterSidebar
            categories={categories}
            occasions={occasions}
            selectedCategory={selectedCategory}
            selectedOccasion={selectedOccasion}
            onCategoryChange={setSelectedCategory}
            onOccasionChange={setSelectedOccasion}
          />
        </div>

        <section data-testid="shop-results-section">
          {loadingProducts && (
            <p className="mb-4 text-sm text-[#5A5A5A]" data-testid="shop-loading-products-text">
              Loading products...
            </p>
          )}
          {productsError && (
            <p className="mb-4 text-sm text-red-600" data-testid="shop-products-error-text">
              {productsError}
            </p>
          )}
          {!loadingProducts && !productsError && (
            <p className="mb-4 text-sm text-[#5A5A5A]" data-testid="shop-result-count">
              {products.length} products found
            </p>
          )}

          {!loadingProducts && !productsError && (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3" data-testid="shop-products-grid">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}

          {!loadingProducts && !productsError && products.length === 0 && (
            <p className="mt-10 text-sm text-stone-500" data-testid="shop-empty-state">No products found for this combination.</p>
          )}
        </section>
      </div>

      {(loadingFilters || filtersError) && (
        <div className="mt-4" data-testid="shop-filter-status-area">
          {loadingFilters && <p className="text-xs text-stone-500" data-testid="shop-filters-loading-text">Loading filters...</p>}
          {filtersError && <p className="text-xs text-red-600" data-testid="shop-filters-error-text">{filtersError}</p>}
        </div>
      )}
    </main>
  );
}
