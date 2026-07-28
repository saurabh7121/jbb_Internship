import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Search, SlidersHorizontal, ShoppingCart, Plus, Minus, Package } from 'lucide-react';

const Catalog = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [sort, setSort] = useState('newest');
  
  const [loading, setLoading] = useState(true);
  const [addedMessage, setAddedMessage] = useState('');

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(savedCart);
  }, []);

  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const [prodRes] = await Promise.all([
          api.get('/products', {
            params: {
              search: search || undefined,
              category_id: categoryFilter || undefined,
              brand_id: brandFilter || undefined,
              sort: sort || undefined
            }
          })
        ]);
        setProducts(prodRes.data.data.products || []);
      } catch (err) {
        console.error('Error fetching catalog products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFilterData();
  }, [search, categoryFilter, brandFilter, sort]);

  const handleUpdateQty = (product, delta) => {
    const currentCartRaw = localStorage.getItem('cart') || '[]';
    let updatedCart = JSON.parse(currentCartRaw);

    const existingIndex = updatedCart.findIndex((item) => item.product_id === product.id);
    if (existingIndex !== -1) {
      const newQty = updatedCart[existingIndex].qty + delta;
      if (newQty > 0) {
        updatedCart[existingIndex].qty = newQty;
      } else {
        updatedCart = updatedCart.filter((item) => item.product_id !== product.id);
      }
    } else if (delta > 0) {
      updatedCart.push({
        product_id: product.id,
        name: product.name,
        price: parseFloat(product.retail_price),
        image_url: product.image_url,
        qty: 1
      });
    }

    localStorage.setItem('cart', JSON.stringify(updatedCart));
    setCart(updatedCart);
    window.dispatchEvent(new Event('cart-updated'));

    if (delta > 0 && existingIndex === -1) {
      setAddedMessage(`Successfully added '${product.name}' to cart!`);
      setTimeout(() => setAddedMessage(''), 2500);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 md:py-12 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4 pb-6 relative">
        <div className="animate-fade-in-up">
          <h2 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-zinc-100">
            Hardware Catalog
          </h2>
          <p className="text-zinc-500 text-xs mt-1.5">Select and filter hardware blocks based on configurations.</p>
        </div>
        <span className="text-xs font-semibold text-zinc-400 bg-white/[0.04] border border-white/[0.06] px-4 py-1.5 rounded-full animate-fade-in">
          {products.length} Products
        </span>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-white/[0.06] via-white/[0.03] to-transparent"></div>
      </div>

      {/* Toast Notification */}
      {addedMessage && (
        <div className="fixed bottom-24 md:bottom-8 right-6 z-50 elegant-card border-brand-violet/20 bg-[#0d0d14]/95 text-zinc-100 px-5 py-4 rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.7)] flex items-center gap-3 animate-toast max-w-sm">
          <div className="p-1.5 rounded-lg bg-brand-violet/10">
            <ShoppingCart size={14} className="text-brand-violet" />
          </div>
          <span className="text-xs font-semibold">{addedMessage}</span>
          {/* Auto-dismiss progress bar */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] rounded-b-2xl overflow-hidden">
            <div className="h-full bg-brand-violet/40" style={{ animation: 'progressShrink 2.5s linear forwards' }}></div>
          </div>
        </div>
      )}

      {/* Filters Form Block */}
      <div className="elegant-card p-5 md:p-6 mb-10 rounded-2xl border border-white/[0.05] animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal size={14} className="text-brand-violet" />
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-zinc-400">Filters</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex flex-col">
            <label className="label-field">Search Keyword</label>
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
              <input 
                type="text" 
                className="input-field !pl-9" 
                placeholder="Processors, boards, memory..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col">
            <label className="label-field">Category</label>
            <select 
              className="select-field"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="1">Graphics Cards (GPUs)</option>
              <option value="2">Processors (CPUs)</option>
              <option value="3">RAM (Memory)</option>
              <option value="4">Motherboards</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="label-field">Brand</label>
            <select 
              className="select-field"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            >
              <option value="">All Brands</option>
              <option value="1">ASUS</option>
              <option value="2">Intel</option>
              <option value="3">Corsair</option>
              <option value="4">MSI</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="label-field">Sort Order</label>
            <select 
              className="select-field"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Newest Arrival</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1,2,3,4,5,6,7,8].map((i) => (
            <div key={i} className="rounded-2xl overflow-hidden" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="shimmer-loading h-44 w-full"></div>
              <div className="p-5 space-y-3 bg-[#10101a]/50 border border-white/[0.04] border-t-0 rounded-b-2xl">
                <div className="shimmer-loading h-3 w-20 rounded-md"></div>
                <div className="shimmer-loading h-4 w-full rounded-md"></div>
                <div className="shimmer-loading h-3 w-3/4 rounded-md"></div>
                <div className="flex justify-between items-center pt-3">
                  <div className="shimmer-loading h-5 w-16 rounded-md"></div>
                  <div className="shimmer-loading h-9 w-24 rounded-xl"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((product, idx) => (
            <div 
              key={product.id} 
              className="elegant-card elegant-card-hover p-4 rounded-2xl flex flex-col border border-white/[0.05] animate-fade-in-up group"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              {product.image_url ? (
                <div className="overflow-hidden rounded-xl mb-4 h-44 bg-[#0d0d14] border border-white/[0.04]">
                  <img 
                    src={product.image_url} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                  />
                </div>
              ) : (
                <div className="w-full h-44 bg-[#0d0d14] border border-white/[0.04] rounded-xl mb-4 flex items-center justify-center">
                  <Package size={24} className="text-zinc-700" />
                </div>
              )}
              
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="badge-neutral">
                  {product.brand_name}
                </span>
                <span className="text-[10px] text-zinc-600 font-mono">SKU: {product.sku}</span>
              </div>

              <h3 className="text-[13px] font-heading font-bold text-zinc-100 mb-1.5 leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-white transition-colors">
                {product.name}
              </h3>
              
              <p className="text-zinc-500 text-[11px] line-clamp-2 mb-5 leading-relaxed font-light flex-grow">
                {product.description}
              </p>

              <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/[0.04]">
                <div className="text-base font-heading font-extrabold text-white">
                  ₹{parseFloat(product.retail_price).toLocaleString('en-IN')}
                </div>
                
                {(() => {
                  const cartItem = cart.find(item => item.product_id === product.id);
                  const currentQty = cartItem ? cartItem.qty : 0;
                  
                  if (currentQty === 0) {
                    return (
                      <button 
                        onClick={() => handleUpdateQty(product, 1)}
                        className="button-primary px-4 py-2 text-[10px] uppercase tracking-wider rounded-xl cursor-pointer flex items-center gap-1.5"
                      >
                        <Plus size={12} />
                        Add
                      </button>
                    );
                  }
                  
                  return (
                    <div className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.06] p-1 rounded-xl">
                      <button 
                        onClick={() => handleUpdateQty(product, -1)}
                        className="w-7 h-7 text-xs flex items-center justify-center font-bold bg-white/[0.04] hover:bg-white/[0.08] rounded-lg text-zinc-300 transition-all cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-bold text-zinc-100 min-w-[20px] text-center">{currentQty}</span>
                      <button 
                        onClick={() => handleUpdateQty(product, 1)}
                        className="w-7 h-7 text-xs flex items-center justify-center font-bold bg-white/[0.04] hover:bg-white/[0.08] rounded-lg text-zinc-300 transition-all cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  );
                })()}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="elegant-card p-12 text-center rounded-2xl border border-white/[0.05] animate-fade-in-up">
          <Package size={32} className="text-zinc-700 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-zinc-300 mb-1">No components match search filters</h3>
          <p className="text-zinc-500 text-xs font-light">Try selecting alternative categories or clearing inputs.</p>
        </div>
      )}
    </div>
  );
};

export default Catalog;
