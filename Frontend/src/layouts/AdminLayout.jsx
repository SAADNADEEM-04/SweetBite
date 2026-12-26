import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Cake,
  ClipboardList,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useAuth } from "../context/authContext";
import BrandLogo from "../components/BrandLogo";

const ADMIN_NAV_ITEMS = [
  {
    to: "/admin/products",
    label: "Products",
    subtitle: "Bakery Menu Items",
    icon: Cake,
  },
  {
    to: "/admin/orders",
    label: "Orders",
    subtitle: "Customer Orders",
    icon: ClipboardList,
  },
  {
    to: "/admin/custom-cakes",
    label: "Custom Cakes",
    subtitle: "Cake Requests",
    icon: Sparkles,
  },
  {
    to: "/admin/reviews",
    label: "Reviews",
    subtitle: "Customer Reviews",
    icon: Star,
  },
  {
    to: "/admin/messages",
    label: "Messages",
    subtitle: "Contact Us Inbox",
    icon: Mail,
  },
];

export default function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const currentSection =
    ADMIN_NAV_ITEMS.find((item) => location.pathname.startsWith(item.to)) ||
    ADMIN_NAV_ITEMS[0];

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#FDF3F0] text-[#3E1412]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col justify-between bg-[#3E1412] text-[#FDF3F0] lg:flex">
        <div>
          <div className="border-b border-white/10 px-6 py-5">
            <BrandLogo light sizeClass="text-2xl" />
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#D85B6B] px-3 py-0.5 text-[11px] font-semibold tracking-wide text-white uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </div>
          </div>

          <nav className="space-y-1.5 px-4 py-6" aria-label="Admin navigation">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-[#D85B6B] text-white shadow-sm"
                        : "text-[#FDF3F0]/80 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 p-5">
          <div className="mb-4 rounded-xl bg-white/8 px-3.5 py-3">
            <p className="text-xs font-semibold text-white">{user?.name}</p>
            <p className="truncate text-[11px] text-[#FDF3F0]/70">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#3E1412] transition hover:bg-[#FDF3F0]"
          >
            <LogOut className="h-4 w-4 text-[#D85B6B]" />
            Logout
          </button>
        </div>
      </aside>

      {/* Right Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-[#3E1412]/10 bg-white/95 backdrop-blur-md">
          <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="cursor-pointer rounded-lg bg-[#FDF3F0] p-2 text-[#3E1412] lg:hidden"
                aria-label="Toggle admin menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>

              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#D85B6B] uppercase">
                  SweetBite Admin
                </p>
                <h1 className="font-heading text-xl font-bold text-[#3E1412] sm:text-2xl">
                  {currentSection.subtitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-[#3E1412]">{user?.name}</p>
                <p className="text-[11px] text-[#6E4B48]">Administrator</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#3E1412] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#531D1A]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <nav
              className="space-y-1 border-t border-[#3E1412]/10 bg-[#3E1412] px-4 py-3 text-[#FDF3F0] lg:hidden"
              aria-label="Mobile admin navigation"
            >
              {ADMIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? "bg-[#D85B6B] text-white"
                          : "text-[#FDF3F0]/85 hover:bg-white/10"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          )}
        </header>

        {/* Admin Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
