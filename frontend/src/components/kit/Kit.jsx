import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Check, Loader2, Plus, ShoppingBag } from "lucide-react";
import axios from "axios";
import { useCart } from "../../context/CartContext";
import Footer from "../footer/Footer";

const parseFeatures = (f) => {
  if (!f) return [];
  if (typeof f !== "string") return f;
  try { return JSON.parse(f); } catch { return []; }
};

const formatPrice = (p) =>
  `₹${Number(p).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function Kit() {
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/products`);
        setProducts(res.data);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleBuyNow = (product) => {
    addToCart(product);
    navigate("/cart");
  };

  const handleUserManual = (productName) => {
    alert(`Opening user manual for ${productName}.`);
  };

  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <section className="relative px-5 pt-36 pb-16">
        <div className="relative mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-widest text-subtle">Hardware</p>
          <h1 className="mt-3 text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-fg">
            Upgrade your drive.
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
            Official Wave Drive kits. Whether you're a beginner or a pro, there's a kit to start your gesture-control build.
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="flex-grow px-5 pb-24">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          {loading && (
            <div className="flex h-64 items-center justify-center text-muted">
              <Loader2 size={22} className="animate-spin" />
            </div>
          )}

          {!loading && error && (
            <div className="rounded-[var(--radius-ui)] border border-line bg-surface p-10 text-center">
              <p className="text-fg">Couldn't load the kits.</p>
              <p className="mt-1 text-sm text-muted">Check that the backend is running, then refresh.</p>
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="rounded-[var(--radius-ui)] border border-line bg-surface p-10 text-center text-muted">
              No kits available yet.
            </div>
          )}

          {products.map((product, i) => {
            const flagship = product.name.includes("Two");
            const features = parseFeatures(product.features);
            const inCart = cartItems.find((item) => item.name === product.name)?.quantity || 0;

            return (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="group grid overflow-hidden rounded-[var(--radius-ui)] border border-line bg-surface lg:grid-cols-5"
              >
                {/* Image */}
                <div className="relative min-h-[280px] overflow-hidden border-b border-line bg-raised lg:col-span-2 lg:border-b-0 lg:border-r">
                  <span
                    className={`absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] backdrop-blur-sm ${
                      flagship ? "border-accent/40 bg-page/70 text-accent" : "border-line-strong bg-page/70 text-muted"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${flagship ? "bg-accent" : "bg-subtle"}`} />
                    {flagship ? "flagship" : "starter"}
                  </span>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "https://placehold.co/600x400/141414/737373?text=" + encodeURIComponent(product.name);
                    }}
                  />
                </div>

                {/* Details */}
                <div className="flex flex-col p-8 lg:col-span-3 lg:p-10">
                  <div className="flex items-start justify-between gap-6">
                    <h2 className="text-2xl font-semibold tracking-tight text-fg">{product.name}</h2>
                    <span className="font-mono text-xl text-fg">{formatPrice(product.price)}</span>
                  </div>
                  <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted">{product.description}</p>

                  <div className="my-8 h-px bg-line" />

                  <div className="grid flex-grow gap-8 md:grid-cols-2">
                    <div>
                      <h3 className="font-mono text-xs uppercase tracking-widest text-subtle">Kit includes</h3>
                      {features.length > 0 ? (
                        <ul className="mt-4 space-y-2.5">
                          {features.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-sm text-muted">
                              <Check size={15} strokeWidth={2} className="mt-0.5 shrink-0 text-accent" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-4 text-sm text-subtle">Contents listed in the description.</p>
                      )}
                    </div>

                    <div className="hidden md:block">
                      <h3 className="font-mono text-xs uppercase tracking-widest text-subtle">Highlights</h3>
                      <p className="mt-4 text-sm leading-relaxed text-muted">
                        {flagship
                          ? "AI-ready performance with the processing power for real-time vision."
                          : "The right entry point for learning robotics and gesture control."}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-10 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => handleBuyNow(product)}
                      className="group/btn inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-ui)] bg-invert px-5 text-sm font-medium text-on-invert transition-opacity hover:opacity-90 sm:flex-none"
                    >
                      Buy now
                      <ArrowRight size={16} className="transition-transform group-hover/btn:translate-x-0.5" />
                    </button>
                    <button
                      onClick={() => addToCart(product)}
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-ui)] border border-line px-5 text-sm text-fg transition-colors hover:border-line-strong hover:bg-raised sm:flex-none"
                    >
                      {inCart > 0 ? <Plus size={16} /> : <ShoppingBag size={16} strokeWidth={1.75} />}
                      {inCart > 0 ? `Add more (${inCart} in cart)` : "Add to cart"}
                    </button>
                    <button
                      onClick={() => handleUserManual(product.name)}
                      className="inline-flex h-11 items-center gap-2 px-3 text-sm text-muted transition-colors hover:text-fg sm:ml-auto"
                    >
                      <BookOpen size={16} strokeWidth={1.75} />
                      Manual
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default Kit;
