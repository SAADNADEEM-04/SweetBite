import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Package,
  Phone,
  Scale,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import api from "../api/axiosInstance";

const STATUS_BADGE_CLASSES = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-sky-100 text-sky-800",
  Approved: "bg-indigo-100 text-indigo-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Delivered: "bg-teal-100 text-teal-800",
  Cancelled: "bg-rose-100 text-rose-800",
};

const formatDeliveryDate = (value) => {
  if (!value) return "Not specified";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value).trim());
  if (match) {
    const [, year, month, day] = match;
    return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString(
      "en-PK",
      { year: "numeric", month: "short", day: "numeric" }
    );
  }
  return value;
};

const formatCustomerStatusLabel = (status, cancelledBy) => {
  if (status !== "Cancelled") return status || "Pending";
  if (cancelledBy === "Customer") return "Cancelled (by You)";
  if (cancelledBy === "Admin") return "Cancelled (by Admin)";
  return "Cancelled";
};

export default function MyOrdersPage() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(() =>
    location.state?.tab === "custom-cakes" ? "custom-cakes" : "orders"
  );

  const [orders, setOrders] = useState([]);
  const [customCakes, setCustomCakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const orderPlaced = location.state?.orderPlaced;

  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      try {
        const [ordersRes, cakesRes] = await Promise.all([
          api.get("/api/orders/myorders"),
          api.get("/api/requests/my-custom-cakes"),
        ]);

        if (isMounted) {
          setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
          setCustomCakes(Array.isArray(cakesRes.data) ? cakesRes.data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load your orders and custom cake requests."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadHistory();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    setError("");
    setActionMessage("");
    setCancellingId(orderId);

    try {
      const res = await api.put(`/api/orders/${orderId}/cancel`);
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, ...res.data } : order
        )
      );
      setActionMessage("Your order has been cancelled.");
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to cancel order."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleCancelCustomCake = async (requestId) => {
    if (
      !window.confirm("Are you sure you want to cancel this custom cake request?")
    ) {
      return;
    }

    setError("");
    setActionMessage("");
    setCancellingId(requestId);

    try {
      const res = await api.put(`/api/requests/custom-cake/${requestId}/cancel`);
      setCustomCakes((prev) =>
        prev.map((reqItem) =>
          reqItem._id === requestId ? { ...reqItem, ...res.data } : reqItem
        )
      );
      setActionMessage("Your custom cake request has been cancelled.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to cancel custom cake request."
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl font-bold text-[#3E1412]">
            My Orders &amp; Requests
          </h1>
          <p className="mt-1 text-sm text-[#6E4B48]">
            Track your SweetBite bakery orders and custom cake requests
          </p>
        </div>

        <Link
          to="/#shop"
          className="inline-flex items-center gap-2 rounded-full bg-[#3E1412] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#531D1A]"
        >
          Order More Treats
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
            activeTab === "orders"
              ? "bg-[#3E1412] text-white shadow-sm"
              : "bg-white text-[#3E1412] ring-1 ring-[#3E1412]/15 hover:text-[#D85B6B]"
          }`}
        >
          <Package className="h-4 w-4" />
          Bakery Orders ({orders.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("custom-cakes")}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
            activeTab === "custom-cakes"
              ? "bg-[#3E1412] text-white shadow-sm"
              : "bg-white text-[#3E1412] ring-1 ring-[#3E1412]/15 hover:text-[#D85B6B]"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          My Custom Cake Requests ({customCakes.length})
        </button>
      </div>

      {orderPlaced && activeTab === "orders" && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800 shadow-xs">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            Thank you! Your order has been placed successfully and is currently{" "}
            <strong>Pending</strong> confirmation.
          </span>
        </div>
      )}

      {actionMessage && (
        <div className="mb-6 rounded-2xl bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800">
          {actionMessage}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-40 animate-pulse rounded-2xl bg-white p-6 shadow-sm"
            />
          ))}
        </div>
      ) : activeTab === "orders" ? (
        orders.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <Package className="mx-auto h-12 w-12 text-[#D85B6B]" />
            <h2 className="mt-4 font-heading text-2xl font-bold text-[#3E1412]">
              No orders yet
            </h2>
            <p className="mt-1 text-sm text-[#6E4B48]">
              Once you place an order from the menu, it will appear here.
            </p>
            <Link
              to="/#shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#3E1412] px-6 py-3 text-sm font-semibold text-white hover:bg-[#531D1A]"
            >
              Explore Bakery Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const badgeClass =
                STATUS_BADGE_CLASSES[order.status] || "bg-gray-100 text-gray-800";
              const canCancel =
                order.status === "Pending" || order.status === "Confirmed";

              return (
                <div
                  key={order._id}
                  className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#3E1412]/5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3E1412]/10 pb-4">
                    <div>
                      <p className="text-xs font-medium text-[#6E4B48]">
                        Order #{order._id.slice(-8).toUpperCase()}
                      </p>
                      <p className="text-xs text-[#6E4B48]">
                        Placed on{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-PK", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full px-3.5 py-1 text-xs font-bold ${badgeClass}`}
                      >
                        {formatCustomerStatusLabel(order.status, order.cancelledBy)}
                      </span>
                      <span className="font-heading text-xl font-bold text-[#D85B6B]">
                        Rs. {Number(order.totalAmount).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {order.items.map((item, idx) => (
                      <li
                        key={`${order._id}-${idx}`}
                        className="flex items-center justify-between text-sm text-[#3E1412]"
                      >
                        <span>
                          <strong className="font-semibold">{item.name}</strong>{" "}
                          &times; {item.quantity}
                        </span>
                        <span className="font-medium text-[#6E4B48]">
                          Rs. {(item.price * item.quantity).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#3E1412]/10 pt-3">
                    <div className="flex flex-wrap gap-5 text-xs text-[#6E4B48]">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-[#D85B6B]" />
                        {order.phone}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#D85B6B]" />
                        {order.shippingAddress}
                      </span>
                    </div>

                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === order._id}
                        onClick={() => handleCancelOrder(order._id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-500 bg-white px-4 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {cancellingId === order._id ? "Cancelling..." : "Cancel Order"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : customCakes.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <Sparkles className="mx-auto h-12 w-12 text-[#D85B6B]" />
          <h2 className="mt-4 font-heading text-2xl font-bold text-[#3E1412]">
            No custom cake requests yet
          </h2>
          <p className="mt-1 text-sm text-[#6E4B48]">
            Submit a custom cake idea on our home page to track its approval status here.
          </p>
          <Link
            to="/#custom-cake"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#3E1412] px-6 py-3 text-sm font-semibold text-white hover:bg-[#531D1A]"
          >
            Request Custom Cake
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {customCakes.map((reqItem) => {
            const badgeClass =
              STATUS_BADGE_CLASSES[reqItem.status] || "bg-gray-100 text-gray-800";
            const canCancel =
              reqItem.status === "Pending" || reqItem.status === "Approved";

            return (
              <article
                key={reqItem._id}
                className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#3E1412]/5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#3E1412]/10 pb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-heading text-xl font-bold text-[#3E1412]">
                        {reqItem.cakeType}
                      </h2>
                      <span
                        className={`rounded-full px-3.5 py-1 text-xs font-bold ${badgeClass}`}
                      >
                        {formatCustomerStatusLabel(
                          reqItem.status,
                          reqItem.cancelledBy
                        )}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#6E4B48]">
                      {reqItem.weightPounds && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#3E1412]">
                          <Scale className="h-3.5 w-3.5 text-[#D85B6B]" />
                          Weight: {reqItem.weightPounds}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#3E1412]">
                        <Calendar className="h-3.5 w-3.5 text-[#D85B6B]" />
                        Delivery Needed By: {formatDeliveryDate(reqItem.deliveryDate)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs text-[#6E4B48]">
                      Submitted{" "}
                      {new Date(reqItem.createdAt).toLocaleDateString("en-PK", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>

                    {canCancel && (
                      <button
                        type="button"
                        disabled={cancellingId === reqItem._id}
                        onClick={() => handleCancelCustomCake(reqItem._id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-500 bg-white px-4 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {cancellingId === reqItem._id
                          ? "Cancelling..."
                          : "Cancel Request"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <p className="flex-1 rounded-xl bg-[#FDF3F0]/60 p-4 text-sm leading-relaxed text-[#3E1412]">
                    {reqItem.message}
                  </p>

                  {reqItem.referenceImage && (
                    <button
                      type="button"
                      onClick={() => setPreviewImage(reqItem.referenceImage)}
                      className="group relative shrink-0 cursor-pointer overflow-hidden rounded-xl border border-[#3E1412]/10 bg-[#FDF3F0]"
                      title="Click to enlarge reference image"
                    >
                      <img
                        src={reqItem.referenceImage}
                        alt={`${reqItem.cakeType} reference`}
                        className="h-24 w-28 object-cover transition group-hover:scale-105"
                      />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Reference Image Lightbox Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E1412]/70 p-4 backdrop-blur-xs"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 cursor-pointer rounded-full bg-white/95 p-2 text-[#3E1412] shadow-md hover:bg-[#FDF3F0]"
              aria-label="Close image preview"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={previewImage}
              alt="Custom cake reference preview"
              className="max-h-[82vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
