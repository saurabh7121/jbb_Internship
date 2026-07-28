import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { Zap, Shield, Truck, Headphones } from 'lucide-react';

const Home = () => {
  const [banners, setBanners] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleBanners, setVisibleBanners] = useState(new Set());
  const [visibleBlogs, setVisibleBlogs] = useState(new Set());
  const bannerRefs = useRef([]);
  const blogRefs = useRef([]);

  useEffect(() => {
    const fetchCmsData = async () => {
      try {
        const [bannersRes, blogsRes] = await Promise.all([
          api.get('/banners'),
          api.get('/blogs')
        ]);
        setBanners(bannersRes.data.data.banners || []);
        setBlogs(blogsRes.data.data.blogs || []);
      } catch (err) {
        console.error('Error fetching CMS data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCmsData();
  }, []);

  // IntersectionObserver for staggered scroll-reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.dataset.revealId;
            const type = entry.target.dataset.revealType;
            if (type === 'banner') {
              setVisibleBanners(prev => new Set(prev).add(id));
            } else if (type === 'blog') {
              setVisibleBlogs(prev => new Set(prev).add(id));
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    bannerRefs.current.forEach(ref => ref && observer.observe(ref));
    blogRefs.current.forEach(ref => ref && observer.observe(ref));

    return () => observer.disconnect();
  }, [banners, blogs]);

  const features = [
    { icon: Zap, label: 'High Performance', desc: 'Benchmarked & verified' },
    { icon: Shield, label: 'Genuine Products', desc: 'Authorized dealer' },
    { icon: Truck, label: 'Fast Shipping', desc: 'Pan-India delivery' },
    { icon: Headphones, label: '24/7 Support', desc: 'Expert assistance' },
  ];

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-24">
        <div className="flex flex-col items-center gap-6">
          <div className="shimmer-loading h-5 w-40"></div>
          <div className="shimmer-loading h-16 w-full max-w-xl"></div>
          <div className="shimmer-loading h-4 w-80 mt-4"></div>
          <div className="flex gap-4 mt-6">
            <div className="shimmer-loading h-12 w-40 rounded-2xl"></div>
            <div className="shimmer-loading h-12 w-40 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 md:py-12 font-sans">

      {/* ═══════ HERO SECTION ═══════ */}
      <section className="relative text-center py-16 sm:py-24 mb-8 overflow-hidden">
        {/* Decorative gradient orbs */}
        <div className="orb-violet -top-20 -left-40 animate-float opacity-60"></div>
        <div className="orb-cyan -bottom-20 -right-32 animate-float opacity-40" style={{ animationDelay: '3s' }}></div>

        <div className="relative z-10">
          <span className="inline-block text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-brand-violet font-bold mb-5 animate-reveal-text">
            Elite Hardware Aggregator
          </span>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-heading font-extrabold tracking-tighter mb-6 uppercase leading-[0.95]">
            <span className="block gradient-heading animate-reveal-text" style={{ animationDelay: '0.1s' }}>
              Engineered for
            </span>
            <span className="block gradient-heading animate-reveal-text" style={{ animationDelay: '0.25s' }}>
              High Performance
            </span>
          </h1>

          <p className="text-zinc-400 text-xs sm:text-sm max-w-xl mx-auto mb-10 leading-relaxed font-light animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            Curating premium silicon processors, custom gaming GPU units, and high-frequency cooling blocks for retail rigs and enterprise wholesale grids.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 animate-fade-in-up" style={{ animationDelay: '0.55s' }}>
            <Link
              to="/catalog"
              className="button-primary px-7 py-3 text-xs uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2"
            >
              Explore Catalog
              <span className="text-[10px]">→</span>
            </Link>
            <Link
              to="/rfq"
              className="button-outline px-7 py-3 text-xs uppercase tracking-wider rounded-xl inline-flex items-center justify-center"
            >
              B2B Bulk Quotes
            </Link>
          </div>
        </div>

        {/* Fade-out border */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"></div>
      </section>

      {/* ═══════ FEATURES STRIP ═══════ */}
      <section className="mb-16 animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {features.map((feat, i) => (
            <div
              key={feat.label}
              className="elegant-card p-4 md:p-5 rounded-2xl flex items-center gap-3 border border-white/[0.04] hover:border-brand-violet/20 transition-all duration-300 group"
            >
              <div className="p-2 rounded-xl bg-brand-violet/[0.08] group-hover:bg-brand-violet/[0.15] transition-all duration-300">
                <feat.icon size={16} className="text-brand-violet" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-zinc-200">{feat.label}</p>
                <p className="text-[10px] text-zinc-500 font-light">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════ BANNER PROMOTIONS ═══════ */}
      {banners.length > 0 && (
        <section className="mb-16 md:mb-20">
          {banners.map((banner, idx) => (
            <div
              key={banner.id}
              ref={el => bannerRefs.current[idx] = el}
              data-reveal-id={String(banner.id)}
              data-reveal-type="banner"
              className={`elegant-card p-8 md:p-14 mb-6 flex flex-col justify-center relative overflow-hidden rounded-3xl border border-white/[0.06] group transition-all duration-700 ${
                visibleBanners.has(String(banner.id))
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-8'
              }`}
              style={{
                backgroundImage: `linear-gradient(to right, rgba(10, 10, 15, 0.97) 35%, rgba(10, 10, 15, 0.4)), url(${banner.image_url})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                transitionDelay: `${idx * 150}ms`
              }}
            >
              <div className="relative z-10 max-w-lg">
                <span className="inline-block text-[9px] uppercase tracking-[0.15em] text-brand-violet font-bold mb-3 px-3 py-1 bg-brand-violet/[0.08] rounded-full">
                  Limited Opportunity
                </span>
                <h2 className="text-2xl sm:text-3xl font-heading font-extrabold uppercase text-zinc-100 tracking-tight mb-3 leading-tight">
                  {banner.title}
                </h2>
                <p className="text-zinc-400 text-xs mb-6 leading-relaxed max-w-md">
                  {banner.subtitle}
                </p>
                {banner.link_url && (
                  <Link
                    to={banner.link_url}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-100 hover:text-brand-violet transition-colors duration-300 group/link"
                  >
                    View Specifications
                    <span className="group-hover/link:translate-x-1 group-hover/link:-translate-y-0.5 transition-transform duration-300">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>
                    </span>
                  </Link>
                )}
              </div>

              {/* Hover glow overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-brand-violet/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
            </div>
          ))}
        </section>
      )}

      {/* ═══════ TECH PUBLICATIONS & BLOGS ═══════ */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-10 pb-4 relative">
          <div>
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-zinc-100 tracking-tight">
              Tech Publications & Releases
            </h2>
            <p className="text-zinc-500 text-[11px] mt-1">Industry reviews and component analyses</p>
          </div>
          <span className="hidden sm:block text-[10px] uppercase tracking-wider text-zinc-600 font-semibold bg-white/[0.03] px-3 py-1.5 rounded-full border border-white/[0.04]">
            Latest
          </span>
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-white/[0.06] via-white/[0.03] to-transparent"></div>
        </div>

        {blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog, idx) => (
              <article
                key={blog.id}
                ref={el => blogRefs.current[idx] = el}
                data-reveal-id={String(blog.id)}
                data-reveal-type="blog"
                className={`group elegant-card elegant-card-hover p-5 rounded-2xl flex flex-col border border-white/[0.05] transition-all duration-700 ${
                  visibleBlogs.has(String(blog.id))
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: `${idx * 120}ms` }}
              >
                {blog.featured_image && (
                  <div className="overflow-hidden rounded-xl mb-4 h-44 bg-[#0d0d14] border border-white/[0.04]">
                    <img
                      src={blog.featured_image}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2 text-[10px] text-zinc-500 mb-2.5">
                  <span className="font-semibold text-zinc-400">{blog.first_name} {blog.last_name}</span>
                  <span className="text-zinc-700">&bull;</span>
                  <span>{new Date(blog.created_at).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}</span>
                </div>

                <h3 className="text-sm font-heading font-bold text-zinc-200 group-hover:text-white transition-colors duration-300 mb-3 leading-snug">
                  {blog.title}
                </h3>

                <p className="text-zinc-500 text-[11px] line-clamp-3 mb-5 leading-relaxed font-light flex-grow">
                  Explore full benchmark scores, motherboard compatibility criteria, and vendor supply limits for this component release.
                </p>

                <Link
                  to={`/blogs/${blog.slug}`}
                  className="mt-auto py-2.5 text-[10px] font-bold text-center text-zinc-300 bg-white/[0.03] border border-white/[0.06] rounded-xl hover:bg-white hover:text-[#0a0a0f] hover:border-white transition-all duration-300 uppercase tracking-wider"
                >
                  Read Review
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="elegant-card p-12 text-center text-zinc-500 rounded-2xl">
            <p className="text-xs">No media feeds indexed.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
