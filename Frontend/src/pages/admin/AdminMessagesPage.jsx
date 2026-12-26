import { useEffect, useState } from "react";
import { Calendar, Mail, User } from "lucide-react";
import api from "../../api/axiosInstance";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadMessages = async () => {
      try {
        const res = await api.get("/api/requests/contact");
        if (isMounted) {
          setMessages(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Failed to load contact messages."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadMessages();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-2xl bg-red-50 px-5 py-3.5 text-sm text-red-700">
          {error}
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
      ) : messages.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
          <Mail className="mx-auto h-11 w-11 text-[#D85B6B]" />
          <h2 className="mt-3 font-heading text-2xl font-bold text-[#3E1412]">
            No contact messages yet
          </h2>
          <p className="mt-1 text-sm text-[#6E4B48]">
            Messages submitted via the Contact Us form will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <article
              key={msg._id}
              className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#3E1412]/5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#3E1412]/10 pb-3.5">
                <div>
                  <h2 className="font-heading text-xl font-bold text-[#3E1412]">
                    {msg.subject}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E4B48]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#3E1412]">
                      <User className="h-3.5 w-3.5 text-[#D85B6B]" />
                      {msg.name}
                    </span>
                    <a
                      href={`mailto:${msg.email}`}
                      className="inline-flex items-center gap-1.5 text-[#D85B6B] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {msg.email}
                    </a>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs text-[#6E4B48]">
                  <Calendar className="h-3.5 w-3.5 text-[#D85B6B]" />
                  {new Date(msg.createdAt).toLocaleString("en-PK", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>

              <p className="mt-4 rounded-xl bg-[#FDF3F0]/60 p-4 text-sm leading-relaxed text-[#3E1412]">
                {msg.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
