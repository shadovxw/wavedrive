import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X, Sun, Moon, ArrowRight, ShoppingBag } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

const menuItems = [
  { path: "/", text: "Home" },
  { path: "/console", text: "Console" },
  { path: "/codebase", text: "Codebase" },
  { path: "/kit", text: "Kit" },
];

// Theme lives on <html data-theme>; index.html sets it before first paint.
function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "dark");
  const toggle = () => {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* private mode */ }
    setTheme(next);
  };
  return [theme, toggle];
}

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser, logout } = useAuth();
  const { cartItems = [] } = useCart() || {};
  const cartCount = cartItems.reduce((n, i) => n + (i.quantity || 1), 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [theme, toggleTheme] = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const active = menuItems.find((i) => i.path === location.pathname)?.path;
  const lit = hovered ?? active;
  const name = currentUser?.username || currentUser?.email?.split("@")[0] || "user";

  const iconBtn =
    "w-9 h-9 inline-flex items-center justify-center rounded-[var(--radius-ui)] text-muted hover:text-fg hover:bg-raised transition-colors";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-[1100] border-b transition-colors duration-300 ${
        scrolled || menuOpen ? "bg-page/75 backdrop-blur-md border-line" : "bg-transparent border-transparent"
      }`}
    >
      <nav className="relative w-full h-16 px-5 sm:px-8 flex items-center justify-between gap-6">
        {/* Brand */}
        <Link to="/" className="group font-mono text-sm font-semibold tracking-tight text-fg">
          shadovxw<span className="text-accent transition-opacity group-hover:opacity-60">.</span>
        </Link>

        {/* Desktop links: one pill follows the pointer and rests on the active page */}
        <ul
          className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-surface/60 p-1"
          onMouseLeave={() => setHovered(null)}
        >
          {menuItems.map((item) => {
            const isActive = active === item.path;
            return (
              <li key={item.path} className="relative">
                <Link
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  onMouseEnter={() => setHovered(item.path)}
                  onFocus={() => setHovered(item.path)}
                  onBlur={() => setHovered(null)}
                  className={`relative z-10 block px-4 py-1.5 text-sm rounded-full transition-colors ${
                    lit === item.path ? "text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  {item.text}
                </Link>
                {lit === item.path && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    className={`absolute inset-0 rounded-full ${isActive ? "bg-raised border border-line-strong" : "bg-raised/60"}`}
                  />
                )}
              </li>
            );
          })}
        </ul>

        {/* Right side */}
        <div className="flex items-center gap-1">
          <Link to="/cart" aria-label={`Cart, ${cartCount} items`} className={`${iconBtn} relative`}>
            <ShoppingBag size={17} strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-accent text-on-accent text-[10px] font-semibold leading-4 text-center">
                {cartCount}
              </span>
            )}
          </Link>

          <button onClick={toggleTheme} aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"} className={iconBtn}>
            {theme === "light" ? <Moon size={17} strokeWidth={1.75} /> : <Sun size={17} strokeWidth={1.75} />}
          </button>

          <div className="hidden md:flex items-center gap-3 ml-2 pl-3 border-l border-line">
            {currentUser ? (
              <>
                <span className="font-mono text-xs text-muted">{name}</span>
                <button
                  onClick={handleLogout}
                  className="h-8 px-3 text-sm rounded-[var(--radius-ui)] border border-line text-muted hover:text-fg hover:border-line-strong transition-colors"
                >
                  Log out
                </button>
              </>
            ) : (
              <button
                onClick={() => navigate("/loginsignup")}
                className="group h-8 px-3.5 inline-flex items-center gap-1.5 text-sm font-medium rounded-[var(--radius-ui)] bg-invert text-on-invert hover:opacity-90 transition-opacity"
              >
                Join now
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            className={`${iconBtn} md:hidden`}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden h-[calc(100dvh-4rem)] border-t border-line bg-page px-5 py-6 flex flex-col">
          {menuItems.map((item, idx) => (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
            >
              <Link
                to={item.path}
                className={`flex items-center justify-between py-4 border-b border-line text-2xl tracking-tight ${
                  active === item.path ? "text-fg" : "text-muted"
                }`}
              >
                {item.text}
                {active === item.path && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
              </Link>
            </motion.div>
          ))}
          <div className="mt-auto">
            {currentUser ? (
              <button onClick={handleLogout} className="w-full h-11 rounded-[var(--radius-ui)] border border-line text-fg">
                Log out ({name})
              </button>
            ) : (
              <button
                onClick={() => navigate("/loginsignup")}
                className="w-full h-11 rounded-[var(--radius-ui)] bg-invert text-on-invert font-medium"
              >
                Join now
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
