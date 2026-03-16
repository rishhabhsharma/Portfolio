import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WHATSAPP_LINK } from "@/data/brand";

export const ProductCard = ({ product }) => {
  return (
    <article className="group bg-transparent" data-testid={`product-card-${product.id}`}>
      <Link to={`/product/${product.id}`} data-testid={`product-image-link-${product.id}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-[#F4F1EA]">
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            data-testid={`product-image-${product.id}`}
          />
        </div>
      </Link>

      <div className="space-y-3 pt-4">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-[#5A5A5A]" data-testid={`product-category-${product.id}`}>
            {product.category} · {product.occasion}
          </p>
          <h3 className="mt-1 font-display text-2xl text-[#1A1A1A]" data-testid={`product-name-${product.id}`}>
            {product.name}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-base text-[#4A0404]" data-testid={`product-price-${product.id}`}>
            ₹{product.price.toLocaleString("en-IN")}
          </p>
          <div className="flex items-center gap-2">
            <Link to={`/product/${product.id}`} data-testid={`view-details-button-${product.id}`}>
              <Button variant="outline" className="rounded-none border-[#C5A059] px-3 text-xs uppercase tracking-[0.14em] text-[#4A0404] hover:bg-[#F4F1EA]">View</Button>
            </Link>
            <a href={WHATSAPP_LINK(product.name)} target="_blank" rel="noreferrer" data-testid={`quick-inquire-button-${product.id}`}>
              <Button className="rounded-none bg-[#4A0404] px-3 text-xs uppercase tracking-[0.14em] text-[#FDFCF8] hover:bg-[#2A0202]">Inquire</Button>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};
