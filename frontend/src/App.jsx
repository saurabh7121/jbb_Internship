import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  Home as HomeIcon,
  LayoutGrid as GridIcon,
  Briefcase as BriefcaseIcon,
  ShoppingCart as ShoppingCartIcon,
  Cpu as CpuIcon,
  Shield as ShieldIcon,
  Mail as MailIcon,
  ArrowUpRight as ArrowUpRightIcon,
} from 'lucide-react';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Catalog from './pages/Catalog';
import Cart from './pages/Cart';
import Rfq from './pages/Rfq';
import BlogDetail from './pages/BlogDetail';
import AdminDashboard from './pages/AdminDashboard';

// Subcomponent: Navbar
const NavigationBar = () => {
  const { user, logout } = useAuth();
  const [cartTrigger, setCartTrigger] = React.useState(0);
  const [scrolled, setScrolled] = React.useState(false);
  const [prevCount, setPrevCount] = React.useState(0);
  const [badgeBounce, setBadgeBounce] = React.useState(false);

  React.useEffect(() => {
    const handleUpdate = () => setCartTrigger(prev => prev + 1);
    window.addEventListener('cart-updated', handleUpdate);
    return () => window.removeEventListener('cart-updated', handleUpdate);
  }, []);

  // Scroll-reactive navbar
  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getCartCount = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      return cart.reduce((acc, item) => acc + item.qty, 0);
    } catch {
      return 0;
    }
  };

  // Badge bounce animation on cart count change
  React.useEffect(() => {
    const newCount = getCartCount();
    if (newCount !== prevCount && newCount > 0) {
      setBadgeBounce(true);
      setTimeout(() => setBadgeBounce(false), 400);
    }
    setPrevCount(newCount);
  }, [cartTrigger]);

  const cartCount = getCartCount();

  const navLinkClass = ({ isActive }) =>
    `relative text-[11px] font-semibold uppercase tracking-[0.08em] transition-all duration-300 py-1 ${
      isActive
        ? 'text-white after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-brand-violet after:rounded-full'
        : 'text-zinc-500 hover:text-zinc-200'
    }`;

  return (
    <>
      {/* Top Floating Header */}
      <header className={`sticky top-0 z-50 w-full px-4 sm:px-6 py-3 flex justify-center transition-all duration-500 ${scrolled ? 'py-2' : 'py-3'}`}>
        <div className={`w-full max-w-5xl px-5 sm:px-8 py-2.5 flex items-center justify-between rounded-2xl transition-all duration-500 border ${
          scrolled 
            ? 'bg-[#0c0a09]/90 backdrop-blur-2xl border-white/[0.06] shadow-[0_8px_40px_rgba(0,0,0,0.6)]' 
            : 'bg-[#0c0a09]/40 backdrop-blur-xl border-white/[0.04] shadow-[0_4px_24px_rgba(0,0,0,0.3)]'
        }`}>

          <Link to="/" className="flex items-center gap-2 group transition-all duration-300">
            <div className="relative">
              <CpuIcon size={18} className="text-brand-violet transition-all duration-500 group-hover:text-brand-violet-light group-hover:drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
            </div>
            <span className="hidden sm:inline text-sm font-heading font-bold tracking-wide text-stone-100 group-hover:text-white transition-colors duration-300">
              SILICON NEXUS
            </span>
            <span className="sm:hidden text-sm font-heading font-bold tracking-wide text-stone-100">
              SN
            </span>
          </Link>

          {/* Desktop Nav Links (hidden on mobile) */}
          <nav className="hidden md:flex items-center gap-7">
            <NavLink to="/catalog" className={navLinkClass}>
              Catalog
            </NavLink>
            <NavLink to="/rfq" className={navLinkClass}>
              Wholesale
            </NavLink>
            <NavLink to="/cart" className={({ isActive }) =>
              `relative text-[11px] font-semibold uppercase tracking-[0.08em] transition-all duration-300 py-1 ${
                isActive
                  ? 'text-white after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-brand-violet after:rounded-full'
                  : 'text-zinc-500 hover:text-zinc-200'
              }`
            }>
              Cart
              {cartCount > 0 && (
                <span className={`absolute -top-2.5 -right-5 bg-brand-violet text-white text-[8px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow-[0_0_12px_rgba(249,115,22,0.4)] ${badgeBounce ? 'animate-bounce-badge' : ''}`}>
                  {cartCount}
                </span>
              )}
            </NavLink>
            {user.isAuthenticated && user.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {user.isAuthenticated ? (
              <>
                <div className="hidden sm:flex flex-col items-end text-right">
                  <span className="text-[11px] text-stone-300 font-medium">{user.email}</span>
                  <span className="text-[9px] uppercase tracking-wider text-brand-violet font-bold">{user.role}</span>
                </div>
                <button
                  onClick={logout}
                  className="px-4 py-1.5 text-[10px] uppercase tracking-wider font-bold text-stone-400 bg-white/[0.04] border border-white/[0.08] rounded-xl hover:bg-white/[0.08] hover:text-stone-200 hover:border-white/[0.12] transition-all duration-300 cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="button-primary px-5 py-1.5 text-[10px] uppercase tracking-wider font-bold rounded-xl transition-all duration-300"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Navigation (visible under md breakpoint) */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 md:hidden flex items-center justify-around py-3 px-4 glass-card rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.7)] animate-fade-in-up">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1.5 text-[8px] uppercase font-bold tracking-widest transition-all duration-300 relative ${isActive ? 'text-white' : 'text-zinc-500'}`
          }
        >
          {({ isActive }) => (
            <>
              <HomeIcon size={16} />
              <span>Home</span>
              {isActive && <span className="absolute -bottom-1.5 w-1 h-1 rounded-full bg-brand-violet shadow-[0_0_6px_rgba(139,92,246,0.6)]"></span>}
            </>
          )}
        </NavLink>

        <NavLink
          to="/catalog"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1.5 text-[8px] uppercase font-bold tracking-widest transition-all duration-300 relative ${isActive ? 'text-white' : 'text-zinc-500'}`
          }
        >
          {({ isActive }) => (
            <>
              <GridIcon size={16} />
              <span>Catalog</span>
              {isActive && <span className="absolute -bottom-1.5 w-1 h-1 rounded-full bg-brand-violet shadow-[0_0_6px_rgba(139,92,246,0.6)]"></span>}
            </>
          )}
        </NavLink>

        <NavLink
          to="/rfq"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1.5 text-[8px] uppercase font-bold tracking-widest transition-all duration-300 relative ${isActive ? 'text-white' : 'text-zinc-500'}`
          }
        >
          {({ isActive }) => (
            <>
              <BriefcaseIcon size={16} />
              <span>B2B</span>
              {isActive && <span className="absolute -bottom-1.5 w-1 h-1 rounded-full bg-brand-violet shadow-[0_0_6px_rgba(139,92,246,0.6)]"></span>}
            </>
          )}
        </NavLink>

        <NavLink
          to="/cart"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1.5 text-[8px] uppercase font-bold tracking-widest transition-all duration-300 relative ${isActive ? 'text-white' : 'text-zinc-500'}`
          }
        >
          {({ isActive }) => (
            <>
              <ShoppingCartIcon size={16} />
              <span>Cart</span>
              {isActive && <span className="absolute -bottom-1.5 w-1 h-1 rounded-full bg-brand-violet shadow-[0_0_6px_rgba(139,92,246,0.6)]"></span>}
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-brand-violet text-white text-[7px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-0.5 shadow-[0_0_8px_rgba(139,92,246,0.4)]">
                  {cartCount}
                </span>
              )}
            </>
          )}
        </NavLink>
      </nav>
    </>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="border-t border-white/[0.04] mt-16">
      <div className="max-w-6xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8 mb-12">
          {/* Brand Column */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4 group">
              <CpuIcon size={20} className="text-brand-violet group-hover:drop-shadow-[0_0_8px_rgba(139,92,246,0.5)] transition-all" />
              <span className="font-heading font-bold text-lg text-white tracking-wide">SILICON NEXUS</span>
            </Link>
            <p className="text-zinc-500 text-xs leading-relaxed max-w-xs">
              Curating premium silicon processors, custom gaming GPUs, and high-frequency components for retail and enterprise.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-400 mb-4">Shop</h4>
            <ul className="space-y-2.5">
              <li><Link to="/catalog" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors duration-300">All Products</Link></li>
              <li><Link to="/catalog" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors duration-300">Graphics Cards</Link></li>
              <li><Link to="/catalog" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors duration-300">Processors</Link></li>
              <li><Link to="/catalog" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors duration-300">Memory & RAM</Link></li>
            </ul>
          </div>

          {/* Business */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-400 mb-4">Business</h4>
            <ul className="space-y-2.5">
              <li><Link to="/rfq" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors duration-300">Wholesale Portal</Link></li>
              <li><Link to="/rfq" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors duration-300">Bulk Pricing</Link></li>
              <li><Link to="/register" className="text-xs text-zinc-500 hover:text-zinc-200 transition-colors duration-300">Dealer Registration</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-400 mb-4">Contact</h4>
            <ul className="space-y-2.5">
              <li className="flex items-center gap-2 text-xs text-zinc-500">
                <MailIcon size={12} className="text-brand-violet" />
                sales@siliconsexus.io
              </li>
              <li className="flex items-center gap-2 text-xs text-zinc-500">
                <ShieldIcon size={12} className="text-brand-violet" />
                Secure Payments via Razorpay
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/[0.04] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-zinc-600">
            © {new Date().getFullYear()} Silicon Nexus. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-[10px] text-zinc-600 uppercase tracking-wider">Built with React + Vite</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Page transition wrapper
const PageTransition = ({ children }) => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-fade-in-up">
      {children}
    </div>
  );
};

function AppContent() {
  return (
    <Router>
      <NavigationBar />
      {/* Spacer to prevent mobile content from getting cut off by bottom nav */}
      <main className="min-h-[calc(100vh-88px)] pb-24 md:pb-6">
        <PageTransition>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/rfq" element={<Rfq />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/blogs/:slug" element={<BlogDetail />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </PageTransition>
      </main>
      <Footer />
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
