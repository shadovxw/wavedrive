import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, Lock, Minus, Package, Plus, X } from 'lucide-react';
import axios from 'axios';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import Footer from '../footer/Footer';

const stripePromise = loadStripe('pk_test_TYooMQauvdEDq54NiTphI7jx');

const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

// Stripe's payment form matched to the site theme
const stripeAppearance = () => {
  const light = document.documentElement.dataset.theme === 'light';
  return {
    theme: light ? 'stripe' : 'night',
    variables: {
      colorPrimary: light ? '#2563eb' : '#22d3ee',
      colorBackground: light ? '#ffffff' : '#0a0a0a',
      colorText: light ? '#111113' : '#f5f5f5',
      colorTextSecondary: light ? '#5c5c63' : '#a3a3a3',
      fontFamily: 'Inter Variable, Inter, system-ui, sans-serif',
      borderRadius: '6px',
    },
  };
};

const CheckoutForm = ({ onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + '/kit', // required param; cards don't redirect
      },
      redirect: 'if_required',
    });

    if (error) {
      setMessage(error.message);
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      onSuccess(paymentIntent.id);
    } else {
      setMessage('Unexpected state.');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      {message && <p className="mt-3 text-sm text-red-500">{message}</p>}
      <button
        disabled={isProcessing || !stripe || !elements}
        id="submit"
        className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-ui)] bg-invert text-sm font-medium text-on-invert transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <>Pay now</>}
      </button>
    </form>
  );
};

function CartPages() {
  const { cartItems, clearCart, removeFromCart, updateQuantity } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [clientSecret, setClientSecret] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const totalPrice = cartItems.reduce((total, item) => total + Number(item.price) * item.quantity, 0);
  const itemCount = cartItems.reduce((n, item) => n + item.quantity, 0);

  const handleProceedToCheckout = async () => {
    if (!user) {
      alert('Please login to checkout.');
      navigate('/loginsignup');
      return;
    }

    setIsStarting(true);
    setCheckoutError('');
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/payment/create-payment-intent`, {
        amount: totalPrice * 100, // rupees to paise
      });
      setClientSecret(res.data.clientSecret);
      setIsCheckoutOpen(true);
    } catch (error) {
      console.error('Error initiating checkout:', error);
      setCheckoutError("Couldn't start checkout. Please try again.");
    } finally {
      setIsStarting(false);
    }
  };

  const handleOrderSuccess = async (paymentId) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/orders`, {
        items: cartItems,
        totalAmount: totalPrice,
        stripePaymentId: paymentId,
      });

      alert('Order placed successfully! Confirmation email sent.');
      clearCart();
      navigate('/kit');
    } catch (error) {
      console.error('Order recording error:', error);
      alert('Payment successful but failed to record order. Please contact support.');
    }
  };

  return (
    <main className="min-h-screen flex flex-col">
      <section className="flex-grow px-5 pt-36 pb-24">
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <p className="font-mono text-xs uppercase tracking-widest text-subtle">Cart</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-fg">
              Your cart.
            </h1>
            {cartItems.length > 0 && (
              <span className="font-mono text-sm text-muted">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </span>
            )}
          </div>

          {cartItems.length === 0 ? (
            /* Empty state */
            <div className="mt-12 flex flex-col items-center rounded-[var(--radius-ui)] border border-line bg-surface px-6 py-20 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-ui)] border border-line bg-raised text-muted">
                <Package size={20} strokeWidth={1.5} />
              </span>
              <h2 className="mt-6 text-lg font-medium text-fg">Your cart is empty</h2>
              <p className="mt-2 max-w-sm text-sm text-muted">
                You haven't added any kits yet. Pick one to start your gesture-control build.
              </p>
              <Link
                to="/kit"
                className="group mt-8 inline-flex h-11 items-center gap-2 rounded-[var(--radius-ui)] bg-invert px-5 text-sm font-medium text-on-invert transition-opacity hover:opacity-90"
              >
                Browse kits
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          ) : (
            <div className="mt-12 grid items-start gap-6 lg:grid-cols-3">
              {/* Items */}
              <div className="overflow-hidden rounded-[var(--radius-ui)] border border-line bg-surface lg:col-span-2">
                <ul className="divide-y divide-line">
                  <AnimatePresence initial={false}>
                    {cartItems.map((item) => (
                      <motion.li
                        key={item.name}
                        layout
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center gap-5 p-5 sm:p-6"
                      >
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-ui)] border border-line bg-raised">
                          {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h2 className="font-medium text-fg">{item.name}</h2>
                              <p className="mt-0.5 font-mono text-xs text-subtle">hardware kit · {formatPrice(item.price)}</p>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.name)}
                              aria-label={`Remove ${item.name}`}
                              title="Remove"
                              className="-mr-1.5 -mt-1.5 inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-ui)] text-subtle transition-colors hover:bg-raised hover:text-fg"
                            >
                              <X size={16} />
                            </button>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-4">
                            <div className="inline-flex h-9 items-center rounded-[var(--radius-ui)] border border-line">
                              <button
                                onClick={() => updateQuantity(item.name, -1)}
                                disabled={item.quantity <= 1}
                                aria-label="Decrease quantity"
                                className="inline-flex h-full w-9 items-center justify-center text-muted transition-colors hover:text-fg disabled:opacity-30"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="w-8 text-center font-mono text-sm text-fg">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.name, 1)}
                                aria-label="Increase quantity"
                                className="inline-flex h-full w-9 items-center justify-center text-muted transition-colors hover:text-fg"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                            <span className="font-mono text-fg">{formatPrice(Number(item.price) * item.quantity)}</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <div className="border-t border-line px-5 py-4 sm:px-6">
                  <Link to="/kit" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg">
                    <ArrowLeft size={15} /> Continue shopping
                  </Link>
                </div>
              </div>

              {/* Summary */}
              <aside className="rounded-[var(--radius-ui)] border border-line bg-surface p-6 lg:sticky lg:top-24">
                <h2 className="font-mono text-xs uppercase tracking-widest text-subtle">Order summary</h2>

                <dl className="mt-5 space-y-3 text-sm">
                  {cartItems.map((item) => (
                    <div key={item.name} className="flex justify-between gap-4">
                      <dt className="text-muted">
                        {item.name} <span className="font-mono text-subtle">× {item.quantity}</span>
                      </dt>
                      <dd className="font-mono text-fg">{formatPrice(Number(item.price) * item.quantity)}</dd>
                    </div>
                  ))}
                </dl>

                <div className="my-5 h-px bg-line" />

                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-fg">Total</span>
                  <span className="font-mono text-2xl text-fg">{formatPrice(totalPrice)}</span>
                </div>

                <div className="mt-6">
                  {!isCheckoutOpen ? (
                    <>
                      <button
                        onClick={handleProceedToCheckout}
                        disabled={isStarting}
                        className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-ui)] bg-invert text-sm font-medium text-on-invert transition-opacity hover:opacity-90 disabled:opacity-60"
                      >
                        {isStarting ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <>
                            Checkout
                            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                          </>
                        )}
                      </button>
                      {checkoutError && <p className="mt-3 text-sm text-red-500">{checkoutError}</p>}
                    </>
                  ) : (
                    clientSecret && (
                      <Elements options={{ clientSecret, appearance: stripeAppearance() }} stripe={stripePromise}>
                        <CheckoutForm onSuccess={handleOrderSuccess} />
                      </Elements>
                    )
                  )}
                </div>

                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-subtle">
                  <Lock size={12} /> Secure payment by Stripe
                </p>
              </aside>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default CartPages;
