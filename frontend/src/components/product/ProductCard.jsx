import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const ProductCard = ({ product, onAddToCart }) => {
  return (
    <article className="group border border-stone-200 bg-white" data-testid={`product-card-${product.id}`}>
      <Link to={`/product/${product.id}`} data-testid={`product-image-link-${product.id}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            data-testid={`product-image-${product.id}`}
          />
        </div>
      </Link>

      <div className="space-y-3 p-4">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-stone-500" data-testid={`product-category-${product.id}`}>
            {product.category} · {product.occasion}
          </p>
          <h3 className="mt-1 font-display text-xl text-stone-900" data-testid={`product-name-${product.id}`}>
            {product.name}
          </h3>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-base text-stone-900" data-testid={`product-price-${product.id}`}>
            ₹{product.price.toLocaleString("en-IN")}
          </p>
          <Button
            className="rounded-none bg-stone-900 px-4 text-xs uppercase tracking-[0.15em] text-white hover:bg-stone-800"
            onClick={() => onAddToCart(product.id, 1)}
            data-testid={`add-to-cart-button-${product.id}`}
          >
            Add
          </Button>
        </div>
      </div>
    </article>
  );
};
