import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Users, FileText, Image, BookOpen, Loader2,
  Check, X, ExternalLink, Trash2, Plus,
  Send, CheckCircle2
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Active Tab: 'applications' | 'rfqs' | 'banners' | 'blogs'
  const [activeTab, setActiveTab] = useState('applications');
  
  // Data States
  const [applications, setApplications] = useState([]);
  const [rfqs, setRfqs] = useState([]);
  const [banners, setBanners] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Selected RFQ Quoting Modal state
  const [selectedRfq, setSelectedRfq] = useState(null);
  const [quotePrices, setQuotePrices] = useState({}); // { rfq_item_id: price }

  // Banner Form States
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerImageUrl, setBannerImageUrl] = useState('');
  const [bannerLinkUrl, setBannerLinkUrl] = useState('');
  const [bannerSortOrder, setBannerSortOrder] = useState('0');
  const [bannerActive, setBannerActive] = useState(true);

  // Blog Form States
  const [blogTitle, setBlogTitle] = useState('');
  const [blogSlug, setBlogSlug] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [blogFeaturedImage, setBlogFeaturedImage] = useState('');
  const [blogStatus, setBlogStatus] = useState('published');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'applications') {
        const res = await api.get('/admin/dealers/applications');
        setApplications(res.data.data.applications || []);
      } else if (activeTab === 'rfqs') {
        const res = await api.get('/admin/rfqs');
        setRfqs(res.data.data.rfqs || []);
      } else if (activeTab === 'banners') {
        const res = await api.get('/banners');
        setBanners(res.data.data.banners || []);
      } else if (activeTab === 'blogs') {
        const res = await api.get('/blogs');
        setBlogs(res.data.data.blogs || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Access denied or failed to retrieve data records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user.isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchData();
  }, [user, activeTab]);

  // --- Wholesaler Applications Handlers ---
  const handleResolveApplication = async (appId, status) => {
    setError('');
    setSuccess('');
    try {
      await api.post(`/admin/dealers/applications/${appId}/resolve`, {
        status,
        remarks: `Manually processed via admin dashboard.`
      });
      setSuccess(`Application successfully updated to '${status}'.`);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update application status.');
    }
  };

  // --- RFQ Negotiation Handlers ---
  const handleOpenQuoteModal = (rfq) => {
    setSelectedRfq(rfq);
    const initialPrices = {};
    rfq.items.forEach(item => {
      initialPrices[item.id] = item.quoted_unit_price || item.target_price || '';
    });
    setQuotePrices(initialPrices);
  };

  const handlePriceChange = (itemId, val) => {
    setQuotePrices({
      ...quotePrices,
      [itemId]: val
    });
  };

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    const itemsPayload = Object.keys(quotePrices).map(itemId => ({
      item_id: parseInt(itemId),
      quoted_unit_price: parseFloat(quotePrices[itemId])
    }));

    try {
      await api.post(`/admin/rfqs/${selectedRfq.id}/quote`, {
        items: itemsPayload
      });
      setSuccess(`Custom B2B pricing quote submitted for ${selectedRfq.rfq_number}.`);
      setSelectedRfq(null);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit negotiated quote pricing.');
    }
  };

  // --- Banners CMS Handlers ---
  const handleCreateBanner = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/admin/banners', {
        title: bannerTitle,
        subtitle: bannerSubtitle,
        image_url: bannerImageUrl,
        link_url: bannerLinkUrl,
        sort_order: parseInt(bannerSortOrder),
        active: bannerActive ? 1 : 0
      });
      setSuccess('Promo banner slider added successfully!');
      setBannerTitle('');
      setBannerSubtitle('');
      setBannerImageUrl('');
      setBannerLinkUrl('');
      setBannerSortOrder('0');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create banner.');
    }
  };

  const handleDeleteBanner = async (bannerId) => {
    setError('');
    setSuccess('');
    try {
      await api.delete(`/admin/banners/${bannerId}`);
      setSuccess('Banner deleted successfully.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete banner.');
    }
  };

  // --- Blogs CMS Handlers ---
  const handleBlogTitleChange = (e) => {
    const val = e.target.value;
    setBlogTitle(val);
    // Auto-generate a clean URL slug from the title input
    const generated = val
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
    setBlogSlug(generated);
  };

  const handleCreateBlog = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/admin/blogs', {
        title: blogTitle,
        slug: blogSlug,
        content: blogContent,
        featured_image: blogFeaturedImage,
        status: blogStatus
      });
      setSuccess('Tech news blog article published successfully!');
      setBlogTitle('');
      setBlogSlug('');
      setBlogContent('');
      setBlogFeaturedImage('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish blog.');
    }
  };

  const handleDeleteBlog = async (blogId) => {
    setError('');
    setSuccess('');
    try {
      await api.delete(`/admin/blogs/${blogId}`);
      setSuccess('Tech article deleted successfully.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete blog.');
    }
  };

  const tabs = [
    { id: 'applications', label: 'Applications', icon: Users },
    { id: 'rfqs', label: 'RFQs', icon: FileText },
    { id: 'banners', label: 'Banners', icon: Image },
    { id: 'blogs', label: 'Blogs', icon: BookOpen },
  ];

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-24 text-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={28} className="text-brand-violet animate-spin-loader" />
          <p className="text-zinc-500 text-sm font-light">Retrieving administrative logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 md:py-12 font-sans">
      {/* Page Header with Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4 pb-5 relative">
        <div className="animate-fade-in-up">
          <h2 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-zinc-100">
            Admin Portal
          </h2>
          <p className="text-zinc-500 text-xs mt-1.5">Manage wholesale accounts, RFQ quotes, and homepage content.</p>
        </div>
        
        {/* Tab Selector */}
        <div className="flex flex-wrap bg-white/[0.03] border border-white/[0.06] p-1 rounded-xl sm:rounded-2xl gap-0.5 animate-fade-in">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSelectedRfq(null); }}
              className={`px-3 sm:px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all duration-300 cursor-pointer flex items-center gap-1.5 ${
                activeTab === tab.id 
                  ? 'bg-white text-[#0a0a0f] shadow-[0_2px_12px_rgba(255,255,255,0.1)]' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <tab.icon size={12} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-white/[0.06] via-white/[0.03] to-transparent"></div>
      </div>

      {success && <div className="alert-success mb-6 flex items-center gap-2"><CheckCircle2 size={14} /> {success}</div>}
      {error && <div className="alert-error mb-6">{error}</div>}

      {/* ═══════ 1. WHOLESALER APPLICATIONS ═══════ */}
      {activeTab === 'applications' && (
        <div className="flex flex-col gap-4 animate-fade-in-up">
          {applications.length > 0 ? (
            applications.map((app, idx) => (
              <div 
                key={app.id} 
                className="elegant-card p-5 sm:p-6 rounded-2xl border border-white/[0.05] flex flex-col md:flex-row md:items-center justify-between gap-5 animate-fade-in-up"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div className="flex-grow">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h4 className="text-sm font-bold text-zinc-100">{app.first_name} {app.last_name}</h4>
                    <span className="text-[10px] text-zinc-500 bg-white/[0.03] px-2 py-0.5 rounded-md">{app.email}</span>
                  </div>
                  
                  <div className="flex flex-col gap-1.5 text-[11px] text-zinc-400">
                    <p><strong className="text-zinc-300">Company:</strong> {app.company_name || 'N/A'}</p>
                    <p><strong className="text-zinc-300">GSTIN:</strong> {app.gstin || app.business_license_no}</p>
                    <p>
                      <strong className="text-zinc-300">Documents:</strong>{' '}
                      <a href={app.tax_doc_path} target="_blank" rel="noreferrer" className="text-brand-violet hover:text-brand-violet-light transition-colors inline-flex items-center gap-1">
                        View uploaded <ExternalLink size={10} />
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {app.status === 'pending' ? (
                    <>
                      <button 
                        onClick={() => handleResolveApplication(app.id, 'approved')}
                        className="button-primary px-4 py-2 text-[10px] uppercase tracking-wider rounded-xl cursor-pointer flex items-center gap-1.5"
                      >
                        <Check size={12} />
                        Approve
                      </button>
                      <button 
                        onClick={() => handleResolveApplication(app.id, 'rejected')}
                        className="button-danger px-4 py-2 text-[10px] uppercase tracking-wider rounded-xl cursor-pointer flex items-center gap-1.5"
                      >
                        <X size={12} />
                        Reject
                      </button>
                    </>
                  ) : (
                    <span className={app.status === 'approved' ? 'badge-success' : 'badge-danger'}>
                      {app.status}
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="elegant-card p-12 text-center rounded-2xl border border-white/[0.05]">
              <Users size={28} className="text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-xs">No wholesaler registration applications logged.</p>
            </div>
          )}
        </div>
      )}

      {/* ═══════ 2. RFQ NEGOTIATION ═══════ */}
      {activeTab === 'rfqs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start animate-fade-in-up">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 mb-2">
              <FileText size={14} className="text-brand-violet" />
              <h3 className="text-xs font-heading font-bold text-zinc-300 uppercase tracking-wider">Submitted RFQs</h3>
            </div>
            {rfqs.length > 0 ? (
              rfqs.map((rfq, idx) => (
                <div 
                  key={rfq.id} 
                  className={`elegant-card p-5 rounded-2xl border transition-all cursor-pointer animate-fade-in-up ${
                    selectedRfq?.id === rfq.id 
                      ? 'border-brand-violet/40 shadow-[0_0_20px_rgba(139,92,246,0.06)]' 
                      : 'border-white/[0.05] elegant-card-hover'
                  }`}
                  style={{ animationDelay: `${idx * 80}ms` }}
                  onClick={() => handleOpenQuoteModal(rfq)}
                >
                  <div className="flex justify-between items-center mb-3">
                    <strong className="text-xs text-zinc-200 tracking-wider uppercase font-heading">{rfq.rfq_number}</strong>
                    <span className={rfq.status === 'quoted' ? 'badge-success' : 'badge-warning'}>
                      {rfq.status}
                    </span>
                  </div>

                  <div className="text-[11px] text-zinc-400 space-y-1 mb-4">
                    <p><strong className="text-zinc-300">Dealer:</strong> {rfq.first_name} {rfq.last_name} ({rfq.company_name})</p>
                    <p><strong className="text-zinc-300">Date:</strong> {new Date(rfq.created_at).toLocaleDateString()}</p>
                    <p><strong className="text-zinc-300">Line Items:</strong> {rfq.items.length} components</p>
                  </div>

                  <span className="text-[10px] text-brand-violet font-bold uppercase tracking-wider inline-flex items-center gap-1 group">
                    {rfq.status === 'pending' ? 'Submit Custom Quote' : 'Review Quotes'}
                    <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                  </span>
                </div>
              ))
            ) : (
              <div className="elegant-card p-10 text-center rounded-2xl border border-white/[0.05]">
                <p className="text-zinc-500 text-xs">No B2B requests logged.</p>
              </div>
            )}
          </div>

          {/* Interactive Quoting Editor panel */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <FileText size={14} className="text-brand-violet" />
              <h3 className="text-xs font-heading font-bold text-zinc-300 uppercase tracking-wider">Interactive Quote Workspace</h3>
            </div>
            {selectedRfq ? (
              <div className="elegant-card p-5 sm:p-6 rounded-2xl border border-white/[0.05] animate-scale-in">
                <div className="mb-5 pb-3 border-b border-white/[0.04]">
                  <h4 className="text-sm font-bold text-zinc-100 uppercase tracking-wider mb-1 font-heading">{selectedRfq.rfq_number}</h4>
                  <p className="text-[10px] text-zinc-500">Negotiating B2B values for {selectedRfq.company_name}</p>
                </div>

                <form onSubmit={handleSubmitQuote} className="flex flex-col gap-4">
                  {selectedRfq.items.map((item) => (
                    <div key={item.id} className="border-b border-white/[0.04] pb-4 mb-1">
                      <h5 className="text-xs font-bold text-zinc-200 mb-2">{item.product_name}</h5>
                      <div className="grid grid-cols-2 gap-3 text-[10px] text-zinc-500 uppercase tracking-wider mb-3">
                        <div>Qty: <span className="text-zinc-300 font-bold">{item.qty}</span></div>
                        <div>Target: <span className="text-zinc-300 font-bold">₹{item.target_price}</span></div>
                      </div>

                      <div className="flex flex-col">
                        <label className="label-field">Quoted Unit Price (₹)</label>
                        <input 
                          type="number" 
                          className="input-field" 
                          value={quotePrices[item.id] || ''}
                          onChange={(e) => handlePriceChange(item.id, e.target.value)}
                          required
                          disabled={selectedRfq.status === 'quoted'}
                        />
                      </div>
                    </div>
                  ))}

                  {selectedRfq.status === 'pending' ? (
                    <button 
                      type="submit" 
                      className="button-primary w-full py-3 text-xs uppercase tracking-wider rounded-xl cursor-pointer mt-2 flex items-center justify-center gap-2"
                    >
                      <Send size={13} />
                      Submit Negotiated Quote
                    </button>
                  ) : (
                    <div className="alert-success text-center mt-2 flex items-center justify-center gap-2">
                      <CheckCircle2 size={14} />
                      Quote Pricing Finalized & Locked
                    </div>
                  )}
                </form>
              </div>
            ) : (
              <div className="elegant-card p-10 text-center rounded-2xl border border-white/[0.05] text-zinc-500 text-xs">
                <FileText size={28} className="text-zinc-700 mx-auto mb-3" />
                Select an RFQ request card to initialize the quote sheet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════ 3. BANNERS CMS ═══════ */}
      {activeTab === 'banners' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start animate-fade-in-up">
          {/* Active Promo List */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 mb-2">
              <Image size={14} className="text-brand-violet" />
              <h3 className="text-xs font-heading font-bold text-zinc-300 uppercase tracking-wider">Active Promos</h3>
            </div>
            {banners.length > 0 ? (
              banners.map((banner, idx) => (
                <div 
                  key={banner.id} 
                  className="elegant-card p-5 rounded-2xl border border-white/[0.05] flex items-center justify-between gap-4 animate-fade-in-up"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wider mb-1 truncate">{banner.title}</h4>
                    <p className="text-[10px] text-zinc-500 truncate">{banner.subtitle}</p>
                    <span className="badge-neutral mt-2 inline-block">Priority: {banner.sort_order}</span>
                  </div>
                  <button 
                    onClick={() => handleDeleteBanner(banner.id)}
                    className="button-danger p-2 rounded-lg cursor-pointer flex-shrink-0"
                    title="Delete banner"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            ) : (
              <div className="elegant-card p-10 text-center rounded-2xl border border-white/[0.05]">
                <Image size={28} className="text-zinc-700 mx-auto mb-3" />
                <p className="text-zinc-500 text-xs">No promotional banners active.</p>
              </div>
            )}
          </div>

          {/* Add banner Form */}
          <div className="elegant-card p-5 sm:p-6 rounded-2xl border border-white/[0.05] animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-white/[0.04]">
              <Plus size={14} className="text-brand-violet" />
              <h3 className="text-xs font-heading font-bold text-zinc-300 uppercase tracking-wider">Add Promo Slider</h3>
            </div>
            <form onSubmit={handleCreateBanner} className="flex flex-col gap-4">
              <div className="flex flex-col">
                <label className="label-field">Banner Title</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. ULTIMATE GRAPHICS CARDS" 
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  required 
                />
              </div>

              <div className="flex flex-col">
                <label className="label-field">Subtitle / Description</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. Get up to 15% discount on custom builds." 
                  value={bannerSubtitle}
                  onChange={(e) => setBannerSubtitle(e.target.value)}
                />
              </div>

              <div className="flex flex-col">
                <label className="label-field">Image Location URL</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. http://localhost:8080/uploads/banners/hero.png" 
                  value={bannerImageUrl}
                  onChange={(e) => setBannerImageUrl(e.target.value)}
                  required 
                />
              </div>

              <div className="flex flex-col">
                <label className="label-field">Redirection Link</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. /catalog" 
                  value={bannerLinkUrl}
                  onChange={(e) => setBannerLinkUrl(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="label-field">Sort Priority</label>
                  <input 
                    type="number" 
                    className="input-field" 
                    value={bannerSortOrder}
                    onChange={(e) => setBannerSortOrder(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input 
                    type="checkbox" 
                    id="bannerActive"
                    className="accent-brand-violet w-4 h-4 cursor-pointer"
                    checked={bannerActive}
                    onChange={(e) => setBannerActive(e.target.checked)}
                  />
                  <label htmlFor="bannerActive" className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider cursor-pointer">Active</label>
                </div>
              </div>

              <button 
                type="submit" 
                className="button-primary w-full py-3 text-xs uppercase tracking-wider rounded-xl cursor-pointer mt-2 flex items-center justify-center gap-2"
              >
                <Plus size={13} />
                Create Banner
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ═══════ 4. BLOGS CMS ═══════ */}
      {activeTab === 'blogs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start animate-fade-in-up">
          {/* Published Articles List */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen size={14} className="text-brand-violet" />
              <h3 className="text-xs font-heading font-bold text-zinc-300 uppercase tracking-wider">Indexed Publications</h3>
            </div>
            {blogs.length > 0 ? (
              blogs.map((blog, idx) => (
                <div 
                  key={blog.id} 
                  className="elegant-card p-5 rounded-2xl border border-white/[0.05] flex items-center justify-between gap-4 animate-fade-in-up"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-zinc-100 mb-1 truncate">{blog.title}</h4>
                    <p className="text-[10px] text-zinc-500 font-mono truncate">/{blog.slug}</p>
                    <span className="badge-neutral mt-2 inline-block">
                      {blog.status}
                    </span>
                  </div>
                  <button 
                    onClick={() => handleDeleteBlog(blog.id)}
                    className="button-danger p-2 rounded-lg cursor-pointer flex-shrink-0"
                    title="Delete blog"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            ) : (
              <div className="elegant-card p-10 text-center rounded-2xl border border-white/[0.05]">
                <BookOpen size={28} className="text-zinc-700 mx-auto mb-3" />
                <p className="text-zinc-500 text-xs">No news articles published.</p>
              </div>
            )}
          </div>

          {/* Create Blog Form */}
          <div className="elegant-card p-5 sm:p-6 rounded-2xl border border-white/[0.05] animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-white/[0.04]">
              <Plus size={14} className="text-brand-violet" />
              <h3 className="text-xs font-heading font-bold text-zinc-300 uppercase tracking-wider">Compose Article</h3>
            </div>
            <form onSubmit={handleCreateBlog} className="flex flex-col gap-4">
              <div className="flex flex-col">
                <label className="label-field">Article Title</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. RTX 5080 Performance Benchmarks" 
                  value={blogTitle}
                  onChange={handleBlogTitleChange}
                  required 
                />
              </div>

              <div className="flex flex-col">
                <label className="label-field">URL Slug (Auto-generated)</label>
                <input 
                  type="text" 
                  className="input-field font-mono text-zinc-500" 
                  value={blogSlug}
                  onChange={(e) => setBlogSlug(e.target.value)}
                  required 
                />
              </div>

              <div className="flex flex-col">
                <label className="label-field">Featured Image URL</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. http://localhost:8080/uploads/blogs/gpu.png" 
                  value={blogFeaturedImage}
                  onChange={(e) => setBlogFeaturedImage(e.target.value)}
                />
              </div>

              <div className="flex flex-col">
                <label className="label-field">Content Body</label>
                <textarea 
                  className="input-field !rounded-xl" 
                  placeholder="Type detailed reviews and benchmarks..." 
                  value={blogContent}
                  onChange={(e) => setBlogContent(e.target.value)}
                  rows="5"
                  required 
                />
              </div>

              <div className="flex flex-col">
                <label className="label-field">Publish Status</label>
                <select 
                  className="select-field"
                  value={blogStatus}
                  onChange={(e) => setBlogStatus(e.target.value)}
                >
                  <option value="published">Published (Visible)</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </div>

              <button 
                type="submit" 
                className="button-primary w-full py-3 text-xs uppercase tracking-wider rounded-xl cursor-pointer mt-2 flex items-center justify-center gap-2"
              >
                <Send size={13} />
                Publish Article
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
