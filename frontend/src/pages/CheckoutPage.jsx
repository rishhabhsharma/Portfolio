import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { checkoutApi, getSessionId, trackEventApi } from "@/lib/api";
import { useStore } from "@/context/StoreContext";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, cartId } = useStore();
  const [placingOrder, setPlacingOrder] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    address_line: "",
    city: "",
    state: "",
    postal_code: "",
    payment_method: "cod",
    notes: "",
  });

  const isCartEmpty = useMemo(() => cart.items.length === 0, [cart.items.length]);

  const handleInput = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckout = async (event) => {
    event.preventDefault();
    if (isCartEmpty) {
      toast.error("Your cart is empty.");
      return;
    }

    setPlacingOrder(true);
    try {
      await trackEventApi({
        session_id: getSessionId(),
        path: window.location.pathname,
        event_type: "checkout_start",
        value: cart.subtotal || 0,
      });

      const payload = {
        cart_id: cartId,
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        address_line: form.address_line,
        city: form.city,
        state: form.state,
        postal_code: form.postal_code,
        payment_method: form.payment_method,
        notes: form.notes,
      };

      const order = await checkoutApi(payload);
      await trackEventApi({
        session_id: getSessionId(),
        path: "/order-success",
        event_type: "order_placed",
        value: order.subtotal,
      });
      navigate("/order-success", { state: { order } });
    } catch {
      toast.error("Could not place order. Please check details and try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24" data-testid="checkout-page">
      <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F4E7CF]" data-testid="checkout-page-title">Checkout</h1>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]" data-testid="checkout-layout-grid">
        <form className="space-y-5 border border-[#5d3a2c] bg-[#170f0f] p-6" onSubmit={handleCheckout} data-testid="checkout-form">
          <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" name="full_name" placeholder="Full Name" value={form.full_name} onChange={handleInput} required data-testid="checkout-input-full-name" />
          <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" type="email" name="email" placeholder="Email" value={form.email} onChange={handleInput} required data-testid="checkout-input-email" />
          <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" name="phone" placeholder="Phone" value={form.phone} onChange={handleInput} required data-testid="checkout-input-phone" />
          <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" name="address_line" placeholder="Address" value={form.address_line} onChange={handleInput} required data-testid="checkout-input-address" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3" data-testid="checkout-location-grid">
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" name="city" placeholder="City" value={form.city} onChange={handleInput} required data-testid="checkout-input-city" />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" name="state" placeholder="State" value={form.state} onChange={handleInput} required data-testid="checkout-input-state" />
            <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" name="postal_code" placeholder="Postal Code" value={form.postal_code} onChange={handleInput} required data-testid="checkout-input-postal-code" />
          </div>

          <div className="space-y-3" data-testid="checkout-payment-method-section">
            <p className="text-xs uppercase tracking-[0.18em] text-[#C5A059]" data-testid="checkout-payment-method-label">Payment Method</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant={form.payment_method === "cod" ? "default" : "outline"} className="rounded-none text-xs uppercase tracking-[0.15em]" onClick={() => setForm((prev) => ({ ...prev, payment_method: "cod" }))} data-testid="checkout-payment-cod-button">Pay on Confirmation</Button>
              <Button type="button" variant={form.payment_method === "razorpay_pending" ? "default" : "outline"} className="rounded-none text-xs uppercase tracking-[0.15em]" onClick={() => setForm((prev) => ({ ...prev, payment_method: "razorpay_pending" }))} data-testid="checkout-payment-razorpay-button">Razorpay (Soon)</Button>
            </div>
            <p className="text-xs text-[#d8c8ae]" data-testid="checkout-payment-disabled-note">Razorpay integration is disabled right now as requested; orders can still be placed.</p>
          </div>

          <Input className="rounded-none border-[#5d3a2c] bg-[#0f0909] text-[#F4E7CF]" name="notes" placeholder="Notes for stylist (optional)" value={form.notes} onChange={handleInput} data-testid="checkout-input-notes" />

          <Button type="submit" className="w-full rounded-none bg-[#4A0404] px-8 py-3 text-xs uppercase tracking-[0.18em] text-[#FDFCF8] hover:bg-[#2A0202]" disabled={placingOrder || isCartEmpty} data-testid="checkout-place-order-button">
            {placingOrder ? "Placing Order..." : "Place Order"}
          </Button>
        </form>

        <aside className="h-fit border border-[#5d3a2c] bg-[#170f0f] p-5" data-testid="checkout-summary-section">
          <h2 className="font-display text-2xl text-[#F4E7CF]" data-testid="checkout-summary-title">Your Order</h2>
          <p className="mt-2 text-sm text-[#d8c8ae]" data-testid="checkout-summary-item-count">{cart.total_items || 0} item(s)</p>
          <div className="mt-4 flex justify-between text-sm text-[#d8c8ae]" data-testid="checkout-summary-subtotal-row">
            <span>Subtotal</span>
            <span data-testid="checkout-summary-subtotal-value">₹{(cart.subtotal || 0).toLocaleString("en-IN")}</span>
          </div>
        </aside>
      </div>
    </main>
  );
}
