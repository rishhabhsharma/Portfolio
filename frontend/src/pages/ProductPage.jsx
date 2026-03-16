import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchProductById } from "@/lib/api";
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
        <Link to="/shop" className="mt-4 inline-block text-xs uppercase tracking-[0.18em] text-stone-500 hover:text-stone-900" data-testid="product-error-back-link">
          Back to Shop
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="product-page">
      <Link to="/shop" className="text-xs uppercase tracking-[0.18em] text-stone-500 hover:text-stone-900" data-testid="back-to-shop-link">
        ← Back to Shop
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2" data-testid="product-content-layout">
        <div className="border border-stone-200 bg-white" data-testid="product-image-container">
          <img src={product.image_url} alt={product.name} className="aspect-[3/4] w-full object-cover object-center" data-testid="product-main-image" />
        </div>

        <div className="space-y-6" data-testid="product-info-panel">
          <p className="text-xs uppercase tracking-[0.18em] text-stone-500" data-testid="product-meta-category-occasion">
            {product.category} · {product.occasion}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-stone-900" data-testid="product-detail-name">{product.name}</h1>
          <p className="text-lg text-stone-900" data-testid="product-detail-price">₹{product.price.toLocaleString("en-IN")}</p>
          <p className="text-sm text-stone-600" data-testid="product-detail-description">{product.description}</p>

          <div className="space-y-2 border-y border-stone-200 py-4" data-testid="product-attributes">
            <p className="text-sm" data-testid="product-material">Material: {product.material}</p>
            <p className="text-sm" data-testid="product-dimensions">Dimensions: {product.dimensions}</p>
            <p className="text-sm" data-testid="product-care">Care: {product.care_instructions}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3" data-testid="quantity-selector">
            <Button variant="outline" className="rounded-none" onClick={() => setQuantity(Math.max(1, quantity - 1))} data-testid="decrease-quantity-button">
              <Minus className="h-4 w-4" />
            </Button>
            <span className="min-w-12 text-center" data-testid="selected-quantity-value">{quantity}</span>
            <Button variant="outline" className="rounded-none" onClick={() => setQuantity(quantity + 1)} data-testid="increase-quantity-button">
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <Button
            className="rounded-none bg-stone-900 px-8 py-3 text-xs uppercase tracking-[0.18em] text-white hover:bg-stone-800"
            onClick={() => addToCart(product.id, quantity)}
            data-testid="product-add-to-cart-button"
          >
            Add to Cart
          </Button>
        </div>
      </div>
    </main>
  );
}
