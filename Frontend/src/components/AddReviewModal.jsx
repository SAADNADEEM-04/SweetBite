import { useState } from "react";
import { X, Star } from "lucide-react";
import api from "../api/axiosInstance";

export default function AddReviewModal({ isOpen, onClose, onReviewAdded }) {
  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await api.post("/api/reviews", {
        userName: userName.trim(),
        rating,
        comment: comment.trim(),
        avatarUrl: avatarUrl.trim(),
      });
      onReviewAdded(res.data);
      setUserName("");
      setRating(5);
      setAvatarUrl("");
      setComment("");
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not submit your review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#3E1412]/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-heading text-2xl font-bold text-[#3E1412]">
            Share Your Review
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-[#3E1412]/60 hover:bg-[#FDF3F0] hover:text-[#3E1412]"
            aria-label="Close review modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3E1412]">
              Your Name <span className="text-[#D85B6B]">*</span>
            </label>
            <input
              type="text"
              required
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Ayesha Khan"
              className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/50 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3E1412]">
              Your Rating <span className="text-[#D85B6B]">*</span>
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoveredRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => setRating(star)}
                    className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        active
                          ? "fill-amber-400 text-amber-400"
                          : "text-[#3E1412]/20"
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-medium text-[#6E4B48]">
                {rating} / 5
              </span>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3E1412]">
              Avatar Image URL <span className="text-[#6E4B48]">(optional)</span>
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/50 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#3E1412]">
              Your Review <span className="text-[#D85B6B]">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us what you loved about SweetBite..."
              className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/50 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-full bg-[#3E1412] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A] disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Post Review"}
          </button>
        </form>
      </div>
    </div>
  );
}
