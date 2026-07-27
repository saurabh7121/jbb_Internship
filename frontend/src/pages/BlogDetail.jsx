import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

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
    return <div className="max-w-4xl mx-auto px-6 py-12 text-center text-gray-400"><h2>Loading article details...</h2></div>;
  }

  if (error || !blog) {
    return (
      <div className="max-w-lg mx-auto px-6 py-12">
        <div className="glass-card p-8 text-center rounded-2xl border border-white/5">
          <h2 className="text-xl font-bold text-rose-400 mb-2">Article Not Found</h2>
          <p className="text-gray-400 text-xs mb-6">{error || 'The requested tech post could not be retrieved.'}</p>
          <Link to="/" className="btn-gradient-glow px-6 py-2.5 text-xs font-bold text-zinc-950 rounded-lg">
            Back to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <Link to="/" className="text-xs text-brand-cyan hover:underline font-bold transition-all inline-flex items-center gap-1 mb-6">
        ← Back to Tech News
      </Link>

      <article className="glass-card p-8 md:p-12 rounded-2xl border border-white/5 shadow-2xl">
        {blog.featured_image && (
          <div className="overflow-hidden rounded-xl mb-8 max-h-[380px] bg-gray-900 border border-white/5">
            <img 
              src={blog.featured_image} 
              alt={blog.title} 
              className="w-full h-full object-cover" 
            />
          </div>
        )}

        <h1 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight mb-4 leading-tight text-transparent bg-clip-text bg-gradient-to-r from-brand-cyan to-brand-blue">
          {blog.title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400 mb-8 border-b border-white/5 pb-4">
          <span>By <strong className="text-gray-300 font-semibold">{blog.first_name} {blog.last_name}</strong></span>
          <span>&bull;</span>
          <span>Published: {new Date(blog.created_at).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}</span>
        </div>

        <div className="text-gray-200 text-sm md:text-base leading-relaxed space-y-6 white-space-pre-line">
          {blog.content}
        </div>
      </article>
    </div>
  );
};

export default BlogDetail;
