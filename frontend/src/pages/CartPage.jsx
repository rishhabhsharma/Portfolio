import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/StoreContext";

export default function CartPage() {
  const { cart, updateQuantity, removeItem, loadingCart } = useStore();

  if (loadingCart) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="cart-loading-page">
        <p data-testid="cart-loading-text">Loading your cart...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="cart-page">
      <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]" data-testid="cart-page-title">Your Cart</h1>

      {cart.items.length === 0 ? (
        <section className="mt-8 border border-[#5d3a2c] bg-[#170f0f] p-6" data-testid="cart-empty-state">
          <p className="text-sm text-[#d8c8ae]" data-testid="cart-empty-message">Your cart is currently empty.</p>
          <Link to="/collections" data-testid="cart-empty-shop-link">
            <Button className="mt-4 rounded-none bg-[#4A0404] px-6 text-xs uppercase tracking-[0.18em] text-[#FDFCF8] hover:bg-[#2A0202]">Continue Shopping</Button>
          </Link>
        </section>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]" data-testid="cart-content-grid">
          <section className="space-y-4" data-testid="cart-items-section">
            {cart.items.map((item) => (
              <article key={item.product.id} className="grid grid-cols-[90px_1fr] gap-4 border border-[#5d3a2c] bg-[#170f0f] p-4 sm:grid-cols-[120px_1fr]" data-testid={`cart-item-${item.product.id}`}>
                <img src={item.product.image_url} alt={item.product.name} className="aspect-[3/4] w-full object-cover" data-testid={`cart-item-image-${item.product.id}`} />
                <div className="space-y-3">
                  <h2 className="font-display text-2xl text-[#F4E7CF]" data-testid={`cart-item-name-${item.product.id}`}>{item.product.name}</h2>
                  <p className="text-sm text-[#d8c8ae]" data-testid={`cart-item-meta-${item.product.id}`}>{item.product.category} · {item.product.occasion}</p>
                  <p className="text-sm text-[#F4E7CF]" data-testid={`cart-item-line-total-${item.product.id}`}>₹{item.line_total.toLocaleString("en-IN")}</p>

                  <div className="flex flex-wrap items-center gap-3" data-testid={`cart-item-controls-${item.product.id}`}>
                    <Button
                      variant="outline"
                      className="rounded-none"
                      onClick={() => updateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                      data-testid={`cart-item-decrease-${item.product.id}`}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="min-w-8 text-center" data-testid={`cart-item-quantity-${item.product.id}`}>{item.quantity}</span>
                    <Button
                      variant="outline"
                      className="rounded-none"
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      data-testid={`cart-item-increase-${item.product.id}`}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-none border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => removeItem(item.product.id)}
                      data-testid={`cart-item-remove-${item.product.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <aside className="h-fit border border-[#5d3a2c] bg-[#170f0f] p-5" data-testid="cart-summary-section">
            <h2 className="font-display text-2xl text-[#F4E7CF]" data-testid="cart-summary-title">Order Summary</h2>
            <div className="mt-4 flex justify-between text-sm text-[#d8c8ae]" data-testid="cart-summary-subtotal-row">
              <span>Subtotal</span>
              <span data-testid="cart-summary-subtotal-value">₹{cart.subtotal.toLocaleString("en-IN")}</span>
            </div>
            <Link to="/checkout" data-testid="proceed-to-checkout-link">
              <Button className="mt-6 w-full rounded-none bg-[#4A0404] px-6 py-3 text-xs uppercase tracking-[0.18em] text-[#FDFCF8] hover:bg-[#2A0202]" data-testid="proceed-to-checkout-button">
                Proceed to Checkout
              </Button>
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
