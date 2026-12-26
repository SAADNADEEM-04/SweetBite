import { useEffect, useState } from "react";
import { ClipboardList, MapPin, Phone, User } from "lucide-react";
import api from "../../api/axiosInstance";

const ORDER_STATUSES = ["Pending", "Confirmed", "Delivered", "Cancelled"];

const STATUS_BADGE_CLASSES = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-sky-100 text-sky-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-rose-100 text-rose-800",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    let isMounted = true;

    const loadOrders = async () => {
      try {
        const res = await api.get("/api/orders");
        if (isMounted) {
          setOrders(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (isMounted) {
          setFeedback({
            type: "error",
            text: err.response?.data?.message || "Failed to load customer orders.",
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadOrders();
    return () => {
      isMounted = false;
    };
  }, []);

  const showMessage = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev.text === text ? { type: "", text: "" } : prev));
    }, 3500);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.put(`/api/orders/${orderId}/status`, {
        status: newStatus,
      });
      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? res.data : order))
      );
      showMessage("success", `Order status updated to "${newStatus}".`);
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Could not update order status."
      );
    }
  };

  const filteredOrders =
    statusFilter === "All"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["All", ...ORDER_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                statusFilter === status
                  ? "bg-[#3E1412] text-white shadow-xs"
                  : "bg-white text-[#3E1412] ring-1 ring-[#3E1412]/15 hover:text-[#D85B6B]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-[#6E4B48]">
          Showing {filteredOrders.length} of {orders.length} orders
        </span>
      </div>

      {feedback.text && (
        <div
          className={`rounded-2xl px-5 py-3.5 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-2xl bg-white p-6 shadow-sm"
            />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <ClipboardList className="mx-auto h-11 w-11 text-[#D85B6B]" />
          <h2 className="mt-3 font-heading text-2xl font-bold text-[#3E1412]">
            No orders found
          </h2>
          <p className="mt-1 text-sm text-[#6E4B48]">
            {statusFilter === "All"
              ? "Incoming customer orders will appear here once placed."
              : `There are currently no orders with "${statusFilter}" status.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const badgeClass =
              STATUS_BADGE_CLASSES[order.status] || "bg-gray-100 text-gray-800";
            return (
              <div
                key={order._id}
                className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#3E1412]/5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#3E1412]/10 pb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-heading text-lg font-bold text-[#3E1412]">
                        Order #{order._id.slice(-8).toUpperCase()}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${badgeClass}`}
                      >
                        {order.status}
                      </span>
                      {order.status === "Cancelled" && order.cancelledBy && (
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ring-1 ${
                            order.cancelledBy === "Customer"
                              ? "bg-amber-100 text-rose-800 ring-rose-300"
                              : "bg-rose-100 text-rose-800 ring-rose-300"
                          }`}
                        >
                          Cancelled by {order.cancelledBy}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#6E4B48]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#3E1412]">
                        <User className="h-3.5 w-3.5 text-[#D85B6B]" />
                        {order.user?.name || "Customer"} ({order.user?.email || "—"})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-[#D85B6B]" />
                        {order.phone}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#D85B6B]" />
                        {order.shippingAddress}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-heading text-xl font-bold text-[#D85B6B]">
                      Rs. {Number(order.totalAmount).toLocaleString()}
                    </span>

                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      aria-label={`Update status for order ${order._id}`}
                      className="cursor-pointer rounded-full border border-[#3E1412]/20 bg-[#FDF3F0] px-4 py-2 text-xs font-semibold text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <ul className="flex flex-wrap gap-2">
                    {order.items.map((item, idx) => (
                      <li
                        key={`${order._id}-item-${idx}`}
                        className="rounded-full bg-[#FDF3F0] px-3.5 py-1 text-xs font-medium text-[#3E1412]"
                      >
                        {item.name} &times; {item.quantity} &mdash; Rs.{" "}
                        {(item.price * item.quantity).toLocaleString()}
                      </li>
                    ))}
                  </ul>

                  <span className="text-xs text-[#6E4B48]">
                    {new Date(order.createdAt).toLocaleString("en-PK", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
