import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiUser, FiSave } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Account() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    address: user?.address || '', city: user?.city || '',
    state: user?.state || '', zipcode: user?.zipcode || ''
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="page-hero">
        <div className="container">
          <h1>My Account</h1>
          <div className="breadcrumb"><Link to="/">Home</Link><FiChevronRight size={14}/><span>Account</span></div>
        </div>
      </div>
      <div className="container" style={{maxWidth:'680px',padding:'48px 24px 80px'}}>
        <div style={{background:'white',borderRadius:'20px',padding:'40px',border:'1px solid var(--border)'}}>
          <div style={{display:'flex',alignItems:'center',gap:'16px',marginBottom:'32px'}}>
            <div style={{width:'64px',height:'64px',borderRadius:'50%',background:'var(--gold-pale)',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--gold)'}}>
              <FiUser size={28} />
            </div>
            <div>
              <h2 style={{fontSize:'1.4rem'}}>{user?.name}</h2>
              <span style={{color:'var(--muted)',fontSize:'14px'}}>{user?.email}</span>
            </div>
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'20px'}}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'20px'}}>
              <div className="form-group"><label className="form-label">City</label><input className="form-input" value={form.city} onChange={e => setForm({...form, city: e.target.value})} /></div>
              <div className="form-group"><label className="form-label">State</label><input className="form-input" value={form.state} onChange={e => setForm({...form, state: e.target.value})} /></div>
              <div className="form-group"><label className="form-label">ZIP</label><input className="form-input" value={form.zipcode} onChange={e => setForm({...form, zipcode: e.target.value})} /></div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              <FiSave /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
