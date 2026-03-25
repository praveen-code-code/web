import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiChevronRight, FiAward, FiHeart, FiUsers, FiTruck } from 'react-icons/fi';
import './About.css';

export default function About() {
  const team = [
    { name: 'Alexandra Reed', role: 'Founder & CEO', img: 'https://images.unsplash.com/photo-1494790108755-2616b612a830?w=200' },
    { name: 'Marcus Chen', role: 'Head of Design', img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200' },
    { name: 'Sofia Williams', role: 'Product Manager', img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200' },
    { name: 'James Torres', role: 'Customer Success', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200' },
  ];

  const values = [
    { icon: FiAward, title: 'Premium Quality', desc: 'Every piece is crafted with meticulous attention to detail.' },
    { icon: FiHeart, title: 'Passion for Design', desc: 'We believe your home should tell your unique story.' },
    { icon: FiUsers, title: 'Customer First', desc: 'Your satisfaction is the foundation of everything we do.' },
    { icon: FiTruck, title: 'Reliable Delivery', desc: 'Fast, secure shipping to your doorstep worldwide.' },
  ];

  return (
    <div className="about-page">
      <div className="page-hero">
        <div className="container">
          <h1>About Addina</h1>
          <div className="breadcrumb"><Link to="/">Home</Link><FiChevronRight size={14}/><span>About</span></div>
        </div>
      </div>

      <section className="about-hero">
        <div className="container about-grid">
          <motion.div initial={{opacity:0,x:-30}} whileInView={{opacity:1,x:0}} transition={{duration:0.6}} viewport={{once:true}}>
            <span className="section-label">OUR STORY</span>
            <h2 className="section-title">Crafting Spaces That Inspire</h2>
            <p>Founded in 2018, Addina began with a simple vision: to make beautiful, well-crafted furniture accessible to everyone. We believe that your home is your sanctuary, and every piece of furniture should reflect your personality and enhance your life.</p>
            <p style={{marginTop:'16px',color:'var(--muted)'}}>Today, we work with skilled artisans and sustainable suppliers from around the world to bring you furniture that combines timeless design with modern functionality.</p>
            <Link to="/shop" className="btn btn-primary btn-lg" style={{marginTop:'32px'}}>Explore Our Collection</Link>
          </motion.div>
          <motion.div initial={{opacity:0,x:30}} whileInView={{opacity:1,x:0}} transition={{duration:0.6}} viewport={{once:true}}>
            <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600" alt="Our Workshop" className="about-img" />
          </motion.div>
        </div>
      </section>

      <section className="values-section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">OUR VALUES</span>
            <h2 className="section-title">What Drives Us</h2>
          </div>
          <div className="values-grid">
            {values.map((v, i) => (
              <motion.div key={i} className="value-card" initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} transition={{delay:i*0.1}} viewport={{once:true}}>
                <div className="value-icon"><v.icon size={28} /></div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="team-section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">OUR TEAM</span>
            <h2 className="section-title">Meet the Experts</h2>
          </div>
          <div className="team-grid">
            {team.map((m, i) => (
              <motion.div key={i} className="team-card" initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} transition={{delay:i*0.1}} viewport={{once:true}}>
                <img src={m.img} alt={m.name} />
                <h3>{m.name}</h3>
                <span>{m.role}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="container">
          <div className="stats-banner">
            {[['10K+', 'Happy Customers'], ['500+', 'Products'], ['50+', 'Countries'], ['99%', 'Satisfaction']].map(([num, label], i) => (
              <div key={i} className="stat-item">
                <strong>{num}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
