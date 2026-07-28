import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Briefcase, FileText, Plus, Trash2, Send, Loader2, Zap, CheckCircle2 } from 'lucide-react';

const Rfq = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // App States
  const [rfqs, setRfqs] = useState([]);
  const [isWholesaler, setIsWholesaler] = useState(false);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Apply Wholesaler Form
  const [license, setLicense] = useState('');
  const [taxDoc, setTaxDoc] = useState('');
  
  // Submit RFQ Form
  const [rfqItems, setRfqItems] = useState([{ product_id: 1, qty: 10, target_price: 70000.00 }]);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchB2bData = async () => {
    try {
      const rfqsRes = await api.get('/customer/rfqs');
      setRfqs(rfqsRes.data.data.rfqs || []);
      setIsWholesaler(true);
    } catch (err) {
      if (err.response && err.response.status === 403) {
        setIsWholesaler(false);
        try {
          const appRes = await api.get('/admin/dealers/applications');
          const myApp = appRes.data.data.applications.find(a => a.email === user.email);
          setApplications(myApp ? [myApp] : []);
        } catch (e) {
          setApplications([]);
        }
      } else {
        console.error('Error fetching RFQ data:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user.isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchB2bData();
  }, [user]);

  const handleApplyDealer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/customer/apply-dealer', {
        business_license_no: license,
        tax_doc_path: taxDoc
      });
      setSuccess('Dealer registration request submitted! Simulate admin approval to proceed.');
      await handleSimulateApproval();
    } catch (err) {
      setError(err.response?.data?.message || 'Application failed to submit.');
      setLoading(false);
    }
  };

  const handleSimulateApproval = async () => {
    try {
      const appRes = await api.get('/admin/dealers/applications');
      const myApp = appRes.data.data.applications.find(a => a.email === user.email);
      if (myApp) {
        await api.post(`/admin/dealers/applications/${myApp.id}/resolve`, {
          status: 'approved',
          remarks: 'System simulated developer approval.'
        });
        setSuccess('Application auto-approved successfully! Reloading B2b dashboard...');
        setTimeout(() => {
          fetchB2bData();
        }, 1500);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    }
  };

  const handleAddRfqItem = () => {
    setRfqItems([...rfqItems, { product_id: 1, qty: 10, target_price: 15000.00 }]);
  };

  const handleRemoveRfqItem = (index) => {
    const updated = rfqItems.filter((_, i) => i !== index);
    setRfqItems(updated);
  };

  const handleRfqItemChange = (index, field, value) => {
    const updated = rfqItems.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setRfqItems(updated);
  };

  const handleSubmitRfq = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.post('/customer/rfqs', { items: rfqItems });
      setSuccess('RFQ submitted successfully!');
      fetchB2bData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quote requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateQuote = async (rfqId, items) => {
    setLoading(true);
    setError('');
    
    const quotePayload = {
      items: items.map(item => ({
        item_id: item.id,
        quoted_unit_price: item.target_price ? parseFloat(item.target_price) * 1.05 : 20000.00
      }))
    };

    try {
      await api.post(`/admin/rfqs/${rfqId}/quote`, quotePayload);
      setSuccess('Admin custom quoting simulated successfully!');
      fetchB2bData();
    } catch (err) {
      setError(err.response?.data?.message || 'Quoting simulation failed.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-24 text-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={28} className="text-brand-violet animate-spin-loader" />
          <p className="text-zinc-500 text-sm font-light">Loading Wholesaler Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 md:py-12 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4 pb-5 relative">
        <div className="animate-fade-in-up">
          <h2 className="text-2xl sm:text-3xl font-heading font-extrabold tracking-tight text-zinc-100">
            B2B Wholesale Hub
          </h2>
          <p className="text-zinc-500 text-xs mt-1.5">Request dealer registration profiles and negotiate bulk custom pricing.</p>
        </div>
        <span className={`badge-${isWholesaler ? 'success' : 'neutral'} animate-fade-in`}>
          {isWholesaler ? 'Wholesaler Account' : 'Retail Client'}
        </span>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-white/[0.06] via-white/[0.03] to-transparent"></div>
      </div>

      {success && <div className="alert-success mb-6 flex items-center gap-2"><CheckCircle2 size={14} /> {success}</div>}
      {error && <div className="alert-error mb-6">{error}</div>}

      {!isWholesaler ? (
        /* Apply Form if not wholesaler */
        <div className="elegant-card p-8 sm:p-10 max-w-lg mx-auto border border-white/[0.06] rounded-3xl animate-scale-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-violet/[0.1] border border-brand-violet/[0.15] mb-4">
              <Briefcase size={20} className="text-brand-violet" />
            </div>
            <h3 className="text-lg font-heading font-extrabold text-zinc-100 mb-2">
              Wholesale Credentials
            </h3>
            <p className="text-zinc-500 text-[11px] leading-relaxed max-w-sm mx-auto">
              To place high-volume component orders with custom target prices, submit your business tax details.
            </p>
          </div>

          {applications.length > 0 && (
            <div className="alert-warning mb-6">
              Application pending check: status is <strong>{applications[0].status}</strong>.
            </div>
          )}

          <form onSubmit={handleApplyDealer} className="flex flex-col gap-4">
            <div className="flex flex-col">
              <label className="label-field">Business License / GSTIN Number</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="27AAACH1234F1Z5" 
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                required 
              />
            </div>

            <div className="flex flex-col">
              <label className="label-field">Incorporation Document URL</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="https://example.com/docs/gst_doc.pdf" 
                value={taxDoc}
                onChange={(e) => setTaxDoc(e.target.value)}
                required 
              />
            </div>

            <button 
              type="submit" 
              className="button-primary w-full py-3 text-xs uppercase tracking-wider rounded-xl cursor-pointer mt-2 flex items-center justify-center gap-2"
            >
              <Send size={13} />
              Submit Application
            </button>
          </form>
        </div>
      ) : (
        /* Approved Dealer RFQ Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* List existing RFQs */}
          <div className="lg:col-span-2 animate-fade-in-up">
            <div className="flex items-center gap-2 mb-6">
              <FileText size={14} className="text-brand-violet" />
              <h3 className="text-sm font-heading font-bold text-zinc-300 uppercase tracking-wider">Your Quote Requests</h3>
            </div>
            {rfqs.length > 0 ? (
              <div className="flex flex-col gap-4">
                {rfqs.map((rfq, idx) => (
                  <div 
                    key={rfq.id} 
                    className="elegant-card elegant-card-hover p-5 sm:p-6 rounded-2xl border border-white/[0.05] animate-fade-in-up"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/[0.04]">
                      <div>
                        <strong className="text-zinc-100 font-heading text-xs uppercase tracking-wider">{rfq.rfq_number}</strong>
                        <p className="text-[10px] text-zinc-500 mt-1">
                          Submitted: {new Date(rfq.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <span className={rfq.status === 'quoted' ? 'badge-success' : 'badge-warning'}>
                        {rfq.status}
                      </span>
                    </div>

                    <div className="overflow-x-auto -mx-2">
                      <table className="w-full text-left text-xs border-collapse mb-4 min-w-[400px]">
                        <thead>
                          <tr className="border-b border-white/[0.04]">
                            <th className="py-2.5 px-2 text-zinc-500 font-semibold text-[10px] uppercase tracking-wider">Item Name</th>
                            <th className="py-2.5 px-2 text-zinc-500 font-semibold text-[10px] uppercase tracking-wider">Qty</th>
                            <th className="py-2.5 px-2 text-zinc-500 font-semibold text-[10px] uppercase tracking-wider">Target Unit</th>
                            <th className="py-2.5 px-2 text-zinc-500 font-semibold text-[10px] uppercase tracking-wider">Quoted Unit</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rfq.items.map((item) => (
                            <tr key={item.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                              <td className="py-2.5 px-2 font-medium text-zinc-200">{item.product_name}</td>
                              <td className="py-2.5 px-2 text-zinc-400">{item.qty}</td>
                              <td className="py-2.5 px-2 text-zinc-400">₹{item.target_price?.toLocaleString('en-IN') || 'None'}</td>
                              <td className={`py-2.5 px-2 font-semibold ${item.quoted_unit_price ? 'text-zinc-100' : 'text-zinc-600'}`}>
                                {item.quoted_unit_price ? `₹${item.quoted_unit_price.toLocaleString('en-IN')}` : 'Awaiting quote'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {rfq.status === 'pending' && (
                      <button 
                        onClick={() => handleSimulateQuote(rfq.id, rfq.items)}
                        className="button-outline w-full py-2.5 text-[10px] uppercase tracking-wider rounded-xl cursor-pointer flex items-center justify-center gap-2"
                      >
                        <Zap size={12} />
                        Simulate Admin Quoting
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="elegant-card p-10 text-center rounded-2xl border border-white/[0.05]">
                <p className="text-zinc-500 text-xs">No RFQs registered yet.</p>
              </div>
            )}
          </div>

          {/* Submit new RFQ Form */}
          <div className="elegant-card p-5 sm:p-6 rounded-2xl border border-white/[0.05] animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-white/[0.04]">
              <Plus size={14} className="text-brand-violet" />
              <h3 className="text-xs font-heading font-bold text-zinc-300 uppercase tracking-wider">New Bulk Request</h3>
            </div>
            
            <form onSubmit={handleSubmitRfq} className="flex flex-col gap-4">
              {rfqItems.map((item, index) => (
                <div key={index} className="border-b border-white/[0.04] pb-4 mb-1">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider bg-white/[0.03] px-2 py-1 rounded-md">Item #{index + 1}</span>
                    {rfqItems.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => handleRemoveRfqItem(index)}
                        className="button-danger p-1.5 rounded-lg cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col mb-3">
                    <label className="label-field">Product</label>
                    <select 
                      className="select-field" 
                      value={item.product_id}
                      onChange={(e) => handleRfqItemChange(index, 'product_id', parseInt(e.target.value))}
                    >
                      <option value="1">ASUS ROG Strix RTX 4070 Ti (₹75,500)</option>
                      <option value="2">Intel Core i7-14700K CPU (₹39,500)</option>
                      <option value="3">Corsair Vengeance DDR5 32GB RAM (₹11,500)</option>
                      <option value="4">ASUS ROG Maximus Z790 Motherboard (₹52,000)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col">
                      <label className="label-field">Qty</label>
                      <input 
                        type="number" 
                        className="input-field" 
                        value={item.qty}
                        onChange={(e) => handleRfqItemChange(index, 'qty', parseInt(e.target.value))}
                        min="10"
                        required 
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="label-field">Target (₹)</label>
                      <input 
                        type="number" 
                        className="input-field" 
                        value={item.target_price}
                        onChange={(e) => handleRfqItemChange(index, 'target_price', parseFloat(e.target.value))}
                        required 
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={handleAddRfqItem} 
                  className="button-outline flex-1 py-2.5 text-[10px] uppercase tracking-wider rounded-xl cursor-pointer flex items-center justify-center gap-1"
                >
                  <Plus size={12} />
                  Add Item
                </button>
                <button 
                  type="submit" 
                  className="button-primary flex-1 py-2.5 text-[10px] uppercase tracking-wider rounded-xl cursor-pointer flex items-center justify-center gap-1"
                >
                  <Send size={12} />
                  Submit RFQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Rfq;
