import { useEffect, useState } from "react";
import { Calendar, Eye, Scale, Sparkles, Trash2, X } from "lucide-react";
import api from "../../api/axiosInstance";

const CAKE_STATUSES = [
  "Pending",
  "Approved",
  "Completed",
  "Delivered",
  "Cancelled",
];

const STATUS_BADGE_CLASSES = {
  Pending: "bg-amber-100 text-amber-800",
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

export default function AdminCustomCakesPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [previewItem, setPreviewItem] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadRequests = async () => {
      try {
        const res = await api.get("/api/requests/custom-cake");
        if (isMounted) {
          setRequests(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (isMounted) {
          setFeedback({
            type: "error",
            text:
              err.response?.data?.message ||
              "Failed to load custom cake requests.",
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadRequests();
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

  const handleStatusChange = async (requestId, newStatus) => {
    try {
      const res = await api.put(`/api/requests/custom-cake/${requestId}/status`, {
        status: newStatus,
      });
      setRequests((prev) =>
        prev.map((item) => (item._id === requestId ? res.data : item))
      );
      showMessage("success", `Request status updated to "${newStatus}".`);
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Could not update request status."
      );
    }
  };

  const handleDelete = async (requestItem) => {
    if (!window.confirm(`Delete custom cake request from "${requestItem.name}"?`)) {
      return;
    }

    try {
      await api.delete(`/api/requests/custom-cake/${requestItem._id}`);
      setRequests((prev) => prev.filter((item) => item._id !== requestItem._id));
      showMessage("success", "Custom cake request deleted.");
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Could not delete custom cake request."
      );
    }
  };

  return (
    <div className="space-y-6">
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
              className="h-32 animate-pulse rounded-2xl bg-white p-6 shadow-sm"
            />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <Sparkles className="mx-auto h-11 w-11 text-[#D85B6B]" />
          <h2 className="mt-3 font-heading text-2xl font-bold text-[#3E1412]">
            No custom cake requests yet
          </h2>
          <p className="mt-1 text-sm text-[#6E4B48]">
            Requests submitted from the Custom Cake Requests form will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((item) => {
            const badgeClass =
              STATUS_BADGE_CLASSES[item.status] || "bg-gray-100 text-gray-800";
            return (
              <article
                key={item._id}
                className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#3E1412]/5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-heading text-xl font-bold text-[#3E1412]">
                        {item.name}
                      </h2>
                      <span className="rounded-full bg-[#FDF3F0] px-3 py-0.5 text-xs font-semibold text-[#D85B6B]">
                        {item.cakeType}
                      </span>
                      {item.weightPounds && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF3F0] px-3 py-0.5 text-xs font-semibold text-[#3E1412]">
                          <Scale className="h-3 w-3 text-[#D85B6B]" />
                          {item.weightPounds}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-bold ${badgeClass}`}
                      >
                        {item.status || "Pending"}
                      </span>
                      {item.status === "Cancelled" && item.cancelledBy && (
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ring-1 ${
                            item.cancelledBy === "Customer"
                              ? "bg-amber-100 text-rose-800 ring-rose-300"
                              : "bg-rose-100 text-rose-800 ring-rose-300"
                          }`}
                        >
                          Cancelled by {item.cancelledBy}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#6E4B48]">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF3F0] px-3 py-1 font-semibold text-[#3E1412] ring-1 ring-[#D85B6B]/20">
                        <Calendar className="h-3.5 w-3.5 text-[#D85B6B]" />
                        Delivery Needed By:{" "}
                        <span className="text-[#D85B6B]">
                          {formatDeliveryDate(item.deliveryDate)}
                        </span>
                      </span>
                      <span>
                        Submitted{" "}
                        {new Date(item.createdAt).toLocaleString("en-PK", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                        {item.user?.email ? ` • ${item.user.email}` : ""}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={item.status || "Pending"}
                      onChange={(e) => handleStatusChange(item._id, e.target.value)}
                      aria-label={`Update status for ${item.name}`}
                      className="cursor-pointer rounded-full border border-[#3E1412]/20 bg-[#FDF3F0] px-3.5 py-1.5 text-xs font-semibold text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                    >
                      {CAKE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#D85B6B] ring-1 ring-[#D85B6B]/25 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <p className="flex-1 rounded-xl bg-[#FDF3F0]/60 p-4 text-sm leading-relaxed text-[#3E1412]">
                    {item.message}
                  </p>

                  {item.referenceImage && (
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="group relative shrink-0 cursor-pointer overflow-hidden rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]"
                      title="Click to inspect full reference image"
                    >
                      <img
                        src={item.referenceImage}
                        alt={`${item.name} custom cake reference`}
                        className="h-24 w-28 object-cover transition group-hover:scale-105"
                      />
                      <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-[#3E1412]/75 py-1 text-[10px] font-semibold text-white">
                        <Eye className="h-3 w-3" />
                        View Photo
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Reference Image Lightbox Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E1412]/70 p-4 backdrop-blur-xs"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl overflow-hidden rounded-2xl bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-heading text-lg font-bold text-[#3E1412]">
                  {previewItem.name} &mdash; {previewItem.cakeType}
                </p>
                <p className="text-xs text-[#6E4B48]">
                  {previewItem.weightPounds || "Weight not specified"} &bull; Delivery Needed By:{" "}
                  {formatDeliveryDate(previewItem.deliveryDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="cursor-pointer rounded-full bg-[#FDF3F0] p-2 text-[#3E1412] hover:bg-[#D85B6B] hover:text-white"
                aria-label="Close reference image preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={previewItem.referenceImage}
              alt={`${previewItem.name} cake reference`}
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
