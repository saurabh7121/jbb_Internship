import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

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
    return <div className="max-w-6xl mx-auto px-6 py-24 text-center text-zinc-500"><h2>Loading Wholesaler Dashboard...</h2></div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4 pb-4 border-b border-zinc-900">
        <div>
          <h2 className="text-2xl font-heading font-extrabold tracking-tight text-zinc-100 uppercase">
            B2B Wholesale Hub
          </h2>
          <p className="text-zinc-500 text-xs mt-1">Request dealer registration profiles and negotiate bulk custom pricing.</p>
        </div>
        <span className="px-3 py-1 text-[10px] font-extrabold bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-full uppercase tracking-wider">
          {isWholesaler ? 'Wholesaler Account' : 'Retail Client'}
        </span>
      </div>

      {success && <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs mb-6 font-semibold">{success}</div>}
      {error && <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs mb-6 font-semibold">{error}</div>}

      {!isWholesaler ? (
        /* Apply Form if not wholesaler */
        <div className="elegant-card p-8 max-w-lg mx-auto border border-zinc-800 rounded-3xl bg-zinc-950/20">
          <h3 className="text-lg font-heading font-extrabold uppercase text-zinc-100 tracking-wider mb-2">
            Wholesale Credentials
          </h3>
          <p className="text-zinc-500 text-[11px] mb-8 leading-relaxed font-light">
            To place high-volume component orders with custom target prices, submit your business tax details.
          </p>

          {applications.length > 0 && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-xs mb-6">
              Application pending check: status is <strong>{applications[0].status}</strong>.
            </div>
          )}

          <form onSubmit={handleApplyDealer} className="flex flex-col gap-4">
            <div className="flex flex-col">
              <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-1.5">Business License / GSTIN Number</label>
              <input 
                type="text" 
                className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500" 
                placeholder="27AAACH1234F1Z5" 
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                required 
              />
            </div>

            <div className="flex flex-col mb-4">
              <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-1.5">Incorporation Document URL</label>
              <input 
                type="text" 
                className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500" 
                placeholder="https://example.com/docs/gst_doc.pdf" 
                value={taxDoc}
                onChange={(e) => setTaxDoc(e.target.value)}
                required 
              />
            </div>

            <button 
              type="submit" 
              className="w-full py-3 text-xs font-bold uppercase tracking-wider text-zinc-950 bg-zinc-100 rounded-xl hover:bg-white transition-all cursor-pointer"
            >
              Submit Application
            </button>
          </form>
        </div>
      ) : (
        /* Approved Dealer RFQ Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* List existing RFQs */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-heading font-extrabold text-zinc-400 uppercase tracking-wider mb-6">Your Quote Requests</h3>
            {rfqs.length > 0 ? (
              <div className="flex flex-col gap-6">
                {rfqs.map((rfq) => (
                  <div key={rfq.id} className="elegant-card p-6 rounded-3xl border border-zinc-800 bg-zinc-950/20">
                    <div className="flex justify-between items-center mb-4 border-b border-zinc-900 pb-3">
                      <div>
                        <strong className="text-zinc-100 font-heading text-xs uppercase tracking-wider">{rfq.rfq_number}</strong>
                        <p className="text-[9px] text-zinc-500 mt-1">
                          Submitted: {new Date(rfq.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <span className={`px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide rounded-full ${rfq.status === 'quoted' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                        {rfq.status}
                      </span>
                    </div>

                    <table className="w-full text-left text-xs border-collapse mb-4">
                      <thead>
                        <tr className="border-b border-zinc-900 text-zinc-500">
                          <th className="py-2">Item Name</th>
                          <th>Qty</th>
                          <th>Target Unit</th>
                          <th>Quoted Unit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rfq.items.map((item) => (
                          <tr key={item.id} className="border-b border-zinc-900 text-zinc-300">
                            <td className="py-2.5 font-medium">{item.product_name}</td>
                            <td>{item.qty}</td>
                            <td>₹{item.target_price?.toLocaleString('en-IN') || 'None'}</td>
                            <td className={`font-semibold ${item.quoted_unit_price ? 'text-zinc-100' : 'text-zinc-650'}`}>
                              {item.quoted_unit_price ? `₹${item.quoted_unit_price.toLocaleString('en-IN')}` : 'Awaiting quote'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {rfq.status === 'pending' && (
                      <button 
                        onClick={() => handleSimulateQuote(rfq.id, rfq.items)}
                        className="w-full py-2 text-[10px] uppercase font-bold tracking-wider text-center text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-xl hover:bg-zinc-850 hover:text-zinc-200 transition-colors"
                      >
                        Simulate Admin Quoting
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-zinc-600 text-xs">No RFQs registered yet.</p>
            )}
          </div>

          {/* Submit new RFQ Form */}
          <div className="elegant-card p-6 rounded-3xl border border-zinc-800 bg-zinc-950/20">
            <h3 className="text-xs font-heading font-extrabold text-zinc-450 uppercase tracking-wider mb-6 pb-2 border-b border-zinc-900">New Bulk Request</h3>
            
            <form onSubmit={handleSubmitRfq} className="flex flex-col gap-4">
              {rfqItems.map((item, index) => (
                <div key={index} className="border-b border-zinc-900 pb-4 mb-2">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase">Item #{index + 1}</span>
                    {rfqItems.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => handleRemoveRfqItem(index)}
                        className="text-xs text-rose-450 hover:text-rose-350 font-semibold"
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col mb-3">
                    <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-1.5">Product</label>
                    <select 
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2 text-xs text-zinc-400 focus:outline-none focus:border-zinc-500" 
                      value={item.product_id}
                      onChange={(e) => handleRfqItemChange(index, 'product_id', parseInt(e.target.value))}
                    >
                      <option value="1">ASUS ROG Strix RTX 4070 Ti (₹75,500)</option>
                      <option value="2">Intel Core i7-14700K CPU (₹39,500)</option>
                      <option value="3">Corsair Vengeance DDR5 32GB RAM (₹11,500)</option>
                      <option value="4">ASUS ROG Maximus Z790 Motherboard (₹52,000)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-1.5">Qty</label>
                      <input 
                        type="number" 
                        className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500" 
                        value={item.qty}
                        onChange={(e) => handleRfqItemChange(index, 'qty', parseInt(e.target.value))}
                        min="10"
                        required 
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 mb-1.5">Target (₹)</label>
                      <input 
                        type="number" 
                        className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-4 py-2 text-xs text-zinc-200 focus:outline-none focus:border-zinc-500" 
                        value={item.target_price}
                        onChange={(e) => handleRfqItemChange(index, 'target_price', parseFloat(e.target.value))}
                        required 
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex gap-4 mt-4">
                <button 
                  type="button" 
                  onClick={handleAddRfqItem} 
                  className="flex-1 py-2 text-[10px] uppercase font-bold tracking-wider text-zinc-300 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:bg-zinc-900 transition-colors"
                >
                  + Add Item
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2 text-[10px] uppercase font-bold tracking-wider text-zinc-950 bg-zinc-100 rounded-xl hover:bg-white transition-all cursor-pointer"
                >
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
