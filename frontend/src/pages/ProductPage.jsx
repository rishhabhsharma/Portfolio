import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Instagram, MessageCircle, Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchProductById } from "@/lib/api";
import { INSTAGRAM_URL, REFERENCE_FEED_IMAGES, TEXTURE_IMAGES, WHATSAPP_LINK } from "@/data/brand";
import { useStore } from "@/context/StoreContext";

export default function ProductPage() {
  const { productId } = useParams();
  const { addToCart } = useStore();
  const [product, setProduct] = useState(null);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [productError, setProductError] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const loadProduct = async () => {
      setLoadingProduct(true);
      setProductError("");
      try {
        const data = await fetchProductById(productId);
        setProduct(data);
      } catch {
        setProductError("Unable to load product details.");
      } finally {
        setLoadingProduct(false);
      }
    };
    loadProduct();
  }, [productId]);

  if (loadingProduct) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="product-loading-page">
        <p data-testid="product-loading-text">Loading product details...</p>
      </main>
    );
  }

  if (productError || !product) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="product-error-page">
        <p className="text-sm text-red-600" data-testid="product-error-text">{productError || "Product not found."}</p>
        <Link to="/collections" className="mt-4 inline-block text-xs uppercase tracking-[0.18em] text-[#5A5A5A] hover:text-[#4A0404]" data-testid="product-error-back-link">
          Back to Collections
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="product-page">
      <Link to="/collections" className="text-xs uppercase tracking-[0.18em] text-[#5A5A5A] hover:text-[#4A0404]" data-testid="back-to-collections-link">
        ← Back to Collections
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_1fr]" data-testid="product-content-layout">
        <div className="top-28 h-fit border border-[#E5E0D8] bg-[#F4F1EA] lg:sticky" data-testid="product-image-container">
          <img src={product.image_url} alt={product.name} className="aspect-[3/4] w-full object-cover object-center" data-testid="product-main-image" />
          {product.video_url && (
            <video className="aspect-[16/9] w-full border-t border-[#E5E0D8] object-cover" src={product.video_url} controls muted loop data-testid="product-video-player" />
          )}
          <div className="grid grid-cols-3 gap-[1px] border-t border-[#E5E0D8] bg-[#E5E0D8]" data-testid="product-gallery-grid">
            {REFERENCE_FEED_IMAGES.slice(0, 3).map((image, index) => (
              <img key={image} src={image} alt={`Style frame ${index + 1}`} className="aspect-square w-full object-cover" data-testid={`product-gallery-image-${index}`} />
            ))}
          </div>
        </div>

        <div className="space-y-6" data-testid="product-info-panel">
          <p className="text-xs uppercase tracking-[0.18em] text-[#1B5E6D]" data-testid="product-meta-category-occasion">
            {product.category} · {product.occasion}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#4A0404]" data-testid="product-detail-name">{product.name}</h1>
          <div className="flex flex-wrap items-center gap-3" data-testid="product-price-block">
            {product.discount_percent > 0 ? (
              <>
                <p className="text-lg text-[#4A0404]" data-testid="product-detail-price">₹{(product.price * (1 - product.discount_percent / 100)).toLocaleString("en-IN")}</p>
                <p className="text-sm text-[#5A5A5A] line-through" data-testid="product-detail-original-price">₹{product.price.toLocaleString("en-IN")}</p>
                <span className="border border-[#C5A059] px-2 py-1 text-xs uppercase tracking-[0.15em] text-[#4A0404]" data-testid="product-detail-discount-badge">{product.discount_percent}% Off</span>
              </>
            ) : (
              <p className="text-lg text-[#4A0404]" data-testid="product-detail-price">₹{product.price.toLocaleString("en-IN")}</p>
            )}
          </div>
          <p className="text-sm text-[#5A5A5A]" data-testid="product-detail-description">{product.description}</p>

          <div className="space-y-2 border-y border-[#E5E0D8] py-4" data-testid="product-attributes">
            <p className="text-sm" data-testid="product-material">Material: {product.material}</p>
            <p className="text-sm" data-testid="product-dimensions">Dimensions: {product.dimensions}</p>
            <p className="text-sm" data-testid="product-care">Care: {product.care_instructions}</p>
          </div>

          <div className="relative overflow-hidden rounded-none border border-[#C5A059]/50 bg-[#F4F1EA] p-4" data-testid="product-inquiry-panel">
            <img src={TEXTURE_IMAGES[1]} alt="Panel texture" className="texture-overlay" data-testid="product-inquiry-panel-texture" />
            <p className="text-xs uppercase tracking-[0.18em] text-[#4A0404]" data-testid="product-inquiry-heading">Concierge Inquiry</p>
            <p className="mt-2 text-sm text-[#5A5A5A]" data-testid="product-inquiry-description">Choose your drape, customization, and delivery timeline directly with our team.</p>
          </div>

          <div className="border border-[#E5E0D8] bg-[#FDFCF8] p-4" data-testid="product-style-note-panel">
            <p className="text-xs uppercase tracking-[0.2em] text-[#1B5E6D]" data-testid="product-style-note-kicker">Styling Note</p>
            <p className="mt-2 font-royal text-2xl italic text-[#4A0404]" data-testid="product-style-note-text">
              Pair with temple jewels and a handcrafted potli for a complete regal look.
            </p>
          </div>

          <div className="flex items-center gap-3" data-testid="product-quantity-control">
            <Button variant="outline" className="rounded-none border-[#C5A059]" onClick={() => setQuantity(Math.max(1, quantity - 1))} data-testid="product-quantity-decrease">
              <Minus className="h-4 w-4" />
            </Button>
            <span className="min-w-10 text-center text-sm" data-testid="product-quantity-value">{quantity}</span>
            <Button variant="outline" className="rounded-none border-[#C5A059]" onClick={() => setQuantity(quantity + 1)} data-testid="product-quantity-increase">
              <Plus className="h-4 w-4" />
            </Button>
            <Button className="rounded-none bg-[#171010] px-5 py-3 text-xs uppercase tracking-[0.18em] text-[#FDFCF8] hover:bg-black" onClick={() => addToCart(product.id, quantity)} data-testid="product-add-to-cart-button">
              <ShoppingBag className="mr-2 h-4 w-4" /> Add to Cart
            </Button>
          </div>

          <div className="flex flex-wrap gap-3" data-testid="product-inquiry-buttons">
            <a href={WHATSAPP_LINK(product.name)} target="_blank" rel="noreferrer" data-testid="product-whatsapp-inquiry-link">
              <Button className="rounded-none bg-[#4A0404] px-8 py-3 text-xs uppercase tracking-[0.18em] text-[#FDFCF8] hover:bg-[#2A0202]">
                <MessageCircle className="mr-2 h-4 w-4" /> Inquire on WhatsApp
              </Button>
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" data-testid="product-instagram-dm-link">
              <Button variant="outline" className="rounded-none border-[#C5A059] px-8 py-3 text-xs uppercase tracking-[0.18em] text-[#4A0404] hover:bg-[#F4F1EA]">
                <Instagram className="mr-2 h-4 w-4" /> DM on Instagram
              </Button>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
