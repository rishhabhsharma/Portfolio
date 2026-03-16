import { Link, NavLink } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Button } from "@/components/ui/button";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export const Navbar = () => {
  const { cart } = useStore();

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/80 backdrop-blur-md" data-testid="main-navbar">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 md:px-8">
        <Link to="/" className="font-display text-xl tracking-[0.2em] text-stone-900" data-testid="brand-home-link">
          LUMINA SILVER
        </Link>

        <nav className="hidden items-center gap-6 md:flex" data-testid="desktop-navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.2em] transition-colors ${isActive ? "text-stone-900" : "text-stone-500 hover:text-stone-900"}`
              }
              data-testid={`nav-link-${item.label.toLowerCase()}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/cart" data-testid="cart-link-button">
          <Button variant="outline" className="rounded-none border-stone-300 bg-white px-4 py-2 text-xs uppercase tracking-[0.18em]">
            <ShoppingBag className="mr-2 h-4 w-4" />
            Cart
            <span className="ml-2 inline-flex min-w-6 justify-center rounded-none border border-stone-300 px-1 py-0.5" data-testid="cart-item-count">
              {cart.total_items || 0}
            </span>
          </Button>
        </Link>
      </div>

      <div className="border-t border-stone-100 px-4 py-2 md:hidden" data-testid="mobile-navigation">
        <div className="flex flex-wrap gap-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="text-xs uppercase tracking-[0.18em] text-stone-600"
              data-testid={`mobile-nav-link-${item.label.toLowerCase()}`}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </header>
  );
};
