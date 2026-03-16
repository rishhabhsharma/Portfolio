import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function OrderSuccessPage() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="order-success-empty-page">
        <p className="text-sm text-stone-600" data-testid="order-success-empty-message">No recent order details found.</p>
        <Link to="/shop" data-testid="order-success-return-shop-link">
          <Button className="mt-4 rounded-none bg-stone-900 text-xs uppercase tracking-[0.18em] text-white hover:bg-stone-800" data-testid="order-success-return-shop-button">
            Continue Shopping
          </Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-16 md:px-8 md:py-24" data-testid="order-success-page">
      <section className="border border-stone-200 bg-white p-6 md:p-8" data-testid="order-success-card">
        <p className="text-xs uppercase tracking-[0.2em] text-emerald-600" data-testid="order-success-label">Order Confirmed</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl lg:text-6xl text-stone-900" data-testid="order-success-title">Thank you, {order.customer_name}</h1>
        <p className="mt-3 text-sm text-stone-600" data-testid="order-success-order-id">Order ID: {order.order_id}</p>

        <div className="mt-6 space-y-3 border-t border-stone-200 pt-4" data-testid="order-success-items-list">
          {order.items.map((item, index) => (
            <div className="flex justify-between text-sm" key={`${item.product_name}-${index}`} data-testid={`order-success-item-${index}`}>
              <span>{item.product_name} × {item.quantity}</span>
              <span>₹{item.line_total.toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-between border-t border-stone-200 pt-4 text-sm" data-testid="order-success-subtotal-row">
          <span>Subtotal</span>
          <span data-testid="order-success-subtotal-value">₹{order.subtotal.toLocaleString("en-IN")}</span>
        </div>

        <Link to="/shop" data-testid="order-success-shop-more-link">
          <Button className="mt-6 rounded-none bg-stone-900 px-8 py-3 text-xs uppercase tracking-[0.18em] text-white hover:bg-stone-800" data-testid="order-success-shop-more-button">
            Shop More
          </Button>
        </Link>
      </section>
    </main>
  );
}
