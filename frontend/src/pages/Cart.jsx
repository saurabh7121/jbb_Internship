import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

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
        color: '#f4f4f5'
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

  if (checkoutResult) {
    return (
      <div className="max-w-lg mx-auto px-6 py-16">
        <div className="elegant-card p-8 text-center rounded-3xl border border-zinc-800">
          <span className="text-3xl mb-4 block">✨</span>
          <h2 className="text-xl font-heading font-extrabold text-zinc-100 uppercase tracking-wide mb-2">
            Invoice Order Created
          </h2>
          <p className="text-zinc-500 text-[11px] mb-8 max-w-sm mx-auto leading-relaxed font-light">
            Your pending checkout session is registered. Fulfill utilizing actual card details or simulate payment status.
          </p>

          <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl mb-8 text-left text-xs text-zinc-400 flex flex-col gap-2.5">
            <p><strong>Order ID:</strong> {checkoutResult.order_id}</p>
            <p><strong>Invoice Number:</strong> {checkoutResult.order_number}</p>
            <p><strong>Razorpay ID:</strong> {checkoutResult.razorpay_order_id}</p>
            <p className="text-zinc-100 mt-2 font-bold text-sm">Total Due: ₹{checkoutResult.amount.toLocaleString('en-IN')}</p>
          </div>

          {success && <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs mb-6 font-semibold">{success}</div>}
          {error && <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs mb-6 font-semibold">{error}</div>}

          <div className="flex flex-col gap-3">
            <button 
              onClick={handleRealPayment} 
              className="w-full py-3 text-xs font-bold uppercase tracking-wider text-zinc-950 bg-zinc-100 rounded-xl hover:bg-white transition-all cursor-pointer"
              disabled={loading}
            >
              {loading ? 'Opening Gateway...' : 'Pay with Razorpay'}
            </button>
            <div className="flex gap-4 w-full mt-2">
              <button 
                onClick={handleSimulatePayment} 
                className="flex-1 py-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:bg-zinc-900 transition-colors"
                disabled={loading}
              >
                Simulate
              </button>
              <button 
                onClick={() => setCheckoutResult(null)} 
                className="flex-1 py-2.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500 bg-transparent border border-zinc-900 rounded-xl hover:bg-zinc-950 transition-colors"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 font-sans">
      <h2 className="text-2xl font-heading font-extrabold tracking-tight text-zinc-100 uppercase mb-8 pb-4 border-b border-zinc-900">
        Review shopping Cart
      </h2>

      {success && <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs mb-6 font-semibold">{success}</div>}
      {error && <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs mb-6 font-semibold">{error}</div>}

      {cart.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {cart.map((item) => (
              <div key={item.product_id} className="elegant-card p-6 flex flex-row items-center gap-6 rounded-3xl border border-zinc-800 bg-zinc-950/20">
                <div className="flex-grow">
                  <h4 className="text-xs font-bold text-zinc-100 mb-1">{item.name}</h4>
                  <p className="text-xs text-zinc-400 font-bold">
                    ₹{item.price.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-900 p-1 rounded-xl">
                  <button 
                    onClick={() => handleQtyChange(item.product_id, -1)} 
                    className="w-7 h-7 text-xs font-bold bg-zinc-900/50 hover:bg-zinc-850 rounded-lg text-zinc-400 transition-colors"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold text-zinc-200 min-w-[15px] text-center">{item.qty}</span>
                  <button 
                    onClick={() => handleQtyChange(item.product_id, 1)} 
                    className="w-7 h-7 text-xs font-bold bg-zinc-900/50 hover:bg-zinc-850 rounded-lg text-zinc-400 transition-colors"
                  >
                    +
                  </button>
                </div>

                <button 
                  onClick={() => handleRemoveItem(item.product_id)} 
                  className="text-xs font-bold text-rose-400 hover:text-rose-300 px-3 py-1.5 transition-colors border border-transparent hover:border-rose-400/20 rounded-lg hover:bg-rose-500/5"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Pricing calculations & checkout details form */}
          <div className="elegant-card p-6 rounded-3xl border border-zinc-800 bg-zinc-950/20">
            <h3 className="text-xs font-heading font-extrabold uppercase tracking-wider text-zinc-400 mb-4 pb-2 border-b border-zinc-900">
              Pricing Summary
            </h3>
            
            <div className="flex justify-between mb-2 text-xs text-zinc-500">
              <span>Items Subtotal:</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between mb-4 text-xs text-zinc-500">
              <span>GST (18%):</span>
              <span>₹{tax.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between mb-6 text-xs font-extrabold text-zinc-100 border-t border-zinc-900 pt-3 uppercase tracking-wider">
              <span>Total Price:</span>
              <span className="text-zinc-100">₹{total.toLocaleString('en-IN')}</span>
            </div>

            <form onSubmit={handleCheckout} className="flex flex-col gap-4">
              <div className="flex flex-col">
                <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-1.5">Shipping Location</label>
                <input 
                  type="text" 
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500" 
                  placeholder="Address Line, State, Zip" 
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  required 
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-1.5">Billing Address</label>
                <input 
                  type="text" 
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500" 
                  placeholder="Billing address or same as shipping" 
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  required 
                />
              </div>

              <div className="flex flex-col mb-4">
                <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-1.5">Delivery Notes</label>
                <textarea 
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500" 
                  placeholder="Instructions for delivery..." 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="2"
                />
              </div>

              {user.isAuthenticated ? (
                <button 
                  type="submit" 
                  className="w-full py-3 text-xs font-bold uppercase tracking-wider text-zinc-950 bg-zinc-100 rounded-xl hover:bg-white transition-all cursor-pointer"
                  disabled={loading}
                >
                  {loading ? 'Fulfilling...' : 'Proceed to Checkout'}
                </button>
              ) : (
                <button 
                  type="button" 
                  onClick={() => navigate('/login')} 
                  className="w-full py-3 text-xs font-bold uppercase tracking-wider text-zinc-950 bg-zinc-100 rounded-xl hover:bg-white transition-all cursor-pointer"
                >
                  Login to Place Order
                </button>
              )}
            </form>
          </div>
        </div>
      ) : (
        <div className="elegant-card p-12 text-center rounded-3xl border border-zinc-800 max-w-lg mx-auto bg-zinc-950/20">
          <span className="text-3xl mb-3 block">🛍️</span>
          <h3 className="text-sm font-bold text-zinc-300 mb-1">Your cart is currently empty</h3>
          <p className="text-zinc-500 text-xs mb-6 font-light">Explore our hardware components to select items.</p>
          <button 
            onClick={() => navigate('/catalog')} 
            className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 bg-zinc-100 rounded-xl hover:bg-white transition-all"
          >
            Explore Catalog
          </button>
        </div>
      )}
    </div>
  );
};

export default Cart;
