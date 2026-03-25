import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiChevronRight, FiMapPin, FiPhone, FiMail, FiClock, FiSend } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Contact.css';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    await new Promise(r => setTimeout(r, 1000));
    toast.success('Message sent! We\'ll get back to you soon.');
    setForm({ name: '', email: '', subject: '', message: '' });
    setSending(false);
  };

  return (
    <div className="contact-page">
      <div className="page-hero">
        <div className="container">
          <h1>Contact Us</h1>
          <div className="breadcrumb"><Link to="/">Home</Link><FiChevronRight size={14}/><span>Contact</span></div>
        </div>
      </div>

      <div className="container contact-layout">
        <motion.div className="contact-info" initial={{opacity:0,x:-30}} whileInView={{opacity:1,x:0}} viewport={{once:true}}>
          <span className="section-label">GET IN TOUCH</span>
          <h2>Let's Talk About Your Dream Space</h2>
          <p>Have questions about our products or need design advice? Our friendly team is here to help you create the perfect home.</p>

          {[
            { icon: FiMapPin, title: 'Visit Us', text: '4517 Washington Ave.\nManchester, Kentucky 39495' },
            { icon: FiPhone, title: 'Call Us', text: '+964 742 44 763\nMon - Sat: 9 AM - 5 PM' },
            { icon: FiMail, title: 'Email Us', text: 'hello@addina.com\nsupport@addina.com' },
            { icon: FiClock, title: 'Working Hours', text: 'Mon - Sat: 9:00 AM – 5:00 PM\nSun: Closed' },
          ].map((item, i) => (
            <div key={i} className="contact-item">
              <div className="contact-icon"><item.icon size={20} /></div>
              <div>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </motion.div>

        <motion.div className="contact-form-wrap" initial={{opacity:0,x:30}} whileInView={{opacity:1,x:0}} viewport={{once:true}}>
          <h2>Send a Message</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input className="form-input" placeholder="John Doe" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input className="form-input" placeholder="How can we help?" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea className="form-input" rows={5} placeholder="Tell us more..." value={form.message} onChange={e => setForm({...form, message: e.target.value})} required style={{resize:'vertical'}} />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{width:'100%'}} disabled={sending}>
              <FiSend /> {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
