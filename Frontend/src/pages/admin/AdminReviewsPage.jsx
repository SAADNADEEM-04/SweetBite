import { useEffect, useState } from "react";
import { Calendar, MessageSquareHeart, Star, Trash2 } from "lucide-react";
import api from "../../api/axiosInstance";
import SafeImage from "../../components/SafeImage";

const RATING_FILTERS = ["All", 5, 4, 3, 2, 1];

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRating, setSelectedRating] = useState("All");
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadReviews = async () => {
      try {
        const res = await api.get("/api/reviews");
        if (isMounted) {
          setReviews(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (isMounted) {
          setFeedback({
            type: "error",
            text:
              err.response?.data?.message || "Failed to load customer reviews.",
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadReviews();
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

  const handleDeleteReview = async (review) => {
    if (!window.confirm(`Delete review from "${review.userName}"?`)) {
      return;
    }

    setDeletingId(review._id);
    try {
      await api.delete(`/api/reviews/${review._id}`);
      setReviews((prev) => prev.filter((item) => item._id !== review._id));
      showMessage("success", `Review by "${review.userName}" deleted.`);
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Could not delete review."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? (
          reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
          totalReviews
        ).toFixed(1)
      : "0.0";

  const filteredReviews =
    selectedRating === "All"
      ? reviews
      : reviews.filter((item) => Number(item.rating) === selectedRating);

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

      {/* Summary & Rating Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#3E1412]/5">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF3F0] text-[#D85B6B]">
              <MessageSquareHeart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#6E4B48]">Total Reviews</p>
              <p className="font-heading text-2xl font-bold text-[#3E1412]">
                {totalReviews}
              </p>
            </div>
          </div>

          <div className="h-8 w-px bg-[#3E1412]/10" />

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#6E4B48]">
                Average Rating
              </p>
              <p className="font-heading text-2xl font-bold text-[#3E1412]">
                {averageRating}{" "}
                <span className="text-sm font-normal text-[#6E4B48]">/ 5</span>
              </p>
            </div>
          </div>
        </div>

        {totalReviews > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {RATING_FILTERS.map((filterValue) => {
              const active = selectedRating === filterValue;
              return (
                <button
                  key={filterValue}
                  type="button"
                  onClick={() => setSelectedRating(filterValue)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#3E1412] text-white shadow-xs"
                      : "bg-[#FDF3F0] text-[#3E1412] hover:text-[#D85B6B]"
                  }`}
                >
                  {filterValue === "All" ? (
                    "All"
                  ) : (
                    <>
                      <span>{filterValue}</span>
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    </>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl bg-white p-6 shadow-sm"
            />
          ))}
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <Star className="mx-auto h-11 w-11 text-amber-400" />
          <h2 className="mt-3 font-heading text-2xl font-bold text-[#3E1412]">
            {totalReviews === 0
              ? "No customer reviews yet"
              : `No ${selectedRating}-star reviews`}
          </h2>
          <p className="mt-1 text-sm text-[#6E4B48]">
            {totalReviews === 0
              ? "Reviews submitted by customers on the storefront will appear here."
              : "Try another star filter or view all customer reviews."}
          </p>
          {totalReviews > 0 && selectedRating !== "All" && (
            <button
              type="button"
              onClick={() => setSelectedRating("All")}
              className="mt-4 cursor-pointer rounded-full bg-[#3E1412] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#531D1A]"
            >
              Show All Reviews
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const initial = review.userName?.charAt(0)?.toUpperCase() || "S";
            return (
              <article
                key={review._id}
                className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#3E1412]/5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#3E1412]/10 pb-4">
                  <div className="flex items-center gap-3.5">
                    {review.avatarUrl ? (
                      <SafeImage
                        src={review.avatarUrl}
                        alt={review.userName}
                        className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-[#FDF3F0]"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDF3F0] font-heading text-lg font-bold text-[#D85B6B] ring-2 ring-[#D85B6B]/20">
                        {initial}
                      </div>
                    )}

                    <div>
                      <h2 className="font-heading text-lg font-bold text-[#3E1412]">
                        {review.userName}
                      </h2>
                      <div
                        className="mt-1 flex items-center gap-1"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-[#3E1412]/15"
                            }`}
                          />
                        ))}
                        <span className="ml-1.5 text-xs font-semibold text-[#6E4B48]">
                          {review.rating} / 5
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {review.createdAt && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#6E4B48]">
                        <Calendar className="h-3.5 w-3.5 text-[#D85B6B]" />
                        {new Date(review.createdAt).toLocaleString("en-PK", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={deletingId === review._id}
                      onClick={() => handleDeleteReview(review)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-60"
                      aria-label={`Delete review by ${review.userName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === review._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>

                <p className="mt-4 rounded-xl bg-[#FDF3F0]/60 p-4 text-sm leading-relaxed text-[#3E1412]">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
