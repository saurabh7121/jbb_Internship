import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';

const Home = () => {
  const [banners, setBanners] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-24 text-center text-zinc-500 font-sans">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="h-6 w-32 bg-zinc-800 rounded-md"></div>
          <div className="h-12 w-96 bg-zinc-800 rounded-md"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 font-sans">
      {/* Dynamic Minimalist Hero Section */}
      <section className="text-center py-20 mb-8 border-b border-zinc-900">
        <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-extrabold mb-4 block">
          Elite Hardware Aggregator
        </span>
        <h1 className="text-4xl sm:text-7xl font-heading font-extrabold tracking-tighter mb-6 uppercase leading-none bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
          Engineered for <br/> High Performance
        </h1>
        <p className="text-zinc-400 text-xs sm:text-sm max-w-2xl mx-auto mb-10 leading-relaxed font-light">
          Curating premium silicon processors, custom gaming GPU units, and high-frequency cooling blocks for retail rigs and enterprise wholesale grids.
        </p>
        <div className="flex justify-center gap-4">
          <Link 
            to="/catalog" 
            className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-zinc-950 bg-zinc-100 rounded-full hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.15)] transition-all duration-300"
          >
            Explore Catalog
          </Link>
          <Link 
            to="/rfq" 
            className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-zinc-400 border border-zinc-800 rounded-full hover:border-zinc-700 hover:text-zinc-200 transition-all duration-300"
          >
            B2B Bulk Quotes
          </Link>
        </div>
      </section>

      {/* Banner Promotions Banner */}
      {banners.length > 0 && (
        <section className="mb-20">
          {banners.map((banner) => (
            <div 
              key={banner.id} 
              className="elegant-card p-10 md:p-14 mb-8 flex flex-col justify-center relative overflow-hidden rounded-3xl border border-zinc-800"
              style={{
                backgroundImage: `linear-gradient(to right, rgba(9, 9, 11, 0.95) 40%, rgba(9, 9, 11, 0.5)), url(${banner.image_url})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="relative z-10 max-w-lg">
                <span className="text-[9px] uppercase tracking-wider text-purple-400 font-extrabold mb-2 block">
                  Limited Opportunity
                </span>
                <h2 className="text-2xl sm:text-3xl font-heading font-extrabold uppercase text-zinc-100 tracking-tight mb-2">
                  {banner.title}
                </h2>
                <p className="text-zinc-400 text-xs mb-6 leading-relaxed">
                  {banner.subtitle}
                </p>
                {banner.link_url && (
                  <Link 
                    to={banner.link_url} 
                    className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-zinc-100 hover:text-white group"
                  >
                    View Specifications <span className="group-hover:translate-x-1 transition-transform ml-1">→</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Tech news articles section */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-10 border-b border-zinc-900 pb-4">
          <h2 className="text-xl font-heading font-bold text-zinc-100 uppercase tracking-wider">
            Tech publications & Releases
          </h2>
          <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">
            Industry reviews
          </span>
        </div>

        {blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <article 
                key={blog.id} 
                className="group elegant-card elegant-card-hover p-6 rounded-3xl flex flex-col border border-zinc-800/80 bg-zinc-950/20"
              >
                {blog.featured_image && (
                  <div className="overflow-hidden rounded-2xl mb-4 h-48 bg-zinc-950 border border-zinc-900">
                    <img 
                      src={blog.featured_image} 
                      alt={blog.title} 
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" 
                    />
                  </div>
                )}
                
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 mb-2">
                  <span className="font-bold text-zinc-400">{blog.first_name} {blog.last_name}</span>
                  <span>&bull;</span>
                  <span>{new Date(blog.created_at).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}</span>
                </div>

                <h3 className="text-base font-heading font-bold text-zinc-200 group-hover:text-zinc-100 transition-colors duration-300 mb-3 leading-snug">
                  {blog.title}
                </h3>
                
                <p className="text-zinc-500 text-[11px] line-clamp-3 mb-6 leading-relaxed font-light">
                  Explore full benchmark scores, motherboard compatibility criteria, and vendor supply limits for this component release.
                </p>

                <Link 
                  to={`/blogs/${blog.slug}`} 
                  className="mt-auto py-2.5 text-[10px] font-bold text-center text-zinc-300 bg-zinc-900/60 border border-zinc-800 rounded-xl hover:bg-zinc-100 hover:text-zinc-950 hover:border-zinc-100 transition-all duration-300 uppercase tracking-wider"
                >
                  Read Review
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="elegant-card p-12 text-center text-zinc-500 rounded-3xl">
            <p className="text-xs">No media feeds indexed.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
