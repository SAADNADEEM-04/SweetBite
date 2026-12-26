import { Link, useNavigate } from "react-router-dom";
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "../context/cartContext";
import { useAuth } from "../context/authContext";
import SafeImage from "../components/SafeImage";

export default function CartPage() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalAmount,
    totalItems,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: "/checkout",
          message: "Please log in to complete your order.",
        },
      });
      return;
    }
    navigate("/checkout");
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl font-bold text-[#3E1412]">
            Your Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-[#6E4B48]">
            {totalItems} {totalItems === 1 ? "item" : "items"} in your basket
          </p>
        </div>

        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="cursor-pointer rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#D85B6B] shadow-sm ring-1 ring-[#3E1412]/10 hover:bg-red-50"
          >
            Clear Cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <ShoppingBag className="mx-auto h-12 w-12 text-[#D85B6B]" />
          <h2 className="mt-4 font-heading text-2xl font-bold text-[#3E1412]">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-[#6E4B48]">
            Browse our bakery menu to add freshly baked cakes and treats.
          </p>
          <Link
            to="/#shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#3E1412] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#531D1A]"
          >
            Explore Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cartItems.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-20 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#3E1412]">
                      {item.name}
                    </h3>
                    <p className="text-sm font-semibold text-[#D85B6B]">
                      Rs. {Number(item.price).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-[#3E1412]/15 bg-[#FDF3F0]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="cursor-pointer rounded-l-full p-2 text-[#3E1412] hover:bg-white"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-4 text-sm font-bold text-[#3E1412]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="cursor-pointer rounded-r-full p-2 text-[#3E1412] hover:bg-white"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="w-24 text-right text-sm font-bold text-[#3E1412]">
                    Rs. {(item.price * item.quantity).toLocaleString()}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item._id)}
                    className="cursor-pointer rounded-lg p-2 text-[#3E1412]/50 hover:bg-[#FDF3F0] hover:text-[#D85B6B]"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="font-heading text-2xl font-bold text-[#3E1412]">
                Order Summary
              </h2>
              <div className="mt-4 space-y-2 border-b border-[#3E1412]/10 pb-4 text-sm">
                <div className="flex justify-between text-[#6E4B48]">
                  <span>Items ({totalItems})</span>
                  <span>Rs. {totalAmount.toLocaleString()}</span>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="font-semibold text-[#3E1412]">Total</span>
                <span className="font-heading text-2xl font-bold text-[#D85B6B]">
                  Rs. {totalAmount.toLocaleString()}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3E1412] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
