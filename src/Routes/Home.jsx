"use client";

import useQuerySubmit from "../lib/useQuerySubmit";
// Home.jsx - Enhanced Hero Section with More Content

import { useState, useEffect, createContext, useRef } from 'react';
import Navbar from '../components/Navbar';
import ProductDetail from '../components/ProductDetail';
import Footer from '../components/Footer';
import Chatbot from '../Routes/Chatbot';

// Create context for product modal/sidebar
export const UIContext = createContext();

function Home({ products, categories }) {
  const submitQuery = useQuerySubmit("home");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [counters, setCounters] = useState({ customers: 0, projects: 0, satisfaction: 0 });
  const [isCounterVisible, setIsCounterVisible] = useState(false);
  const counterRef = useRef(null);

  const openProductDetail = (product) => {
    setSelectedProduct(product);
    setIsSidebarOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeProductDetail = () => {
    setIsSidebarOpen(false);
    setTimeout(() => setSelectedProduct(null), 300);
    document.body.style.overflow = 'auto';
  };

  const [particles, setParticles] = useState([]);
  useEffect(() => {
    setParticles(Array.from({ length: 25 }, () => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 10}s`,
      width: `${Math.random() * 10 + 2}px`,
      height: `${Math.random() * 10 + 2}px`,
      opacity: Math.random() * 0.5 + 0.1
    })));
  }, []);

  // Close on escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isSidebarOpen) closeProductDetail();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isSidebarOpen]);

  // Animation on scroll
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Counter animation for hero stats
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsCounterVisible(true);
        }
      },
      { threshold: 0.5 }
    );

    if (counterRef.current) {
      observer.observe(counterRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isCounterVisible) return;

    const duration = 2000;
    const startTime = Date.now();
    const targetCustomers = 500;
    const targetProjects = 150;
    const targetSatisfaction = 99;

    const animateCounter = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);

      setCounters({
        customers: Math.floor(easeOut * targetCustomers),
        projects: Math.floor(easeOut * targetProjects),
        satisfaction: Math.floor(easeOut * targetSatisfaction)
      });

      if (progress < 1) {
        requestAnimationFrame(animateCounter);
      }
    };

    animateCounter();
  }, [isCounterVisible]);

  // ProductDetail expects no numeric price on the home page sidebar
  const homeProducts = products.map(({ price, oldPrice, homeImage, ...p }) => {
    const main = homeImage || p.image;
    return {
      ...p,
      images: [main, ...p.images.filter((img) => img !== main)],
      specifications: Object.fromEntries(p.fullSpecs.map((s) => [s.label, s.value])),
    };
  });

  return (
    <UIContext.Provider value={{ openProductDetail, selectedProduct, closeProductDetail }}>
      <div className="App">
        <Navbar />
        <Chatbot products={products} />

        <main>
          {/* Enhanced Hero Section with More Content */}
          <section id="home" className="hero">
            <div className="hero-overlay"></div>
            <div className="hero-bg-image"></div>

            {/* Animated Gradient Orbs */}
            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>
            <div className="orb orb-3"></div>

            {/* Floating Particles */}
            <div className="particles">
              {particles.map((style, i) => (
                <div key={i} className="particle" style={style}></div>
              ))}
            </div>

            <div className="hero-content">
              <div className="hero-badge">
                ⚡ Powering Innovation Since 2010
                <span className="badge-pulse"></span>
              </div>

              <h1 className="hero-title">
                <span className="word">Power</span>
                <span className="word">Your</span>
                <span className="word">Future</span>
                <span className="word">with</span>
                <span className="word highlight">Clean</span>
                <span className="word highlight">Energy</span>
              </h1>

              <p className="hero-subtitle">
                Premium Stabilizers, UPS Systems, Inverters &amp; Battery Storage
                <span className="typewriter">  &nbsp;for Homes &amp; Businesses</span>
              </p>

              {/* Trust Badges */}
              <div className="trust-badges">
                <div className="trust-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <span>ISO 9001:2015</span>
                </div>
                <div className="trust-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <span>Certified Quality</span>
                </div>
                <div className="trust-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>24/7 Support</span>
                </div>
              </div>

              <div className="hero-buttons">
                <button className="btn-primary" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>
                  Get Free Consultation
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>
                <button className="btn-secondary" onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}>
                  Explore Products
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              </div>

              {/* Floating Product Showcase */}
              <div className="floating-products">
                <div className="floating-product float-1">
                  <span className="fp-icon">⚡</span>
                  <span className="fp-label">Stabilizers</span>
                </div>
                <div className="floating-product float-2">
                  <span className="fp-icon">🔋</span>
                  <span className="fp-label">UPS Systems</span>
                </div>
                <div className="floating-product float-3">
                  <span className="fp-icon">🔄</span>
                  <span className="fp-label">Inverters</span>
                </div>
                <div className="floating-product float-4">
                  <span className="fp-icon">⚙️</span>
                  <span className="fp-label">Transformers</span>
                </div>
              </div>

              {/* Enhanced Stats with Animated Counters */}
              <div className="hero-stats" ref={counterRef}>
                <div className="stat">
                  <h3>
                    <span className="counter">{counters.customers}</span>
                    <span className="counter-suffix">+</span>
                  </h3>
                  <p>Happy Customers</p>
                  <div className="stat-bar">
                    <div className="stat-bar-fill" style={{ width: '96%' }}></div>
                  </div>
                </div>
                <div className="stat">
                  <h3>
                    <span className="counter">{counters.projects}</span>
                    <span className="counter-suffix">+</span>
                  </h3>
                  <p>Projects Completed</p>
                  <div className="stat-bar">
                    <div className="stat-bar-fill" style={{ width: '92%' }}></div>
                  </div>
                </div>
                <div className="stat">
                  <h3>
                    <span className="counter">{counters.satisfaction}</span>
                    <span className="counter-suffix">%</span>
                  </h3>
                  <p>Customer Satisfaction</p>
                  <div className="stat-bar">
                    <div className="stat-bar-fill" style={{ width: '99%' }}></div>
                  </div>
                </div>
              </div>

              {/* Bottom Info Bar */}
              <div className="hero-info-bar">
                <div className="info-item">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>Pan India Service Network</span>
                </div>
                <div className="info-item">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                    <line x1="8" y1="21" x2="16" y2="21" />
                    <line x1="12" y1="17" x2="12" y2="21" />
                  </svg>
                  <span>15+ Years Experience</span>
                </div>
                <div className="info-item">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <polyline points="9 12 11 14 15 10" />
                  </svg>
                  <span>Warranty up to 10 Years</span>
                </div>
              </div>
            </div>

            <div className="scroll-indicator">
              <span>Scroll to Explore</span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </section>

          {/* Products Section */}
          <section id="products" className="section products">
            <div className="container">
              <div className="section-header animate-on-scroll">
                <span className="section-tag">Our Collection</span>
                <h2 className="section-title">Premium Power Solutions</h2>
                <p className="section-subtitle">Cutting-edge technology for all your energy needs</p>
              </div>

              {categories.map((category) => {
                const items = homeProducts.filter((p) => p.category === category.key);
                if (!items.length) return null;
                return (
                  <div className="product-category" key={category.key}>
                    <h3 className="category-title animate-on-scroll">{category.homeTitle || category.name}</h3>
                    <div className="products-grid">
                      {items.map(product => (
                        <div key={product.id} className="product-card animate-on-scroll" onClick={() => openProductDetail(product)}>
                          {product.badge && <span className="product-badge">{product.badge}</span>}
                          <div className="product-img-placeholder" style={{ backgroundImage: `url("${product.images[0]}")` }}></div>
                          <div className="product-info">
                            <div className="product-rating">
                              <span>★</span> {product.rating} ({product.reviews} reviews)
                            </div>
                            <h4>{product.name}</h4>
                            <p>{product.description}</p>
                            <ul className="product-features">
                              {product.features.slice(0, 2).map((f, i) => <li key={i}>{f}</li>)}
                            </ul>
                            <button className="view-details-btn" onClick={(e) => { e.stopPropagation(); openProductDetail(product); }}>
                              View Details <span>→</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* About Us Section */}
          <section id="about" className="section about">
            <div className="container">
              <div className="section-header animate-on-scroll">
                <span className="section-tag">About Us</span>
                <h2 className="section-title">Powering Progress Since 2010</h2>
                <p className="section-subtitle">Leading the way in sustainable energy solutions</p>
              </div>
              <div className="about-content">
                <div className="about-text animate-on-scroll">
                  <p>BERC Group is a premier provider of innovative power solutions, specializing in solar energy systems, advanced inverters, and reliable generators. With over a decade of experience, we've helped thousands of customers achieve energy independence and reduce their carbon footprint.</p>
                  <div className="about-features">
                    <div className="feature"><span className="feature-icon">✓</span><span>ISO 9001:2015 Certified</span></div>
                    <div className="feature"><span className="feature-icon">✓</span><span>15+ Years of Excellence</span></div>
                    <div className="feature"><span className="feature-icon">✓</span><span>Pan India Service Network</span></div>
                  </div>
                </div>
                <div className="about-stats animate-on-scroll">
                  <div className="stat-card"><h4>80+</h4><p>Expert Engineers</p></div>
                  <div className="stat-card"><h4>2500+</h4><p>Installations</p></div>
                  <div className="stat-card"><h4>99%</h4><p>Customer Satisfaction</p></div>
                </div>
              </div>
            </div>
          </section>

          {/* Infrastructure Section */}
          <section id="infrastructure" className="section infrastructure">
            <div className="container">
              <div className="section-header animate-on-scroll">
                <span className="section-tag">Infrastructure</span>
                <h2 className="section-title">State-of-the-Art Facilities</h2>
                <p className="section-subtitle">Modern facilities ensuring quality and innovation</p>
              </div>
              <div className="infrastructure-grid">
                <div className="infra-card animate-on-scroll"><div className="infra-icon">🏭</div><h3>Manufacturing Unit</h3><p>75,000 sq. ft. advanced manufacturing facility</p></div>
                <div className="infra-card animate-on-scroll"><div className="infra-icon">🔬</div><h3>R&D Center</h3><p>Dedicated research lab for cutting-edge solutions</p></div>
                <div className="infra-card animate-on-scroll"><div className="infra-icon">📦</div><h3>Warehouse</h3><p>Large-scale inventory with 24/7 logistics</p></div>
                <div className="infra-card animate-on-scroll"><div className="infra-icon">🎓</div><h3>Training Center</h3><p>Professional training for technicians</p></div>
              </div>
            </div>
          </section>

          {/* Services Section */}
          <section id="service" className="section services">
            <div className="container">
              <div className="section-header animate-on-scroll">
                <span className="section-tag">Services</span>
                <h2 className="section-title">Comprehensive Support</h2>
                <p className="section-subtitle">From consultation to maintenance, we've got you covered</p>
              </div>
              <div className="services-grid">
                <div className="service-card animate-on-scroll"><div className="service-icon">🔧</div><h3>Professional Installation</h3><p>Expert installation by certified technicians</p><ul><li>Site survey & assessment</li><li>Safety certification</li></ul></div>
                <div className="service-card animate-on-scroll"><div className="service-icon">🛠️</div><h3>Regular Maintenance</h3><p>Preventive maintenance for optimal performance</p><ul><li>Quarterly inspections</li><li>Performance optimization</li></ul></div>
                <div className="service-card animate-on-scroll"><div className="service-icon">📞</div><h3>24/7 Technical Support</h3><p>Round-the-clock assistance</p><ul><li>Emergency response</li><li>Remote diagnostics</li></ul></div>
                <div className="service-card animate-on-scroll"><div className="service-icon">💡</div><h3>Free Consultation</h3><p>Expert advice on power solutions</p><ul><li>Load analysis</li><li>System design</li></ul></div>
                <div className="service-card animate-on-scroll"><div className="service-icon">🚨</div><h3>Emergency Repair</h3><p>Quick response for breakdowns</p><ul><li>4-hour response time</li><li>Spare parts availability</li></ul></div>
                <div className="service-card animate-on-scroll"><div className="service-icon">📊</div><h3>Performance Audit</h3><p>Regular system evaluation</p><ul><li>Energy efficiency check</li><li>Cost-saving analysis</li></ul></div>
              </div>
            </div>
          </section>

          {/* Clientele Section */}
          <section id="clientele" className="section clientele">
            <div className="container">
              <div className="section-header animate-on-scroll">
                <span className="section-tag">Our Clients</span>
                <h2 className="section-title">Trusted By Industry Leaders</h2>
                <p className="section-subtitle">Our prestigious clientele across various sectors</p>
              </div>
              <div className="clients-grid">
                <div className="client-card animate-on-scroll">🏭 Muthoot Finance Limited</div>
                <div className="client-card animate-on-scroll">🏢 State Bank of India</div>
                <div className="client-card animate-on-scroll">🏗️ Muthoot Homefin India Limited</div>
                <div className="client-card animate-on-scroll">🏨 Satya Microcapital Pvt. Ltd.</div>
                <div className="client-card animate-on-scroll">🏥 Shri Narayan Hospital</div>
                
              </div>
            </div>
          </section>

          {/* Testimonials Section */}
          <section id="testimonials" className="section testimonials">
            <div className="container">
              <div className="section-header animate-on-scroll">
                <span className="section-tag">Testimonials</span>
                <h2 className="section-title">What Our Customers Say</h2>
                <p className="section-subtitle">Real experiences from satisfied clients</p>
              </div>
              <div className="testimonials-grid">
                <div className="testimonial-card animate-on-scroll">
                  <div className="testimonial-content">
                    <p>"BERC Group transformed our factory's power infrastructure. Their solar solution reduced our electricity bills by 60%!"</p>
                  </div>
                  <div className="testimonial-author">
                    <strong>Rajesh Kumar</strong>
                    <span>Manufacturing Director</span>
                    <div className="rating">★★★★★</div>
                  </div>
                </div>
                <div className="testimonial-card animate-on-scroll">
                  <div className="testimonial-content">
                    <p>"Excellent service and support team. They installed our solar system within 3 days."</p>
                  </div>
                  <div className="testimonial-author">
                    <strong>Priya Sharma</strong>
                    <span>Homeowner</span>
                    <div className="rating">★★★★★</div>
                  </div>
                </div>
                <div className="testimonial-card animate-on-scroll">
                  <div className="testimonial-content">
                    <p>"The generator we purchased has been running flawlessly for 2 years."</p>
                  </div>
                  <div className="testimonial-author">
                    <strong>Mohan Das</strong>
                    <span>Hospital Administrator</span>
                    <div className="rating">★★★★☆</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Business Opportunities */}
          <section id="opportunities" className="section opportunities">
            <div className="container">
              <div className="section-header animate-on-scroll">
                <span className="section-tag">Partnerships</span>
                <h2 className="section-title">Business Opportunities</h2>
                <p className="section-subtitle">Partner with us to grow together</p>
              </div>
              <div className="opportunities-grid">
                <div className="opportunity-card animate-on-scroll"><h3>🚀 Become a Dealer</h3><p>Join our dealer network</p><ul><li>High profit margins</li><li>Marketing support</li></ul><button className="opp-btn">Apply Now</button></div>
                <div className="opportunity-card animate-on-scroll"><h3>🤝 Channel Partners</h3><p>Collaborate for large-scale projects</p><ul><li>Exclusive territories</li><li>Joint marketing</li></ul><button className="opp-btn">Partner With Us</button></div>
                </div>
            </div>
          </section>

          {/* Support Section */}
          <section id="support" className="section support">
            <div className="container">
              <div className="section-header animate-on-scroll">
                <span className="section-tag">Support</span>
                <h2 className="section-title">Customer Support</h2>
                <p className="section-subtitle">We're here to help you 24/7</p>
              </div>
              <div className="support-grid">
                <div className="support-card animate-on-scroll"><div className="support-icon">📞</div><h3>Call Us</h3><p>+91-9760401780, +91-9873890236</p></div>
                <div className="support-card animate-on-scroll"><div className="support-icon">✉️</div><h3>Email Us</h3><p>bestelectricrepairingcenter@gmail.com</p></div>
                <div className="support-card animate-on-scroll"><div className="support-icon">💬</div><h3>Live Chat</h3><p>Available 24/7</p></div>
                <div className="support-card animate-on-scroll"><div className="support-icon">📱</div><h3>WhatsApp</h3><p>+91-9760401780</p></div>
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <section id="contact" className="section contact">
            <div className="container">
              <div className="section-header animate-on-scroll">
                <span className="section-tag">Contact</span>
                <h2 className="section-title">Get In Touch</h2>
                <p className="section-subtitle">We'd love to hear from you</p>
              </div>
              <div className="contact-wrapper animate-on-scroll">
                <div className="contact-info">
                  <h3>Contact Information</h3>
                  <div className="info-item"><span>📍</span><div><strong>Head Office</strong><p>Best Electric & Repairing Center, Sarvodaya Colony, Meerut Road, Hapur - 245101</p></div></div>
                  <div className="info-item"><span>📞</span><div><strong>Phone</strong><p>+91 9760401780, +91 9873890236</p></div></div>
                  <div className="info-item"><span>✉️</span><div><strong>Email</strong><p>bestelectricrepairingcenter@gmail.com</p></div></div>
                  <div className="working-hours"><h4>Working Hours</h4><p>Monday - Friday: 9:00 AM - 7:00 PM</p><p>Saturday: 10:00 AM - 5:00 PM</p></div>
                </div>
                <form
                  className="contact-form"
                  onSubmit={submitQuery}
                >



                  <input
                    type="text"
                    name="Full Name"
                    placeholder="Your Name"
                    required
                  />

                  <input
                    type="email"
                    name="Email"
                    placeholder="Your Email"
                    required
                  />

                  <input
                    type="tel"
                    name="Phone Number"
                    placeholder="Phone Number"
                  />

                  <select name="Service">
                    <option value="">Select Service</option>
                    <option>Solar Installation</option>
                    <option>Generator Purchase</option>
                    <option>Servo Stabilizer Purchase</option>
                    <option>Transformer Purchase</option>
                    <option>Servo Stabilizer Installation</option>
                    <option>Transformer Installation</option>
                  </select>

                  <textarea
                    name="Message"
                    rows="5"
                    placeholder="Your Message"
                  ></textarea>

                  <button
                    type="submit"
                    className="submit-btn"
                  >
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </section>
        </main>

        <Footer />
        {/* Product Detail Sidebar */}
        <ProductDetail product={selectedProduct} isOpen={isSidebarOpen} onClose={closeProductDetail} />
      </div>
    </UIContext.Provider>
  );
}

export default Home;

