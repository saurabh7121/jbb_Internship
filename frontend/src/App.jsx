import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  Home as HomeIcon,
  LayoutGrid as GridIcon,
  Briefcase as BriefcaseIcon,
  ShoppingCart as ShoppingCartIcon,
  Cpu as CpuIcon
} from 'lucide-react';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Catalog from './pages/Catalog';
import Cart from './pages/Cart';
import Rfq from './pages/Rfq';
import BlogDetail from './pages/BlogDetail';

// Subcomponent: Navbar
const NavigationBar = () => {
  const { user, logout } = useAuth();
  const [cartTrigger, setCartTrigger] = React.useState(0);

  React.useEffect(() => {
    const handleUpdate = () => setCartTrigger(prev => prev + 1);
    window.addEventListener('cart-updated', handleUpdate);
    return () => window.removeEventListener('cart-updated', handleUpdate);
  }, []);

  const getCartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      return cart.reduce((acc, item) => acc + item.qty, 0);
    } catch {
      return 0;
    }
  };

  return (
    <>
      {/* Top Floating Header */}
      <header className="sticky top-0 z-50 w-full px-4 sm:px-6 py-4 flex justify-center">
        <div className="w-full max-w-5xl elegant-card bg-zinc-950/50 backdrop-blur-xl px-5 sm:px-8 py-3 flex items-center justify-between rounded-full border border-zinc-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.4)]">

          <Link to="/" className="flex items-center gap-1.5 text-xs sm:text-sm font-heading font-extrabold tracking-wider text-zinc-100 hover:text-white transition-colors">
            <CpuIcon size={16} className="text-purple-400 animate-pulse" />
            <span className="hidden sm:inline">E-COMMERCE</span>
            <span className="sm:hidden">JBB</span>
          </Link>

          {/* Desktop Nav Links (hidden on mobile) */}
          <nav className="hidden md:flex items-center gap-6">
            <NavLink
              to="/catalog"
              className={({ isActive }) =>
                `text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 ${isActive ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'}`
              }
            >
              Catalog
            </NavLink>
            <NavLink
              to="/rfq"
              className={({ isActive }) =>
                `text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 ${isActive ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'}`
              }
            >
              Wholesale
            </NavLink>
            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 relative ${isActive ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'}`
              }
            >
              Cart
              {getCartCount() > 0 && (
                <span className="absolute -top-2 -right-4 bg-zinc-100 text-zinc-950 text-[8px] font-bold rounded-full px-1.5 py-0.2 border border-zinc-950">
                  {getCartCount()}
                </span>
              )}
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            {user.isAuthenticated ? (
              <>
                <div className="hidden sm:flex flex-col items-end text-right">
                  <span className="text-[10px] text-zinc-300 font-bold">{user.email}</span>
                  <span className="text-[8px] uppercase tracking-wider text-purple-400 font-extrabold">{user.role}</span>
                </div>
                <button
                  onClick={logout}
                  className="px-3.5 py-1.5 text-[9px] uppercase tracking-wider font-extrabold text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-full hover:bg-zinc-800 hover:text-zinc-200 transition-all duration-300"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="px-4 py-1.5 text-[9px] uppercase tracking-wider font-extrabold text-zinc-950 bg-zinc-100 rounded-full hover:bg-white transition-all duration-300"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Navigation (visible under md breakpoint) */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 md:hidden flex items-center justify-around py-3.5 px-6 elegant-card bg-zinc-950/70 backdrop-blur-xl rounded-full border border-zinc-800 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[8px] uppercase font-bold tracking-widest transition-colors duration-300 ${isActive ? 'text-zinc-100 font-extrabold' : 'text-zinc-500'}`
          }
        >
          <HomeIcon size={14} />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/catalog"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[8px] uppercase font-bold tracking-widest transition-colors duration-300 ${isActive ? 'text-zinc-100 font-extrabold' : 'text-zinc-500'}`
          }
        >
          <GridIcon size={14} />
          <span>Catalog</span>
        </NavLink>

        <NavLink
          to="/rfq"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[8px] uppercase font-bold tracking-widest transition-colors duration-300 ${isActive ? 'text-zinc-100 font-extrabold' : 'text-zinc-500'}`
          }
        >
          <BriefcaseIcon size={14} />
          <span>B2B</span>
        </NavLink>

        <NavLink
          to="/cart"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 text-[8px] uppercase font-bold tracking-widest transition-colors duration-300 relative ${isActive ? 'text-zinc-100 font-extrabold' : 'text-zinc-500'}`
          }
        >
          <ShoppingCartIcon size={14} />
          <span>Cart</span>
          {getCartCount() > 0 && (
            <span className="absolute -top-1.5 -right-2.5 bg-zinc-100 text-zinc-950 text-[8px] font-bold rounded-full px-1.5 py-0.2 border border-zinc-950">
              {getCartCount()}
            </span>
          )}
        </NavLink>
      </nav>
    </>
  );
};

function AppContent() {
  return (
    <Router>
      <NavigationBar />
      {/* Spacer to prevent mobile content from getting cut off by bottom nav */}
      <main className="min-h-[calc(100vh-88px)] pb-20 md:pb-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/rfq" element={<Rfq />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/blogs/:slug" element={<BlogDetail />} />
        </Routes>
      </main>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
