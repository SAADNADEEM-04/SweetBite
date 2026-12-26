import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  User,
  LogOut,
  Menu,
  X,
  ClipboardList,
} from "lucide-react";
import { useAuth } from "../context/authContext";
import { useCart } from "../context/cartContext";
import BrandLogo from "./BrandLogo";

const NAV_LINKS = [
  { label: "Home", sectionId: "home" },
  { label: "About Us", sectionId: "about" },
  { label: "Shop", sectionId: "shop" },
  { label: "Reviews", sectionId: "reviews" },
  { label: "Contact", sectionId: "contact" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems, openCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionClick = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname === "/") {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    navigate(`/#${sectionId}`);
  };

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D85B6B]/20 bg-[#F8DFDB]/95 shadow-[0_2px_16px_-4px_rgba(62,20,18,0.1)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Cupcake Icon + Brand Name */}
        <Link
          to="/"
          onClick={() => handleSectionClick("home")}
          className="focus:outline-none"
        >
          <BrandLogo />
        </Link>

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden items-center gap-4 md:flex lg:gap-7" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <button
              key={item.sectionId}
              type="button"
              onClick={() => handleSectionClick(item.sectionId)}
              className="cursor-pointer whitespace-nowrap text-sm font-medium text-[#3E1412]/85 transition-colors hover:text-[#D85B6B]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Controls (Desktop) */}
        <div className="hidden items-center gap-2.5 md:flex lg:gap-3">
          {/* Cart Icon + Badge */}
          <button
            type="button"
            onClick={openCart}
            className="relative cursor-pointer rounded-full bg-white p-2.5 text-[#3E1412] shadow-sm ring-1 ring-[#3E1412]/10 transition hover:bg-[#3E1412]/5"
            aria-label="Open shopping cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D85B6B] px-1 text-[11px] font-bold text-white shadow">
                {totalItems}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#3E1412] shadow-sm ring-1 ring-[#3E1412]/10">
                <User className="h-3.5 w-3.5 text-[#D85B6B]" />
                {user?.name}
              </span>

              <Link
                to="/my-orders"
                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#3E1412] shadow-sm ring-1 ring-[#3E1412]/10 transition hover:text-[#D85B6B]"
              >
                <ClipboardList className="h-3.5 w-3.5" />
                My Orders
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-full bg-white p-2 text-[#3E1412]/80 shadow-sm ring-1 ring-[#3E1412]/10 transition hover:text-[#D85B6B]"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-medium text-[#3E1412] shadow-sm ring-1 ring-[#3E1412]/15 transition hover:border-[#D85B6B] hover:text-[#D85B6B]"
            >
              Login / Signup
            </Link>
          )}

          <button
            type="button"
            onClick={() => handleSectionClick("shop")}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#3E1412] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A] lg:px-5"
          >
            <ShoppingCart className="h-4 w-4" />
            Order Now
          </button>
        </div>

        {/* Mobile Right Icons */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={openCart}
            className="relative cursor-pointer rounded-full bg-white p-2 text-[#3E1412] shadow-sm ring-1 ring-[#3E1412]/10"
            aria-label="Open shopping cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D85B6B] px-1 text-[11px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="cursor-pointer rounded-lg bg-white p-2 text-[#3E1412] shadow-sm ring-1 ring-[#3E1412]/10"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="border-t border-[#D85B6B]/20 bg-[#F8DFDB] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => handleSectionClick(item.sectionId)}
                className="cursor-pointer rounded-xl px-3 py-2 text-left text-sm font-medium text-[#3E1412] hover:bg-white"
              >
                {item.label}
              </button>
            ))}

            <hr className="border-[#3E1412]/10" />

            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1 text-sm font-semibold text-[#3E1412]">
                  <User className="h-4 w-4 text-[#D85B6B]" />
                  <span>{user?.name}</span>
                </div>
                <Link
                  to="/my-orders"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-white px-3 py-2 text-sm font-medium text-[#3E1412]"
                >
                  My Orders
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded-xl bg-white px-3 py-2 text-left text-sm font-medium text-[#D85B6B]"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-white px-3 py-2 text-center text-sm font-semibold text-[#3E1412]"
              >
                Login / Signup
              </Link>
            )}

            <button
              type="button"
              onClick={() => handleSectionClick("shop")}
              className="mt-1 cursor-pointer rounded-full bg-[#3E1412] px-5 py-2.5 text-center text-sm font-semibold text-white"
            >
              Order Now
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
