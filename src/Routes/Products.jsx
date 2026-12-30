"use client";

import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useState, useEffect, useMemo } from "react";

function Products({ products: allItems, categories }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeSubCategory, setActiveSubCategory] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");
  const [sortBy, setSortBy] = useState("popularity");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const productsPerPage = 6;

  // Group the flat product list into category -> sub category
  const products = useMemo(() => Object.fromEntries(categories.map((category) => {
    const items = allItems.filter((p) => p.category === category.key);
    const names = [...new Set(items.map((p) => p.subCategory).filter(Boolean))];
    return [category.key, {
      name: category.name,
      icon: category.icon,
      subCategories: names.map((name) => ({ name, items: items.filter((p) => p.subCategory === name) })),
    }];
  })), [allItems, categories]);

  const getAllProducts = () => [...allItems];

  // Apply all filters
  const applyFilters = () => {
    let result = getAllProducts();

    if (activeCategory !== "all") {
      result = result.filter(item => item.category === activeCategory);
    }

    if (activeSubCategory !== "all") {
      result = result.filter(item => item.subCategory === activeSubCategory);
    }

    if (selectedTag !== "all") {
      if (selectedTag === "Best Seller") {
        result = result.filter(item => item.badge === "Best Seller");
      } else if (selectedTag === "Popular") {
        result = result.filter(item => item.badge === "Popular");
      } else if (selectedTag === "New") {
        result = result.filter(item => item.badge === "New");
      } else if (selectedTag === "Premium") {
        result = result.filter(item => item.price >= 50000);
      } else if (selectedTag === "Heavy Duty") {
        result = result.filter(item => item.specs.some(spec => spec.includes("Heavy") || spec.includes("Industrial")));
      }
    }

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        result.sort((a, b) => b.id - a.id);
        break;
      default:
        result.sort((a, b) => b.reviews - a.reviews);
        break;
    }

    return result;
  };

  const filteredProducts = applyFilters();

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, activeSubCategory, selectedTag, sortBy]);

  // Pagination
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Open product detail modal
  const openProductDetail = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  // Close product detail modal
  const closeProductDetail = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
    document.body.style.overflow = 'auto';
  };

  // Get category name
  const getCategoryName = () => {
    if (activeCategory === "all") return "All Products";
    return products[activeCategory]?.name || "Products";
  };

  // Get sub-categories for sidebar
  const getSubCategories = () => {
    if (activeCategory === "all") return [];
    const category = products[activeCategory];
    return category ? category.subCategories : [];
  };

  // Clear all filters
  const clearFilters = () => {
    setActiveCategory("all");
    setActiveSubCategory("all");
    setSelectedTag("all");
    setSortBy("popularity");
  };

  // Handle tag click
  const handleTagClick = (tag) => {
    if (selectedTag === tag) {
      setSelectedTag("all");
    } else {
      setSelectedTag(tag);
    }
  };

  return (
    <>
      <Navbar />
      <main className="products-page">
        {/* Hero Section */}
        <section className="products-hero">
          <div className="products-container">
            <div className="products-hero-content">
              <h1>Our Products</h1>
              <p>
                Premium quality inverters, Stabilizer, transformer, batteries, generators, 
                and hybrid systems for all your power needs
              </p>
            </div>
          </div>
        </section>

        {/* Products Section with Sidebar */}
        <section className="products-main">
          <div className="products-container">
            <div className="products-layout">
              {/* Sidebar */}
              <aside className="products-sidebar">
                <div className="products-sidebar-header">
                  <h3>Categories</h3>
                  <span className="products-count">{filteredProducts.length} Products</span>
                </div>

                <div className="products-sidebar-categories">
                  <button 
                    className={`products-category-btn ${activeCategory === "all" ? "active" : ""}`}
                    onClick={() => { setActiveCategory("all"); setActiveSubCategory("all"); }}
                  >
                    <span>📦</span>
                    All Products
                    <span className="products-category-count">{getAllProducts().length}</span>
                  </button>
                  
                  {Object.entries(products).map(([key, category]) => {
                    const count = allItems.filter((p) => p.category === key).length;
                    return (
                      <button 
                        key={key}
                        className={`products-category-btn ${activeCategory === key ? "active" : ""}`}
                        onClick={() => { setActiveCategory(key); setActiveSubCategory("all"); }}
                      >
                        <span>{category.icon}</span>
                        {category.name}
                        <span className="products-category-count">{count}</span>
                      </button>
                    );
                  })}
                </div>

                {activeCategory !== "all" && (
                  <div className="products-sidebar-subcategories">
                    <h4>Sub Categories</h4>
                    <button 
                      className={`products-subcategory-btn ${activeSubCategory === "all" ? "active" : ""}`}
                      onClick={() => setActiveSubCategory("all")}
                    >
                      All {products[activeCategory]?.name}
                    </button>
                    {getSubCategories().map(sub => (
                      <button 
                        key={sub.name}
                        className={`products-subcategory-btn ${activeSubCategory === sub.name ? "active" : ""}`}
                        onClick={() => setActiveSubCategory(sub.name)}
                      >
                        {sub.name}
                        <span className="products-subcategory-count">{sub.items.length}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="products-sidebar-tags">
                  <h4>Popular Tags</h4>
                  <div className="products-tags">
                    <span 
                      className={`products-tag ${selectedTag === "Best Seller" ? "active" : ""}`}
                      onClick={() => handleTagClick("Best Seller")}
                    >
                      Best Seller
                    </span>
                    <span 
                      className={`products-tag ${selectedTag === "New" ? "active" : ""}`}
                      onClick={() => handleTagClick("New")}
                    >
                      New
                    </span>
                    <span 
                      className={`products-tag ${selectedTag === "Popular" ? "active" : ""}`}
                      onClick={() => handleTagClick("Popular")}
                    >
                      Popular
                    </span>
                    <span 
                      className={`products-tag ${selectedTag === "Premium" ? "active" : ""}`}
                      onClick={() => handleTagClick("Premium")}
                    >
                      Premium
                    </span>
                    <span 
                      className={`products-tag ${selectedTag === "Heavy Duty" ? "active" : ""}`}
                      onClick={() => handleTagClick("Heavy Duty")}
                    >
                      Heavy Duty
                    </span>
                  </div>
                </div>

                {(activeCategory !== "all" || activeSubCategory !== "all" || selectedTag !== "all") && (
                  <button className="products-clear-filters" onClick={clearFilters}>
                    Clear All Filters ✕
                  </button>
                )}

                <div className="products-sidebar-contact">
                  <h4>Need Help?</h4>
                  <p>Our experts are here to help you choose the right product</p>
                  <button className="products-sidebar-contact-btn" onClick={() => window.location.href = "/contact"}>
                    Call Now
                  </button>
                </div>
              </aside>

              {/* Products Grid */}
              <div className="products-content">
                <div className="products-header">
                  <div>
                    <h2>{getCategoryName()}</h2>
                    <p className="products-header-sub">{filteredProducts.length} products available</p>
                  </div>
                  <div className="products-sort">
                    <label>Sort by:</label>
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                      <option value="popularity">Popularity</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Rating</option>
                      <option value="newest">Newest</option>
                    </select>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="products-empty">
                    <span>🔍</span>
                    <h3>No products found</h3>
                    <p>Try adjusting your filters or search for different products</p>
                    <button className="products-empty-btn" onClick={clearFilters}>
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="products-grid">
                      {currentProducts.map(product => (
                        <div className="products-card" key={product.id} onClick={() => openProductDetail(product)} style={{ cursor: 'pointer' }}>
                          {product.badge && (
                            <span className={`products-badge products-badge-${product.badge.toLowerCase().replace(' ', '-')}`}>
                              {product.badge}
                            </span>
                          )}
                          <div className="products-card-image">
                            <img src={product.image} alt={product.name} />
                            <div className="products-card-actions">
                              <button className="products-card-action" onClick={(e) => { e.stopPropagation(); alert('Added to wishlist!'); }} title="Add to Wishlist">❤️</button>
                              <button className="products-card-action" onClick={(e) => { e.stopPropagation(); openProductDetail(product); }} title="Quick View">🔍</button>
                              <button className="products-card-action" onClick={(e) => { e.stopPropagation(); alert('Added to compare!'); }} title="Compare">🔄</button>
                            </div>
                          </div>
                          <div className="products-card-body">
                            <h3 className="products-card-title">{product.name}</h3>
                            <div className="products-card-rating">
                              <span className="products-stars">
                                {'⭐'.repeat(Math.floor(product.rating))}
                                {product.rating % 1 >= 0.5 ? '⭐' : ''}
                              </span>
                              <span className="products-rating-text">{product.rating} ({product.reviews} reviews)</span>
                            </div>
                            <div className="products-card-specs">
                              {product.specs.map((spec, index) => (
                                <span key={index} className="products-spec">{spec}</span>
                              ))}
                            </div>
                            <div className="products-card-features">
                              {product.features.map((feature, index) => (
                                <span key={index} className="products-feature">✓ {feature}</span>
                              ))}
                            </div>
                            <div className="products-card-footer">
                              <div className="products-card-buttons">
                                <button className="products-card-add" onClick={(e) => { e.stopPropagation(); alert(`Added ${product.name} to cart!`); }}>
                                  Add to Cart
                                </button>
                                <button className="products-card-view" onClick={(e) => { e.stopPropagation(); openProductDetail(product); }}>
                                  View
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="products-pagination">
                        <button 
                          className="products-pagination-btn"
                          onClick={() => paginate(currentPage - 1)}
                          disabled={currentPage === 1}
                        >
                          Previous
                        </button>
                        
                        {[...Array(totalPages)].map((_, index) => {
                          const pageNumber = index + 1;
                          if (
                            pageNumber === 1 ||
                            pageNumber === totalPages ||
                            (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                          ) {
                            return (
                              <button
                                key={pageNumber}
                                className={`products-pagination-btn ${currentPage === pageNumber ? "active" : ""}`}
                                onClick={() => paginate(pageNumber)}
                              >
                                {pageNumber}
                              </button>
                            );
                          } else if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                            return <span key={pageNumber} className="products-pagination-dots">...</span>;
                          }
                          return null;
                        })}
                        
                        <button 
                          className="products-pagination-btn"
                          onClick={() => paginate(currentPage + 1)}
                          disabled={currentPage === totalPages}
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Product Detail Modal */}
        {isModalOpen && selectedProduct && (
          <div className="products-modal-overlay" onClick={closeProductDetail}>
            <div className="products-modal" onClick={(e) => e.stopPropagation()}>
              <button className="products-modal-close" onClick={closeProductDetail}>✕</button>
              
              <div className="products-modal-content">
                <div className="products-modal-left">
                  <div className="products-modal-image-main">
                    <img src={selectedProduct.image} alt={selectedProduct.name} />
                  </div>
                  <div className="products-modal-thumbnails">
                    {selectedProduct.images && selectedProduct.images.map((img, index) => (
                      <img key={index} src={img} alt={`${selectedProduct.name} ${index + 1}`} />
                    ))}
                    {(!selectedProduct.images || selectedProduct.images.length === 0) && (
                      <>
                        <img src={selectedProduct.image} alt="Product view 1" />
                        <img src={selectedProduct.image} alt="Product view 2" />
                        <img src={selectedProduct.image} alt="Product view 3" />
                      </>
                    )}
                  </div>
                </div>
                
                <div className="products-modal-right">
                  {selectedProduct.badge && (
                    <span className={`products-modal-badge products-badge-${selectedProduct.badge.toLowerCase().replace(' ', '-')}`}>
                      {selectedProduct.badge}
                    </span>
                  )}
                  <h2 className="products-modal-title">{selectedProduct.name}</h2>
                  
                  <div className="products-modal-rating">
                    <span className="products-stars">
                      {'⭐'.repeat(Math.floor(selectedProduct.rating))}
                      {selectedProduct.rating % 1 >= 0.5 ? '⭐' : ''}
                    </span>
                    <span className="products-rating-text">{selectedProduct.rating} ({selectedProduct.reviews} reviews)</span>
                  </div>
                  
                  <p className="products-modal-description">{selectedProduct.description}</p>
                  
                  <div className="products-modal-specs">
                    <h4>Technical Specifications</h4>
                    <div className="products-modal-specs-grid">
                      {selectedProduct.fullSpecs && selectedProduct.fullSpecs.map((spec, index) => (
                        <div key={index} className="products-modal-spec-item">
                          <span className="products-modal-spec-label">{spec.label}</span>
                          <span className="products-modal-spec-value">{spec.value}</span>
                        </div>
                      ))}
                      {(!selectedProduct.fullSpecs || selectedProduct.fullSpecs.length === 0) && (
                        selectedProduct.specs.map((spec, index) => (
                          <div key={index} className="products-modal-spec-item">
                            <span className="products-modal-spec-label">Feature</span>
                            <span className="products-modal-spec-value">{spec}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  
                  <div className="products-modal-features">
                    <h4>Key Features</h4>
                    <ul>
                      {selectedProduct.features.map((feature, index) => (
                        <li key={index}>✓ {feature}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="products-modal-actions">
                    <button className="products-modal-add-cart" onClick={() => alert(`Added ${selectedProduct.name} to cart!`)}>
                      Add to Cart
                    </button>
                    <button className="products-modal-buy" onClick={() => alert(`Proceeding to buy ${selectedProduct.name}`)}>
                      Buy Now
                    </button>
                  </div>
                  
                  <div className="products-modal-extra">
                    <div className="products-modal-extra-item">
                      <span>🚚</span>
                      <div>
                        <strong>Free Delivery</strong>
                        <p>On orders above ₹50,000</p>
                      </div>
                    </div>
                    <div className="products-modal-extra-item">
                      <span>🔄</span>
                      <div>
                        <strong>7-Day Return</strong>
                        <p>Hassle-free returns policy</p>
                      </div>
                    </div>
                    <div className="products-modal-extra-item">
                      <span>🛡️</span>
                      <div>
                        <strong>Warranty</strong>
                        <p>Full manufacturer warranty</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default Products;
