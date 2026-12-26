import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Phone,
  CheckCircle2,
  ShoppingBag,
  ArrowRight,
  Edit3,
} from "lucide-react";
import api from "../api/axiosInstance";
import { useCart } from "../context/cartContext";
import { useAuth } from "../context/authContext";
import SafeImage from "../components/SafeImage";

export default function CheckoutPage() {
  const { cartItems, totalAmount, clearCart } = useCart();
  const { user, token, updateUser } = useAuth();
  const navigate = useNavigate();

  const savedPhone = (user?.phone || "").trim();
  const savedAddress = (user?.shippingAddress || "").trim();
  const hasSavedDetails = Boolean(savedPhone && savedAddress);

  const [isEditing, setIsEditing] = useState(false);
  const [phone, setPhone] = useState(savedPhone);
  const [shippingAddress, setShippingAddress] = useState(savedAddress);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl bg-white p-10 shadow-sm">
          <ShoppingBag className="mx-auto h-12 w-12 text-[#D85B6B]" />
          <h1 className="mt-4 font-heading text-3xl font-bold text-[#3E1412]">
            Nothing to Checkout
          </h1>
          <p className="mt-2 text-sm text-[#6E4B48]">
            Your cart is currently empty. Add treats from our bakery menu first.
          </p>
          <Link
            to="/#shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#3E1412] px-6 py-3 text-sm font-semibold text-white hover:bg-[#531D1A]"
          >
            Browse Bakery Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const submitOrder = async (finalPhone, finalAddress) => {
    const cleanPhone = finalPhone.trim();
    const cleanAddress = finalAddress.trim();

    if (!cleanPhone || !cleanAddress) {
      setError("Please enter both your phone number and delivery address.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const payload = {
        items: cartItems.map((item) => ({
          product: item.product || item._id,
          name: item.name,
          price: Number(item.price),
          quantity: Number(item.quantity),
        })),
        totalAmount: Number(totalAmount),
        phone: cleanPhone,
        shippingAddress: cleanAddress,
      };

      const authToken = token || localStorage.getItem("sweetbite_token");
      const res = await api.post("/api/orders", payload, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });

      updateUser({
        phone: cleanPhone,
        shippingAddress: cleanAddress,
      });
      clearCart();
      navigate("/my-orders", {
        replace: true,
        state: { orderPlaced: true, orderId: res.data?._id },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to place order"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitOrder(phone, shippingAddress);
  };

  const handleStartEditing = () => {
    setPhone(savedPhone);
    setShippingAddress(savedAddress);
    setError("");
    setIsEditing(true);
  };

  const showSavedSummary = hasSavedDetails && !isEditing;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-heading text-4xl font-bold text-[#3E1412]">
        Checkout
      </h1>
      <p className="mt-1 text-sm text-[#6E4B48]">
        Ordering as <span className="font-semibold text-[#3E1412]">{user?.name}</span>
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Delivery Details Section */}
        <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-2xl font-bold text-[#3E1412]">
              Delivery Details
            </h2>
            {hasSavedDetails && isEditing && (
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setIsEditing(false);
                }}
                className="cursor-pointer text-xs font-semibold text-[#D85B6B] hover:underline"
              >
                Use Saved Details
              </button>
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {showSavedSummary ? (
            <div className="mt-5 space-y-5">
              <div className="space-y-3 rounded-2xl border border-[#3E1412]/10 bg-[#FDF3F0]/60 p-5">
                <p className="text-xs font-semibold tracking-wider text-[#D85B6B] uppercase">
                  Saved Delivery Info
                </p>

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#D85B6B] shadow-xs">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-[#6E4B48]">Phone Number</p>
                    <p className="text-sm font-semibold text-[#3E1412]">{savedPhone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#D85B6B] shadow-xs">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-[#6E4B48]">
                      Delivery Address
                    </p>
                    <p className="text-sm font-semibold text-[#3E1412]">
                      {savedAddress}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => submitOrder(savedPhone, savedAddress)}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3E1412] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A] disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {submitting ? "Placing Order..." : "Place Order"}
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleStartEditing}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#3E1412]/20 bg-white px-5 py-3.5 text-sm font-semibold text-[#3E1412] transition hover:border-[#D85B6B] hover:text-[#D85B6B] disabled:opacity-60"
                >
                  <Edit3 className="h-4 w-4" />
                  Change Number or Address
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
                  Phone Number <span className="text-[#D85B6B]">*</span>
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#3E1412]/50" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-3 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
                  Delivery Address <span className="text-[#D85B6B]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#3E1412]/50" />
                  <textarea
                    required
                    rows={3}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House #, Street, Sector / Block, City"
                    className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-3 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3E1412] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A] disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? "Placing Order..." : "Place Order"}
              </button>
            </form>
          )}
        </div>

        {/* Order Summary */}
        <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="font-heading text-2xl font-bold text-[#3E1412]">
            Order Items
          </h2>

          <ul className="mt-4 divide-y divide-[#3E1412]/10">
            {cartItems.map((item) => (
              <li key={item._id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#3E1412]">{item.name}</p>
                    <p className="text-xs text-[#6E4B48]">
                      Qty: {item.quantity} &times; Rs. {Number(item.price).toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#3E1412]">
                  Rs. {(item.price * item.quantity).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-[#3E1412]/15 pt-4">
            <span className="font-semibold text-[#3E1412]">Total Amount</span>
            <span className="font-heading text-2xl font-bold text-[#D85B6B]">
              Rs. {totalAmount.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
