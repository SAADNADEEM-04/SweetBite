import { Link, useLocation, useNavigate } from "react-router-dom";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "../context/cartContext";
import { useAuth } from "../context/authContext";
import SafeImage from "./SafeImage";

export default function CartDrawer() {
  const {
    cartItems,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    totalAmount,
    totalItems,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleBrowseMenu = () => {
    closeCart();
    if (location.pathname === "/" || location.pathname === "/shop") {
      const target = document.getElementById("shop");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    navigate("/#shop");
  };

  const handleCheckout = () => {
    closeCart();
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: "/checkout",
          message: "Please log in or create an account to place your order.",
        },
      });
      return;
    }
    navigate("/checkout");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#3E1412]/40 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FDF3F0] shadow-2xl"
        aria-label="Shopping Cart"
      >
        <div className="flex items-center justify-between border-b border-[#3E1412]/10 bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#D85B6B]" />
            <h2 className="font-heading text-xl font-bold text-[#3E1412]">
              Your Cart ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="cursor-pointer rounded-full p-2 text-[#3E1412]/70 transition hover:bg-[#FDF3F0] hover:text-[#3E1412]"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full bg-white p-5 shadow-sm">
                <ShoppingBag className="h-10 w-10 text-[#D85B6B]" />
              </div>
              <h3 className="font-heading text-xl font-bold text-[#3E1412]">
                Your cart is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-[#6E4B48]">
                Explore our freshly baked cakes, pastries, and coffee to add sweet treats!
              </p>
              <button
                type="button"
                onClick={handleBrowseMenu}
                className="mt-5 cursor-pointer rounded-full bg-[#3E1412] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#531D1A]"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {cartItems.map((item) => (
                <li
                  key={item._id}
                  className="flex gap-4 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-[#3E1412]/5"
                >
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-[#3E1412]">{item.name}</h4>
                        <p className="text-sm font-semibold text-[#D85B6B]">
                          Rs. {Number(item.price).toLocaleString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item._id)}
                        className="cursor-pointer rounded-lg p-1 text-[#3E1412]/50 transition hover:bg-[#FDF3F0] hover:text-[#D85B6B]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#3E1412]/15 bg-[#FDF3F0]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          className="cursor-pointer rounded-l-full p-1.5 text-[#3E1412] hover:bg-white"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold text-[#3E1412]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          className="cursor-pointer rounded-r-full p-1.5 text-[#3E1412] hover:bg-white"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-xs font-semibold text-[#3E1412]">
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {cartItems.length > 0 && (
          <div className="border-t border-[#3E1412]/10 bg-white px-6 py-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-[#6E4B48]">Total Amount</span>
              <span className="font-heading text-2xl font-bold text-[#3E1412]">
                Rs. {totalAmount.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3E1412] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              to="/cart"
              onClick={closeCart}
              className="mt-3 block text-center text-xs font-medium text-[#D85B6B] hover:underline"
            >
              View Full Cart Page
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
