import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ShoppingBag, Minus, Plus, Trash2, CreditCard, Loader2, Sparkles, ArrowLeft, Package } from 'lucide-react';

const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [shippingAddress, setShippingAddress] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [notes, setNotes] = useState('');
  
  const [checkoutResult, setCheckoutResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(currentCart);
  }, []);

  const handleQtyChange = (productId, delta) => {
    const updated = cart.map((item) => {
      if (item.product_id === productId) {
        const newQty = item.qty + delta;
        return { ...item, qty: newQty > 0 ? newQty : 1 };
      }
      return item;
    });
    setCart(updated);
    localStorage.setItem('cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('cart-updated'));
  };

  const handleRemoveItem = (productId) => {
    const filtered = cart.filter((item) => item.product_id !== productId);
    setCart(filtered);
    localStorage.setItem('cart', JSON.stringify(filtered));
    window.dispatchEvent(new Event('cart-updated'));
  };

  const calculateSubtotal = () => {
    return cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user.isAuthenticated) {
      navigate('/login');
      return;
    }

    setLoading(true);
    setError('');

    const payload = {
      shipping_address: shippingAddress,
      billing_address: billingAddress,
      notes: notes,
      items: cart.map((item) => ({
        product_id: item.product_id,
        qty: item.qty
      }))
    };

    try {
      const res = await api.post('/customer/checkout', payload);
      setCheckoutResult(res.data.data);
      setSuccess('Order pending session initialized! Complete payment to fulfill.');
      setCart([]);
      localStorage.removeItem('cart');
      window.dispatchEvent(new Event('cart-updated'));
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed. Check stock levels.');
    } finally {
      setLoading(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleRealPayment = async () => {
    if (!checkoutResult) return;
    setLoading(true);
    setError('');

    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      setError('Failed to load Razorpay Checkout SDK script.');
      setLoading(false);
      return;
    }

    const options = {
      key: checkoutResult.razorpay_key_id,
      amount: checkoutResult.amount * 100, // paise
      currency: 'INR',
      name: 'JBB Components',
      description: 'Order Number ' + checkoutResult.order_number,
      order_id: checkoutResult.razorpay_order_id,
      handler: async function (response) {
        setLoading(true);
        try {
          const payloadVerify = {
            order_id: checkoutResult.order_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          };
          const res = await api.post('/customer/payment/verify', payloadVerify);
          setSuccess('Payment verified successfully! Your order is confirmed.');
          setCheckoutResult(null);
        } catch (err) {
          setError(err.response?.data?.message || 'Signature verification failed.');
        } finally {
          setLoading(false);
        }
      },
      prefill: {
        email: user.email || 'customer@hardware.local',
      },
      theme: {
        color: '#8b5cf6'
      },
      modal: {
        ondismiss: function () {
          setLoading(false);
        }
      }
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (e) {
      setError('Error starting Razorpay checkout window: ' + e.message);
      setLoading(false);
    }
  };

  const handleSimulatePayment = async () => {
    if (!checkoutResult) return;
    setLoading(true);
    setError('');

    const payloadVerify = {
      order_id: checkoutResult.order_id,
      razorpay_order_id: checkoutResult.razorpay_order_id,
      razorpay_payment_id: 'pay_mock_' + Math.random().toString(36).substring(7),
      razorpay_signature: 'mock_signature'
    };

    try {
      const res = await api.post('/customer/payment/verify', payloadVerify);
      setSuccess('Mock payment verified successfully! Your order is confirmed.');
      setCheckoutResult(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Signature verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const subtotal = calculateSubtotal();
  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  // ═══════ CHECKOUT RESULT VIEW ═══════
  if (checkoutResult) {
    return (
      <div className="max-w-lg mx-auto px-6 py-16 animate-scale-in">
        <div className="elegant-card p-8 sm:p-10 text-center rounded-3xl border border-white/[0.06]">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-violet/[0.1] border border-brand-violet/[0.15] mb-5">
            <Sparkles size={24} className="text-brand-violet" />
          </div>
          <h2 className="text-xl font-heading font-extrabold text-zinc-100 uppercase tracking-wide mb-2">
            Invoice Order Created
          </h2>
          <p className="text-zinc-500 text-[11px] mb-8 max-w-sm mx-auto leading-relaxed">
            Your pending checkout session is registered. Fulfill utilizing actual card details or simulate payment status.
          </p>

          <div className="bg-white/[0.02] border border-white/[0.06] p-5 rounded-2xl mb-8 text-left text-xs text-zinc-400 flex flex-col gap-3">
            <p><strong className="text-zinc-300">Order ID:</strong> {checkoutResult.order_id}</p>
            <p><strong className="text-zinc-300">Invoice Number:</strong> {checkoutResult.order_number}</p>
            <p><strong className="text-zinc-300">Razorpay ID:</strong> {checkoutResult.razorpay_order_id}</p>
            <div className="pt-2 border-t border-white/[0.04]">
              <p className="text-zinc-100 font-bold text-base font-heading">Total Due: ₹{checkoutResult.amount.toLocaleString('en-IN')}</p>
            </div>
          </div>

          {success && <div className="alert-success mb-6">{success}</div>}
          {error && <div className="alert-error mb-6">{error}</div>}

          <div className="flex flex-col gap-3">
            <button 
              onClick={handleRealPayment} 
              className="button-primary w-full py-3 text-xs uppercase tracking-wider rounded-xl cursor-pointer flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin-loader" />
                  Opening Gateway...
                </>
              ) : (
                <>
                  <CreditCard size={14} />
                  Pay with Razorpay
                </>
              )}
            </button>
            <div className="flex gap-3 w-full mt-1">
              <button 
                onClick={handleSimulatePayment} 
                className="button-outline flex-1 py-2.5 text-[10px] uppercase tracking-wider rounded-xl cursor-pointer"
                disabled={loading}
              >
                Simulate
              </button>
              <button 
                onClick={() => setCheckoutResult(null)} 
                className="flex-1 py-2.5 text-[10px] uppercase tracking-wider font-semibold text-zinc-500 bg-transparent border border-white/[0.04] rounded-xl hover:bg-white/[0.03] transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <ArrowLeft size={10} />
                Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ═══════ CART VIEW ═══════
  return (
    <div className="max-w-6xl mx-auto px-6 py-8 md:py-12 font-sans">
      <div className="mb-8 pb-5 relative">
        <h2 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-zinc-100 animate-fade-in-up">
          Shopping Cart
        </h2>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-white/[0.06] via-white/[0.03] to-transparent"></div>
      </div>

      {success && <div className="alert-success mb-6">{success}</div>}
      {error && <div className="alert-error mb-6">{error}</div>}

      {cart.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            {cart.map((item, idx) => (
              <div 
                key={item.product_id} 
                className="elegant-card p-4 sm:p-5 flex flex-row items-center gap-4 sm:gap-6 rounded-2xl border border-white/[0.05] animate-fade-in-up group"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                {/* Product Thumbnail */}
                {item.image_url && (
                  <div className="hidden sm:block w-16 h-16 rounded-xl overflow-hidden bg-[#0d0d14] border border-white/[0.04] flex-shrink-0">
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="flex-grow min-w-0">
                  <h4 className="text-[13px] font-bold text-zinc-100 mb-0.5 truncate">{item.name}</h4>
                  <p className="text-xs text-zinc-500 font-semibold">
                    ₹{item.price.toLocaleString('en-IN')}
                    <span className="text-zinc-600 font-normal ml-2">× {item.qty} = ₹{(item.price * item.qty).toLocaleString('en-IN')}</span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-white/[0.03] border border-white/[0.06] p-1 rounded-xl flex-shrink-0">
                  <button 
                    onClick={() => handleQtyChange(item.product_id, -1)} 
                    className="w-7 h-7 flex items-center justify-center text-xs font-bold bg-white/[0.04] hover:bg-white/[0.08] rounded-lg text-zinc-300 transition-all cursor-pointer"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="text-xs font-bold text-zinc-100 min-w-[20px] text-center">{item.qty}</span>
                  <button 
                    onClick={() => handleQtyChange(item.product_id, 1)} 
                    className="w-7 h-7 flex items-center justify-center text-xs font-bold bg-white/[0.04] hover:bg-white/[0.08] rounded-lg text-zinc-300 transition-all cursor-pointer"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <button 
                  onClick={() => handleRemoveItem(item.product_id)} 
                  className="button-danger p-2 rounded-lg cursor-pointer flex-shrink-0"
                  title="Remove item"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          {/* Pricing calculations & checkout details form */}
          <div className="elegant-card p-5 sm:p-6 rounded-2xl border border-white/[0.05] animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-xs font-heading font-bold uppercase tracking-[0.1em] text-zinc-400 mb-5 pb-3 border-b border-white/[0.04]">
              Pricing Summary
            </h3>
            
            <div className="flex justify-between mb-2.5 text-xs text-zinc-500">
              <span>Items Subtotal:</span>
              <span className="font-semibold text-zinc-300">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between mb-5 text-xs text-zinc-500">
              <span>GST (18%):</span>
              <span className="font-semibold text-zinc-300">₹{tax.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between mb-6 text-sm font-extrabold text-white border-t border-white/[0.04] pt-4">
              <span className="text-xs uppercase tracking-wider">Total Price</span>
              <span className="font-heading text-base">₹{total.toLocaleString('en-IN')}</span>
            </div>

            <form onSubmit={handleCheckout} className="flex flex-col gap-4">
              <div className="flex flex-col">
                <label className="label-field">Shipping Location</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Address Line, State, Zip" 
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  required 
                />
              </div>

              <div className="flex flex-col">
                <label className="label-field">Billing Address</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Billing address or same as shipping" 
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  required 
                />
              </div>

              <div className="flex flex-col">
                <label className="label-field">Delivery Notes</label>
                <textarea 
                  className="input-field !rounded-xl" 
                  placeholder="Instructions for delivery..." 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="2"
                />
              </div>

              {user.isAuthenticated ? (
                <button 
                  type="submit" 
                  className="button-primary w-full py-3 text-xs uppercase tracking-wider rounded-xl cursor-pointer mt-2 flex items-center justify-center gap-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 size={14} className="animate-spin-loader" />
                      Fulfilling...
                    </>
                  ) : (
                    <>
                      <CreditCard size={14} />
                      Proceed to Checkout
                    </>
                  )}
                </button>
              ) : (
                <button 
                  type="button" 
                  onClick={() => navigate('/login')} 
                  className="button-primary w-full py-3 text-xs uppercase tracking-wider rounded-xl cursor-pointer mt-2"
                >
                  Login to Place Order
                </button>
              )}
            </form>
          </div>
        </div>
      ) : (
        <div className="elegant-card p-12 sm:p-16 text-center rounded-3xl border border-white/[0.05] max-w-lg mx-auto animate-scale-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.04] mb-5">
            <ShoppingBag size={28} className="text-zinc-600" />
          </div>
          <h3 className="text-base font-heading font-bold text-zinc-200 mb-2">Your cart is currently empty</h3>
          <p className="text-zinc-500 text-xs mb-8 font-light max-w-xs mx-auto">Explore our hardware components to select items for your build.</p>
          <button 
            onClick={() => navigate('/catalog')} 
            className="button-primary px-8 py-3 text-xs uppercase tracking-wider rounded-xl cursor-pointer inline-flex items-center gap-2"
          >
            <Package size={14} />
            Explore Catalog
          </button>
        </div>
      )}
    </div>
  );
};

export default Cart;
