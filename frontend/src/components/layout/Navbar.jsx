import { Link, NavLink } from "react-router-dom";
import { Instagram, MessageCircle, Shield, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRAND_HERITAGE_LINE, BRAND_NAME, INSTAGRAM_URL, WHATSAPP_LINK } from "@/data/brand";
import { useStore } from "@/context/StoreContext";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/collections", label: "Collections" },
  { to: "/cart", label: "Cart" },
  { to: "/contact", label: "Contact" },
];

export const Navbar = () => {
  const { cart } = useStore();

  return (
    <header className="sticky top-0 z-50 border-b border-[#5d3a2c] bg-[#120b0b]/90 backdrop-blur-xl" data-testid="main-navbar">
      <div className="border-b border-[#C5A059]/30 bg-[#4A0404] px-4 py-1" data-testid="heritage-top-strip">
        <p className="mx-auto max-w-7xl text-center text-[10px] uppercase tracking-[0.25em] text-[#FDFCF8] md:text-xs" data-testid="heritage-top-strip-text">
          {BRAND_HERITAGE_LINE}
        </p>
      </div>
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 md:px-8">
        <Link to="/" className="font-display text-xl tracking-[0.2em] text-[#F4E7CF]" data-testid="brand-home-link">
          {BRAND_NAME.toUpperCase()}
        </Link>

        <nav className="hidden items-center gap-6 md:flex" data-testid="desktop-navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.2em] transition-colors ${isActive ? "text-[#F4E7CF]" : "text-[#d8c8ae] hover:text-[#F4E7CF]"}`
              }
              data-testid={`nav-link-${item.label.toLowerCase()}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex" data-testid="desktop-cta-links">
          <Link to="/admin/login" data-testid="navbar-admin-link">
            <Button variant="outline" className="rounded-none border-[#C5A059] bg-transparent px-3 text-xs uppercase tracking-[0.16em] text-[#F4E7CF] hover:bg-[#2a1714]">
              <Shield className="mr-2 h-4 w-4" /> Admin
            </Button>
          </Link>
          <Link to="/cart" data-testid="navbar-cart-link">
            <Button variant="outline" className="rounded-none border-[#C5A059] bg-transparent px-3 text-xs uppercase tracking-[0.16em] text-[#F4E7CF] hover:bg-[#2a1714]">
              <ShoppingBag className="mr-2 h-4 w-4" /> Cart
              <span className="ml-2 border border-[#C5A059] px-1" data-testid="navbar-cart-count">{cart.total_items || 0}</span>
            </Button>
          </Link>
          <a href={WHATSAPP_LINK()} target="_blank" rel="noreferrer" data-testid="navbar-whatsapp-link">
            <Button className="rounded-none bg-[#4A0404] px-4 text-xs uppercase tracking-[0.18em] text-[#FDFCF8] hover:bg-[#2A0202]">
              <MessageCircle className="mr-2 h-4 w-4" /> Inquire
            </Button>
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" data-testid="navbar-instagram-link">
            <Button variant="outline" className="rounded-none border-[#C5A059] px-4 text-xs uppercase tracking-[0.18em] text-[#4A0404] hover:bg-[#F4F1EA]">
              <Instagram className="mr-2 h-4 w-4" /> DM
            </Button>
          </a>
        </div>
      </div>

      <div className="border-t border-[#5d3a2c] px-4 py-2 md:hidden" data-testid="mobile-navigation">
        <div className="flex flex-wrap gap-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="text-xs uppercase tracking-[0.18em] text-[#d8c8ae]"
              data-testid={`mobile-nav-link-${item.label.toLowerCase()}`}
            >
              {item.label}
            </NavLink>
          ))}
          <a href={WHATSAPP_LINK()} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-[0.18em] text-[#4A0404]" data-testid="mobile-whatsapp-link">WhatsApp</a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-[0.18em] text-[#4A0404]" data-testid="mobile-instagram-link">Instagram</a>
          <Link to="/admin/login" className="text-xs uppercase tracking-[0.18em] text-[#4A0404]" data-testid="mobile-admin-link">Admin</Link>
        </div>
      </div>
    </header>
  );
};
