import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { User, Mail, Lock, ShieldCheck, ArrowRight } from "lucide-react";
import { useAuth } from "../context/authContext";
import BrandLogo from "../components/BrandLogo";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath = location.state?.from;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      const authData = await register(name.trim(), email.trim(), password, role);
      const isAdminUser = authData.user?.role === "admin";
      const safeCustomerTarget =
        fromPath && !fromPath.startsWith("/admin") ? fromPath : "/";
      const target = isAdminUser ? "/admin/products" : safeCustomerTarget;
      navigate(target, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not create account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-[0_14px_40px_-12px_rgba(62,20,18,0.14)]">
        <div className="text-center">
          <div className="mb-3 flex justify-center">
            <BrandLogo sizeClass="text-3xl" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-[#3E1412]">
            Create Account
          </h1>
          <p className="mt-1 text-sm text-[#6E4B48]">
            Join SweetBite for fresh treats &amp; easy ordering
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
              Account Type
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${role === "user"
                    ? "border-[#3E1412] bg-[#3E1412] text-white shadow-xs"
                    : "border-[#3E1412]/15 bg-[#FDF3F0]/50 text-[#3E1412] hover:border-[#D85B6B]"
                  }`}
              >
                <User className="h-3.5 w-3.5" />
                Customer
              </button>
              <button
                type="button"
                onClick={() => setRole("admin")}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${role === "admin"
                    ? "border-[#D85B6B] bg-[#D85B6B] text-white shadow-xs"
                    : "border-[#3E1412]/15 bg-[#FDF3F0]/50 text-[#3E1412] hover:border-[#D85B6B]"
                  }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#3E1412]/50" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter Your Name"
                className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-3 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#3E1412]/50" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-3 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#3E1412]/50" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-3 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3E1412] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A] disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Sign Up"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6E4B48]">
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from: fromPath }}
            className="font-semibold text-[#D85B6B] hover:underline"
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
