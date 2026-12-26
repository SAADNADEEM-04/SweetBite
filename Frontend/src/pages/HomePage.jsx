import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Cake,
  Calendar,
  Check,
  FileText,
  Heart,
  ImagePlus,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  User,
  X,
} from "lucide-react";
import api from "../api/axiosInstance";
import { BAKERY_IMAGES } from "../constants/images";
import { useCart } from "../context/cartContext";
import { useAuth } from "../context/authContext";
import { compressImageToBase64 } from "../utils/imageCompress";
import SafeImage from "../components/SafeImage";
import AddReviewModal from "../components/AddReviewModal";

const CAKE_TYPE_OPTIONS = [
  "Birthday Cake",
  "Wedding Cake",
  "Anniversary Cake",
  "Cupcake Tower",
  "Theme / Custom Cake",
  "Other",
];

const CAKE_WEIGHT_OPTIONS = [
  "1 lb",
  "2 lbs",
  "3 lbs",
  "4 lbs",
  "5 lbs",
  "6+ lbs",
];

const MENU_CATEGORIES = [
  "All",
  "Cakes",
  "Pastries",
  "Muffins & Donuts",
  "Croissants & Tarts",
  "Coffee",
];

export default function HomePage() {
  const { addToCart, openCart } = useCart();
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const todayDate = new Date().toLocaleDateString("en-CA");

  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [addedId, setAddedId] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // Custom cake form state
  const [cakeForm, setCakeForm] = useState(() => ({
    name: "",
    cakeType: "",
    weightPounds: "",
    deliveryDate: "",
    referenceImage: "",
    message: "",
  }));
  const [compressingImage, setCompressingImage] = useState(false);
  const [cakeSubmitting, setCakeSubmitting] = useState(false);
  const [cakeStatus, setCakeStatus] = useState({ type: "", text: "" });

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState({ type: "", text: "" });

  // Scroll to hash section or /shop route when navigated from subpages
  useEffect(() => {
    const id =
      location.pathname === "/shop"
        ? "shop"
        : location.hash
          ? location.hash.replace("#", "")
          : "";
    if (id) {
      const target = document.getElementById(id);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: "smooth" });
        }, 80);
      }
    }
  }, [location.hash, location.pathname]);

  // Fetch products & reviews from backend
  useEffect(() => {
    let isMounted = true;

    const loadProductsAndReviews = async () => {
      try {
        const allProductsRes = await api.get("/api/products");
        if (isMounted) {
          setProducts(Array.isArray(allProductsRes.data) ? allProductsRes.data : []);
        }
      } catch {
        if (isMounted) {
          setFetchError("Unable to load bakery menu right now. Please make sure the server is running.");
        }
      } finally {
        if (isMounted) setLoadingProducts(false);
      }

      try {
        const reviewsRes = await api.get("/api/reviews");
        if (isMounted) {
          setReviews(Array.isArray(reviewsRes.data) ? reviewsRes.data : []);
        }
      } catch {
        // Keep reviews empty on load failure
      } finally {
        if (isMounted) setLoadingReviews(false);
      }
    };

    loadProductsAndReviews();
    return () => {
      isMounted = false;
    };
  }, []);

  const extraCategories = Array.from(
    new Set(
      products
        .map((p) => (p.category || "").trim())
        .filter(
          (cat) =>
            cat &&
            !MENU_CATEGORIES.some(
              (baseCat) => baseCat.toLowerCase() === cat.toLowerCase()
            )
        )
    )
  );

  const categories = [...MENU_CATEGORIES, ...extraCategories];

  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter(
        (p) =>
          (p.category || "").trim().toLowerCase() ===
          selectedCategory.trim().toLowerCase()
      );

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    setAddedId(product._id);
    setTimeout(() => {
      setAddedId((prev) => (prev === product._id ? null : prev));
    }, 1200);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleReferenceImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCakeStatus({ type: "", text: "" });
    setCompressingImage(true);
    try {
      const compressedBase64 = await compressImageToBase64(file);
      setCakeForm((prev) => ({ ...prev, referenceImage: compressedBase64 }));
    } catch (err) {
      setCakeStatus({
        type: "error",
        text: err.message || "Could not process the selected image.",
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } finally {
      setCompressingImage(false);
    }
  };

  const handleRemoveReferenceImage = () => {
    setCakeForm((prev) => ({ ...prev, referenceImage: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCakeSubmit = async (e) => {
    e.preventDefault();
    setCakeStatus({ type: "", text: "" });

    if (!isAuthenticated) {
      setCakeStatus({
        type: "auth",
        text: "Please log in first so your custom cake request is saved to your account for status tracking.",
      });
      return;
    }

    setCakeSubmitting(true);

    try {
      await api.post("/api/requests/custom-cake", {
        name: cakeForm.name.trim(),
        cakeType: cakeForm.cakeType,
        weightPounds: cakeForm.weightPounds,
        deliveryDate: cakeForm.deliveryDate,
        referenceImage: cakeForm.referenceImage,
        message: cakeForm.message.trim(),
      });
      setCakeForm({
        name: "",
        cakeType: "",
        weightPounds: "",
        deliveryDate: "",
        referenceImage: "",
        message: "",
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setCakeStatus({
        type: "success",
        text: "Your custom cake request has been received! Track its status anytime under My Orders.",
      });
    } catch (err) {
      setCakeStatus({
        type: "error",
        text: err.response?.data?.message || "Failed to submit request. Please try again.",
      });
    } finally {
      setCakeSubmitting(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus({ type: "", text: "" });
    setContactSubmitting(true);

    try {
      await api.post("/api/requests/contact", {
        name: contactForm.name.trim(),
        email: contactForm.email.trim(),
        subject: contactForm.subject.trim(),
        message: contactForm.message.trim(),
      });
      setContactForm({ name: "", email: "", subject: "", message: "" });
      setContactStatus({
        type: "success",
        text: "Message sent successfully! Thank you for contacting SweetBite.",
      });
    } catch (err) {
      setContactStatus({
        type: "error",
        text: err.response?.data?.message || "Failed to send message. Please try again.",
      });
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FDF3F0]">
      {/* 1. HERO SECTION */}
      <section id="home" className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="text-center lg:text-left">
            <p className="font-heading text-2xl font-bold text-[#3E1412] sm:text-3xl">
              Welcome to
            </p>
            <div className="mt-1 inline-flex items-start gap-2">
              <h1 className="font-script text-6xl font-bold tracking-tight text-[#3E1412] sm:text-7xl lg:text-8xl">
                SweetBite
              </h1>
              <Heart className="mt-2 h-6 w-6 text-[#D85B6B]" />
            </div>

            <p className="mt-3 text-base font-medium tracking-wide text-[#3E1412]/80 sm:text-lg">
              Cakes &bull; Pastries &bull; Coffee
            </p>

            <div className="mt-4 inline-block">
              <p className="font-script text-3xl font-bold text-[#D85B6B] sm:text-4xl">
                Life is Sweeter Here!
              </p>
              <svg
                viewBox="0 0 220 14"
                className="mx-auto mt-1 h-3 w-48 text-[#D85B6B]/60 lg:mx-0"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 10C65 2 145 2 216 9"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <button
                type="button"
                onClick={() => scrollToSection("shop")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#3E1412] px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#531D1A]"
              >
                Explore Our Menu
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("custom-cake")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#3E1412] shadow-sm ring-1 ring-[#3E1412]/15 transition hover:border-[#D85B6B] hover:text-[#D85B6B]"
              >
                Order Custom Cake
              </button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-[0_18px_45px_-12px_rgba(62,20,18,0.18)]">
              <SafeImage
                src={BAKERY_IMAGES.HERO_CAKE}
                alt="Chocolate layer cake topped with fresh berries"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT US ("Our Story") */}
      <section id="about" className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="font-heading text-4xl font-bold text-[#3E1412] sm:text-5xl">
              About Us
            </h2>
            <p className="mt-2 font-script text-3xl font-bold text-[#D85B6B]">
              Our Story
            </p>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6E4B48]">
              SweetBite was born from a simple love — love for good food and sweet
              moments. We started this bakery to bring happiness through fresh cakes,
              pastries and coffee, crafted daily with handpicked ingredients and
              warm hospitality.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 text-center sm:gap-6">
              <div className="flex flex-col items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#D85B6B] shadow-md ring-1 ring-[#D85B6B]/20">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#3E1412] sm:text-sm">
                  Premium Hygiene Standards
                </p>
              </div>

              <div className="flex flex-col items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#D85B6B] shadow-md ring-1 ring-[#D85B6B]/20">
                  <Cake className="h-7 w-7" />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#3E1412] sm:text-sm">
                  Freshly Baked Daily
                </p>
              </div>

              <div className="flex flex-col items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#D85B6B] shadow-md ring-1 ring-[#D85B6B]/20">
                  <Heart className="h-7 w-7" />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#3E1412] sm:text-sm">
                  Our Mission Spread Happiness
                </p>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-xl">
            <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-[0_18px_45px_-12px_rgba(62,20,18,0.16)]">
              <SafeImage
                src={BAKERY_IMAGES.ABOUT_BAKERY}
                alt="SweetBite bakery showcase display"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. OUR BAKERY MENU (SHOP) */}
      <section id="shop" className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="font-heading text-4xl font-bold text-[#3E1412] sm:text-5xl">
              Our Bakery Menu
            </h2>
            <p className="mt-2 inline-flex items-center gap-1.5 font-script text-2xl font-bold text-[#D85B6B]">
              <span>Freshly baked, always delightful</span>
              <Heart className="h-4 w-4 fill-[#D85B6B] text-[#D85B6B]" />
            </p>
          </div>

          {fetchError && (
            <div className="mb-6 rounded-2xl bg-white p-4 text-center text-sm text-[#D85B6B] shadow-sm">
              {fetchError}
            </div>
          )}

          {/* Dynamic category tabs from backend data */}
          {products.length > 0 && (
            <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${active
                      ? "bg-[#3E1412] text-white shadow-sm"
                      : "bg-white text-[#3E1412] ring-1 ring-[#3E1412]/10 hover:text-[#D85B6B]"
                      }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {loadingProducts ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-2xl bg-white/80 p-4 shadow-sm"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#3E1412]/20 bg-white/80 p-12 text-center">
              <ShoppingBag className="mx-auto h-11 w-11 text-[#D85B6B]" />
              <h3 className="mt-3 font-heading text-2xl font-bold text-[#3E1412]">
                {products.length === 0
                  ? "No menu items added yet"
                  : `No items in "${selectedCategory}" yet`}
              </h3>
              <p className="mt-1 text-sm text-[#6E4B48]">
                {products.length === 0
                  ? "Add bakery items from the Admin Panel or API to display them in the shop."
                  : "Check another category or view our full bakery menu."}
              </p>
              {products.length > 0 && selectedCategory !== "All" && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory("All")}
                  className="mt-4 cursor-pointer rounded-full bg-[#3E1412] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#531D1A]"
                >
                  Show All Items
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => {
                const justAdded = addedId === product._id;
                return (
                  <article
                    key={product._id}
                    className="group flex flex-col overflow-hidden rounded-2xl bg-white p-4 shadow-[0_10px_30px_-10px_rgba(62,20,18,0.1)] transition hover:-translate-y-1 hover:shadow-[0_16px_36px_-10px_rgba(62,20,18,0.16)]"
                  >
                    <div className="relative overflow-hidden rounded-xl">
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      {product.category && (
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#3E1412] shadow-xs">
                          {product.category}
                        </span>
                      )}
                    </div>

                    <div className="mt-3.5 flex flex-1 flex-col text-center">
                      <h3 className="font-heading text-lg font-bold text-[#3E1412]">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-base font-bold text-[#D85B6B]">
                        Rs. {Number(product.price).toLocaleString()}
                      </p>
                      <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-[#6E4B48]">
                        {product.description}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className={`mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${justAdded
                          ? "bg-[#D85B6B] text-white"
                          : "bg-[#3E1412] text-white hover:bg-[#531D1A]"
                          }`}
                      >
                        {justAdded ? (
                          <>
                            <Check className="h-4 w-4" />
                            Added!
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="h-4 w-4" />
                            Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={openCart}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#3E1412] px-8 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#531D1A]"
            >
              Order Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 5. CUSTOMER REVIEWS */}
      <section id="reviews" className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <h2 className="font-heading text-4xl font-bold text-[#3E1412] sm:text-5xl">
                Customer Reviews
              </h2>
              <p className="mt-1.5 inline-flex items-center gap-1.5 font-script text-2xl font-bold text-[#D85B6B]">
                <span>What our customers say</span>
                <Heart className="h-4 w-4 fill-[#D85B6B] text-[#D85B6B]" />
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsReviewModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#3E1412] shadow-sm ring-1 ring-[#3E1412]/15 transition hover:border-[#D85B6B] hover:text-[#D85B6B]"
            >
              <Plus className="h-4 w-4 text-[#D85B6B]" />
              Add Review
            </button>
          </div>

          {loadingReviews ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-56 animate-pulse rounded-2xl bg-white/80 p-6 shadow-sm"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#3E1412]/20 bg-white/80 p-10 text-center">
              <Star className="mx-auto h-10 w-10 text-amber-400" />
              <h3 className="mt-3 font-heading text-xl font-bold text-[#3E1412]">
                No customer reviews yet
              </h3>
              <p className="mt-1 text-sm text-[#6E4B48]">
                Be the first to share your sweet experience with SweetBite!
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {reviews.map((review) => {
                const initial = review.userName?.charAt(0)?.toUpperCase() || "S";
                return (
                  <article
                    key={review._id}
                    className="flex flex-col items-center rounded-2xl bg-white p-6 text-center shadow-[0_10px_30px_-10px_rgba(62,20,18,0.1)]"
                  >
                    {review.avatarUrl ? (
                      <SafeImage
                        src={review.avatarUrl}
                        alt={review.userName}
                        className="h-16 w-16 rounded-full object-cover ring-2 ring-[#FDF3F0]"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FDF3F0] font-heading text-xl font-bold text-[#D85B6B] ring-2 ring-[#D85B6B]/20">
                        {initial}
                      </div>
                    )}

                    <div className="mt-3 flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${star <= review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-[#3E1412]/15"
                            }`}
                        />
                      ))}
                    </div>

                    <h3 className="mt-3 font-heading text-lg font-bold text-[#3E1412]">
                      {review.userName}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#6E4B48]">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 6. CUSTOM CAKE REQUESTS */}
      <section id="custom-cake" className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-heading text-4xl font-bold text-[#3E1412] sm:text-5xl">
              Custom Cake Requests
            </h2>
            <p className="mt-2 inline-flex items-center gap-1.5 font-script text-2xl font-bold text-[#D85B6B]">
              <span>Tell us your dream cake!</span>
              <Heart className="h-4 w-4 fill-[#D85B6B] text-[#D85B6B]" />
            </p>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="rounded-2xl bg-white p-6 shadow-[0_10px_30px_-10px_rgba(62,20,18,0.1)] sm:p-8 lg:col-span-7">
              {!isAuthenticated && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D85B6B]/25 bg-[#FDF3F0] px-4 py-3 text-xs text-[#3E1412] sm:text-sm">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Lock className="h-4 w-4 shrink-0 text-[#D85B6B]" />
                    Log in to submit your custom cake request and track its status.
                  </span>
                  <Link
                    to="/login"
                    state={{
                      from: "/#custom-cake",
                      message: "Please log in to submit a custom cake request.",
                    }}
                    className="rounded-full bg-[#3E1412] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#531D1A]"
                  >
                    Login / Signup
                  </Link>
                </div>
              )}

              {cakeStatus.text && (
                <div
                  className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm ${cakeStatus.type === "success"
                    ? "bg-emerald-50 text-emerald-800"
                    : cakeStatus.type === "auth"
                      ? "bg-[#FDF3F0] text-[#3E1412] ring-1 ring-[#D85B6B]/30"
                      : "bg-red-50 text-red-700"
                    }`}
                >
                  <span>{cakeStatus.text}</span>
                  {cakeStatus.type === "auth" && (
                    <Link
                      to="/login"
                      state={{
                        from: "/#custom-cake",
                        message: "Please log in to submit a custom cake request.",
                      }}
                      className="rounded-full bg-[#3E1412] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#531D1A]"
                    >
                      Login Now
                    </Link>
                  )}
                  {cakeStatus.type === "success" && (
                    <Link
                      to="/my-orders"
                      state={{ tab: "custom-cakes" }}
                      className="font-semibold text-[#3E1412] underline hover:text-[#D85B6B]"
                    >
                      Track Request &rarr;
                    </Link>
                  )}
                </div>
              )}

              <form onSubmit={handleCakeSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
                      Your Name <span className="text-[#D85B6B]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={cakeForm.name}
                      onChange={(e) =>
                        setCakeForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
                      Cake Type <span className="text-[#D85B6B]">*</span>
                    </label>
                    <select
                      required
                      value={cakeForm.cakeType}
                      onChange={(e) =>
                        setCakeForm((prev) => ({ ...prev, cakeType: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                    >
                      <option value="">Select type</option>
                      {CAKE_TYPE_OPTIONS.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
                      Cake Weight (Pounds) <span className="text-[#D85B6B]">*</span>
                    </label>
                    <select
                      required
                      value={cakeForm.weightPounds}
                      onChange={(e) =>
                        setCakeForm((prev) => ({
                          ...prev,
                          weightPounds: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                    >
                      <option value="">Select weight</option>
                      {CAKE_WEIGHT_OPTIONS.map((weight) => (
                        <option key={weight} value={weight}>
                          {weight}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
                      Required Delivery Date <span className="text-[#D85B6B]">*</span>
                    </label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#3E1412]/50" />
                      <input
                        type="date"
                        required
                        min={todayDate}
                        value={cakeForm.deliveryDate}
                        onChange={(e) =>
                          setCakeForm((prev) => ({
                            ...prev,
                            deliveryDate: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-2.5 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
                    Upload Reference Image{" "}
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#3E1412]/25 bg-[#FDF3F0]/45 px-4 py-2.5 text-xs font-semibold text-[#3E1412] transition hover:border-[#D85B6B] hover:bg-white">
                      <ImagePlus className="h-4 w-4 text-[#D85B6B]" />
                      <span>
                        {compressingImage
                          ? "Processing image..."
                          : cakeForm.referenceImage
                            ? "Change Reference Photo"
                            : "Choose Cake Photo"}
                      </span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleReferenceImageChange}
                        className="sr-only"
                      />
                    </label>

                    {cakeForm.referenceImage && (
                      <div className="flex items-center gap-2 rounded-xl bg-[#FDF3F0] p-1.5 pr-3">
                        <img
                          src={cakeForm.referenceImage}
                          alt="Reference cake preview"
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                        <button
                          type="button"
                          onClick={handleRemoveReferenceImage}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#D85B6B] hover:underline"
                        >
                          <X className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#3E1412]">
                    Your Message / Design Idea <span className="text-[#D85B6B]">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={cakeForm.message}
                    onChange={(e) =>
                      setCakeForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Tell us about your custom cake flavors, frosting, message on cake, and theme..."
                    className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 px-4 py-2.5 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                  />
                </div>

                <div className="pt-2 text-center sm:text-left">
                  <button
                    type="submit"
                    disabled={cakeSubmitting || compressingImage}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#3E1412] px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A] disabled:opacity-60"
                  >
                    {cakeSubmitting ? "Submitting..." : "Submit Request"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>

            <div className="mx-auto w-full max-w-md lg:col-span-5">
              <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-[0_18px_45px_-12px_rgba(62,20,18,0.16)]">
                <SafeImage
                  src={BAKERY_IMAGES.CUSTOM_CAKE}
                  alt="Custom celebration tiered cake"
                  className="aspect-[4/4] w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CONTACT US */}
      <section id="contact" className="py-14 pb-20 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="font-heading text-4xl font-bold text-[#3E1412] sm:text-5xl">
              Contact Us
            </h2>
            <p className="mt-2 inline-flex items-center gap-1.5 text-base font-medium text-[#6E4B48]">
              <span>We&apos;d love to hear from you</span>
              <Heart className="h-4 w-4 fill-[#D85B6B] text-[#D85B6B]" />
            </p>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Contact Form */}
            <div className="rounded-2xl bg-white p-6 shadow-[0_10px_30px_-10px_rgba(62,20,18,0.1)] sm:p-8 lg:col-span-7">
              {contactStatus.text && (
                <div
                  className={`mb-5 rounded-xl px-4 py-3 text-sm ${contactStatus.type === "success"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-red-50 text-red-700"
                    }`}
                >
                  {contactStatus.text}
                </div>
              )}

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="relative">
                  <User className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#3E1412]/50" />
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) =>
                      setContactForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Your Name"
                    className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-3 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                  />
                </div>

                <div className="relative">
                  <Mail className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#3E1412]/50" />
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="Your Email"
                    className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-3 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                  />
                </div>

                <div className="relative">
                  <FileText className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#3E1412]/50" />
                  <input
                    type="text"
                    required
                    value={contactForm.subject}
                    onChange={(e) =>
                      setContactForm((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    placeholder="Subject"
                    className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-3 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                  />
                </div>

                <div className="relative">
                  <MessageSquare className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#3E1412]/50" />
                  <textarea
                    required
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Your Message..."
                    className="w-full rounded-xl border border-[#3E1412]/15 bg-[#FDF3F0]/45 py-3 pr-4 pl-10 text-sm text-[#3E1412] outline-none focus:border-[#D85B6B] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#3E1412] px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#531D1A] disabled:opacity-60"
                >
                  {contactSubmitting ? "Sending..." : "Send Message"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Contact Info + Coffee Cup Visual */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl bg-white p-6 shadow-[0_10px_30px_-10px_rgba(62,20,18,0.1)]">
                <ul className="space-y-4 text-sm text-[#3E1412]">
                  <li className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDF3F0] text-[#D85B6B]">
                      <Phone className="h-4 w-4" />
                    </span>
                    <span className="font-medium">+92 300 1234567</span>
                  </li>
                  <li className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDF3F0] text-[#D85B6B]">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span className="font-medium">hello@sweetbite.pk</span>
                  </li>
                  <li className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDF3F0] text-[#D85B6B]">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <span className="font-medium">123 Bakery Street, Lahore, Pakistan</span>
                  </li>
                </ul>

                <div className="mt-6 border-t border-[#3E1412]/10 pt-5 text-center">
                  <p className="text-xs font-semibold tracking-wider text-[#6E4B48] uppercase">
                    Follow Us
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-3">
                    {[
                      { label: "Facebook", short: "f" },
                      { label: "Instagram", short: "IG" },
                      { label: "TikTok", short: "TT" },
                      { label: "YouTube", short: "YT" },
                    ].map((social) => (
                      <a
                        key={social.label}
                        href="#contact"
                        aria-label={social.label}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3E1412] text-xs font-bold text-white transition hover:bg-[#D85B6B]"
                      >
                        {social.short}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl bg-white p-2.5 shadow-[0_10px_30px_-10px_rgba(62,20,18,0.1)]">
                <SafeImage
                  src={BAKERY_IMAGES.CONTACT_COFFEE}
                  alt="Freshly brewed coffee cup with latte art"
                  className="aspect-[16/9] w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <AddReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onReviewAdded={(newReview) =>
          setReviews((prev) => [newReview, ...prev])
        }
      />
    </div>
  );
}
