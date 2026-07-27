import React, { useState, useEffect } from 'react';
import api from '../services/api';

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
    <div className="max-w-6xl mx-auto px-6 py-12 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10 gap-4 border-b border-zinc-900 pb-6">
        <div>
          <h2 className="text-2xl font-heading font-extrabold tracking-tight text-zinc-100 uppercase">
            Hardware Component Feed
          </h2>
          <p className="text-zinc-500 text-xs mt-1">Select and filter hardware blocks based on configurations.</p>
        </div>
        <span className="text-xs font-bold text-zinc-400 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full">
          {products.length} Products
        </span>
      </div>

      {addedMessage && (
        <div className="fixed bottom-6 right-6 z-50 elegant-card border-zinc-700 bg-zinc-950 text-zinc-100 px-6 py-4 rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.8)] flex items-center gap-3">
          <span className="text-base">🛒</span>
          <span className="text-xs font-bold tracking-wide">{addedMessage}</span>
        </div>
      )}

      {/* Filters Form Block */}
      <div className="elegant-card p-6 mb-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 items-end rounded-2xl border border-zinc-800/80 bg-zinc-950/20">
        <div className="flex flex-col">
          <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-2">
            Search Keyword
          </label>
          <input 
            type="text" 
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500 transition-all duration-300" 
            placeholder="Search processors, boards, memory..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-col">
          <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-2">
            Category
          </label>
          <select 
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-400 focus:outline-none focus:border-zinc-500 transition-all duration-300"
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
          <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-2">
            Brand
          </label>
          <select 
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-400 focus:outline-none focus:border-zinc-500 transition-all duration-300"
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
          <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-2">
            Sort Order
          </label>
          <select 
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-400 focus:outline-none focus:border-zinc-500 transition-all duration-300"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest Arrival</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1,2,3,4].map((i) => (
            <div key={i} className="elegant-card p-5 h-80 rounded-3xl animate-pulse bg-zinc-950 border-zinc-900"></div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="elegant-card elegant-card-hover p-5 rounded-3xl flex flex-col border border-zinc-800/80 bg-zinc-950/20">
              {product.image_url ? (
                <div className="overflow-hidden rounded-2xl mb-4 h-44 bg-zinc-950 border border-zinc-900">
                  <img 
                    src={product.image_url} 
                    alt={product.name} 
                    className="w-full h-full object-cover bg-zinc-950" 
                  />
                </div>
              ) : (
                <div className="w-full h-44 bg-zinc-950 border border-zinc-900 rounded-2xl mb-4 flex items-center justify-center text-[10px] text-zinc-600 uppercase font-bold tracking-wider">
                  No Image Available
                </div>
              )}
              
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-full">
                  {product.brand_name}
                </span>
                <span className="text-[10px] text-zinc-500">SKU: {product.sku}</span>
              </div>

              <h3 className="text-xs font-heading font-bold text-zinc-100 mb-2 leading-snug line-clamp-2 min-h-[2rem]">
                {product.name}
              </h3>
              
              <p className="text-zinc-500 text-[11px] line-clamp-2 mb-6 leading-relaxed font-light">
                {product.description}
              </p>

              <div className="flex items-center justify-between mt-auto pt-3 border-t border-zinc-900">
                <div className="text-sm font-heading font-extrabold text-zinc-100">
                  ₹{parseFloat(product.retail_price).toLocaleString('en-IN')}
                </div>
                
                {(() => {
                  const cartItem = cart.find(item => item.product_id === product.id);
                  const currentQty = cartItem ? cartItem.qty : 0;
                  
                  if (currentQty === 0) {
                    return (
                      <button 
                        onClick={() => handleUpdateQty(product, 1)}
                        className="px-4 py-2 text-[10px] uppercase font-bold tracking-wider text-zinc-950 bg-zinc-100 rounded-xl hover:bg-white transition-all duration-300 cursor-pointer"
                      >
                        Add to Cart
                      </button>
                    );
                  }
                  
                  return (
                    <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
                      <button 
                        onClick={() => handleUpdateQty(product, -1)}
                        className="w-7 h-7 text-xs font-extrabold bg-zinc-950 hover:bg-zinc-850 rounded-lg text-zinc-400 transition-colors"
                      >
                        -
                      </button>
                      <span className="text-xs font-bold text-zinc-200 min-w-[16px] text-center">{currentQty}</span>
                      <button 
                        onClick={() => handleUpdateQty(product, 1)}
                        className="w-7 h-7 text-xs font-extrabold bg-zinc-950 hover:bg-zinc-850 rounded-lg text-zinc-400 transition-colors"
                      >
                        +
                      </button>
                    </div>
                  );
                })()}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="elegant-card p-12 text-center rounded-3xl border border-zinc-800">
          <h3 className="text-sm font-bold text-zinc-300 mb-1">No components match search filters</h3>
          <p className="text-zinc-500 text-xs font-light">Try selecting alternative categories or clearing inputs.</p>
        </div>
      )}
    </div>
  );
};

export default Catalog;
