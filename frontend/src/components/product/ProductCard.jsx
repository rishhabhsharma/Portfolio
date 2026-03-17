import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WHATSAPP_LINK } from "@/data/brand";
import { useStore } from "@/context/StoreContext";

const aspectByIndex = ["aspect-[3/4]", "aspect-[4/5]", "aspect-square", "aspect-[3/4]"];

export const ProductCard = ({ product, index = 0 }) => {
  const { addToCart } = useStore();

  return (
    <article className="group bg-transparent" data-testid={`product-card-${product.id}`}>
      <Link to={`/product/${product.id}`} data-testid={`product-image-link-${product.id}`}>
        <div className={`relative overflow-hidden bg-[#170f0f] ${aspectByIndex[index % aspectByIndex.length]}`}>
          <div className="absolute inset-x-0 top-0 z-10 flex justify-between p-3">
            <span className="bg-[#170f0f]/80 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-[#C5A059]" data-testid={`product-tag-${product.id}`}>
              Curated
            </span>
          </div>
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
          <p className="text-xs uppercase tracking-[0.15em] text-[#d8c8ae]" data-testid={`product-category-${product.id}`}>
            {product.category} · {product.occasion}
          </p>
          <h3 className="mt-1 font-display text-2xl text-[#F4E7CF]" data-testid={`product-name-${product.id}`}>
            {product.name}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="font-royal text-2xl text-[#4A0404]" data-testid={`product-price-${product.id}`}>
            ₹{product.price.toLocaleString("en-IN")}
          </p>
          <div className="flex items-center gap-2">
            <Link to={`/product/${product.id}`} data-testid={`view-details-button-${product.id}`}>
              <Button variant="outline" className="rounded-none border-[#C5A059] px-3 text-xs uppercase tracking-[0.14em] text-[#4A0404] hover:bg-[#F4F1EA]">View</Button>
            </Link>
            <Button className="rounded-none bg-[#171010] px-3 text-xs uppercase tracking-[0.14em] text-[#FDFCF8] hover:bg-[#261514]" onClick={() => addToCart(product.id, 1)} data-testid={`add-to-cart-button-${product.id}`}>Add</Button>
            <a href={WHATSAPP_LINK(product.name)} target="_blank" rel="noreferrer" data-testid={`quick-inquire-button-${product.id}`}>
              <Button className="rounded-none bg-[#4A0404] px-3 text-xs uppercase tracking-[0.14em] text-[#FDFCF8] hover:bg-[#2A0202]">Inquire</Button>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};
