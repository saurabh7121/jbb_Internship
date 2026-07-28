import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Calendar, User, Loader2 } from 'lucide-react';

const BlogDetail = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBlogDetail = async () => {
      try {
        const res = await api.get(`/blogs/${slug}`);
        setBlog(res.data.data.blog);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load article details.');
      } finally {
        setLoading(false);
      }
    };
    fetchBlogDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={28} className="text-brand-violet animate-spin-loader" />
          <p className="text-zinc-500 text-sm font-light">Loading article details...</p>
        </div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="max-w-lg mx-auto px-6 py-16 animate-scale-in">
        <div className="glass-card p-8 sm:p-10 text-center rounded-3xl border border-white/[0.06]">
          <h2 className="text-xl font-heading font-bold text-brand-rose mb-3">Article Not Found</h2>
          <p className="text-zinc-500 text-xs mb-6">{error || 'The requested tech post could not be retrieved.'}</p>
          <Link to="/" className="button-primary px-6 py-2.5 text-xs uppercase tracking-wider rounded-xl inline-flex items-center gap-2">
            <ArrowLeft size={13} />
            Back to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 md:py-12 animate-fade-in-up">
      <Link 
        to="/" 
        className="inline-flex items-center gap-1.5 text-xs text-brand-violet hover:text-brand-violet-light font-bold transition-all duration-300 mb-6 group"
      >
        <ArrowLeft size={13} className="group-hover:-translate-x-1 transition-transform duration-300" />
        Back to Tech News
      </Link>

      <article className="glass-card p-6 sm:p-8 md:p-12 rounded-3xl border border-white/[0.06] shadow-[0_16px_64px_rgba(0,0,0,0.4)]">
        {blog.featured_image && (
          <div className="overflow-hidden rounded-2xl mb-8 max-h-[400px] bg-[#0d0d14] border border-white/[0.04]">
            <img 
              src={blog.featured_image} 
              alt={blog.title} 
              className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-700 ease-out" 
            />
          </div>
        )}

        <h1 className="text-2xl sm:text-4xl md:text-5xl font-heading font-extrabold tracking-tight mb-5 leading-[1.1] gradient-heading">
          {blog.title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400 mb-8 pb-5 border-b border-white/[0.04]">
          <span className="inline-flex items-center gap-1.5">
            <User size={12} className="text-brand-violet" />
            <strong className="text-zinc-300 font-semibold">{blog.first_name} {blog.last_name}</strong>
          </span>
          <span className="text-zinc-700">&bull;</span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar size={12} className="text-brand-violet" />
            {new Date(blog.created_at).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
          </span>
        </div>

        <div className="text-zinc-300 text-sm md:text-base leading-[1.8] whitespace-pre-line">
          {blog.content}
        </div>
      </article>
    </div>
  );
};

export default BlogDetail;
