import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiChevronRight, FiCalendar, FiUser, FiArrowRight } from 'react-icons/fi';
import './Blog.css';

const posts = [
  { id: 1, cat: 'Chair Design', title: 'How to Choose the Perfect Chair for Your Home Office', excerpt: 'Working from home requires more than just a desk. The right chair can transform your productivity and comfort.', img: 'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=600', author: 'Alex Manie', date: '07 Jan, 2024' },
  { id: 2, cat: 'Sofa Design', title: 'The Art of Living Room Arrangement', excerpt: 'A well-arranged living room speaks volumes about your personality. Learn how to make the most of your space.', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600', author: 'Sofia Williams', date: '12 Jan, 2024' },
  { id: 3, cat: 'Interior Design', title: '2024 Furniture Trends You Need to Know', excerpt: 'From sustainable materials to bold colors, discover the trends shaping interior design this year.', img: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600', author: 'Marcus Chen', date: '18 Jan, 2024' },
  { id: 4, cat: 'Home Decor', title: 'Mixing Vintage and Modern: A Complete Guide', excerpt: 'Blending different eras of furniture is an art form. Here\'s how to do it without clashing.', img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600', author: 'James Torres', date: '22 Jan, 2024' },
];

export default function Blog() {
  return (
    <div className="blog-page">
      <div className="page-hero">
        <div className="container">
          <h1>Our Blog</h1>
          <div className="breadcrumb"><Link to="/">Home</Link><FiChevronRight size={14}/><span>Blog</span></div>
        </div>
      </div>

      <div className="container blog-main">
        <div className="blog-featured">
          <motion.div className="blog-big-card" initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}>
            <div className="big-card-img">
              <img src={posts[0].img} alt={posts[0].title} />
              <span className="blog-cat">{posts[0].cat}</span>
            </div>
            <div className="big-card-content">
              <div className="blog-meta-row">
                <span><FiUser size={12} /> {posts[0].author}</span>
                <span><FiCalendar size={12} /> {posts[0].date}</span>
              </div>
              <h2>{posts[0].title}</h2>
              <p>{posts[0].excerpt}</p>
              <Link to="#" className="btn btn-primary">Read More <FiArrowRight /></Link>
            </div>
          </motion.div>
        </div>

        <div className="blog-grid-posts">
          {posts.slice(1).map((post, i) => (
            <motion.div key={post.id} className="blog-post-card" initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} transition={{delay:i*0.1}} viewport={{once:true}}>
              <div className="post-img-wrap">
                <img src={post.img} alt={post.title} />
                <span className="blog-cat">{post.cat}</span>
              </div>
              <div className="post-content">
                <div className="blog-meta-row">
                  <span><FiUser size={12} /> {post.author}</span>
                  <span><FiCalendar size={12} /> {post.date}</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <Link to="#" className="read-more">Read More <FiArrowRight /></Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
