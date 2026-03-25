import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Save } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    zip: user?.zip || '',
    country: user?.country || 'US',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const Field = ({ label, name, type = 'text', placeholder, full }) => (
    <div style={{ gridColumn: full ? 'span 2' : 'span 1' }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4A4A4A', marginBottom: 6 }}>{label}</label>
      <input type={type} name={name} value={form[name]} onChange={handleChange} placeholder={placeholder} className="input" />
    </div>
  );

  return (
    <div>
      <Navbar />
      <div style={{ background: '#FAF8F4', padding: '24px 0', borderBottom: '1px solid #E8E4DC' }}>
        <div className="container"><h1 style={{ fontSize: 36, fontFamily: 'Playfair Display' }}>My Profile</h1></div>
      </div>
      <div className="container" style={{ padding: '40px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 32, alignItems: 'start' }}>
          {/* Sidebar */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E8E4DC', padding: 28, textAlign: 'center' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'linear-gradient(135deg, #8B6914, #C4952A)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontSize: 32, fontWeight: 700,
              margin: '0 auto 16px'
            }}>{user?.name?.[0]?.toUpperCase()}</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1A1A1A', marginBottom: 4 }}>{user?.name}</h3>
            <p style={{ fontSize: 13, color: '#888', marginBottom: 16 }}>{user?.email}</p>
            <span style={{
              display: 'inline-block', padding: '4px 14px',
              background: user?.role === 'admin' ? '#8B6914' : '#E8F5E9',
              color: user?.role === 'admin' ? 'white' : '#2E7D32',
              borderRadius: 20, fontSize: 12, fontWeight: 700, textTransform: 'uppercase'
            }}>{user?.role}</span>
          </div>

          {/* Form */}
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #E8E4DC', padding: 32 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 28, fontFamily: 'DM Sans' }}>Personal Information</h3>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
                <Field label="Full Name" name="name" placeholder="Your name" full />
                <Field label="Phone" name="phone" type="tel" placeholder="+1 234 567 8900" />
                <div></div>

                <div style={{ gridColumn: 'span 2' }}>
                  <div style={{ borderTop: '1px solid #E8E4DC', margin: '8px 0 20px', position: 'relative' }}>
                    <span style={{ position: 'absolute', top: -10, left: 0, background: 'white', paddingRight: 12, fontSize: 13, fontWeight: 700, color: '#888' }}>Delivery Address</span>
                  </div>
                </div>

                <Field label="Street Address" name="address" placeholder="123 Main St" full />
                <Field label="City" name="city" placeholder="New York" />
                <Field label="State" name="state" placeholder="NY" />
                <Field label="ZIP Code" name="zip" placeholder="10001" />
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4A4A4A', marginBottom: 6 }}>Country</label>
                  <select name="country" value={form.country} onChange={handleChange} className="input">
                    <option value="US">United States</option>
                    <option value="UK">United Kingdom</option>
                    <option value="CA">Canada</option>
                    <option value="AU">Australia</option>
                    <option value="IN">India</option>
                  </select>
                </div>
              </div>

              <button type="submit" disabled={saving} className="btn btn-primary" style={{ gap: 8 }}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Profile;
