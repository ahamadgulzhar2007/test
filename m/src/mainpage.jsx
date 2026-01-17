import React, { useState, useEffect, useRef, useContext } from 'react';
import './mainpage.css';
import { Link } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Header from './components/Header/Header';

const getProductImageUrl = (p, slot = 1) => {
  if (!p) return '/placeholder.png';
  const timestamp = Date.now();

  if (slot === 1) {
    if (p.imageData) return `/api/images/get/${p.id}?t=${timestamp}`;
    return p.image || '/placeholder.png';
  }
  return null;
};

const getSlideshowImageUrl = (slide) => {
  if (!slide) return '/placeholder.png';
  const timestamp = Date.now();
  if (slide.imageData) return `/api/images/slideshow/${slide._id}?t=${timestamp}`;
  return slide.image || slide.img || slide.src || "/placeholder.png";
};

const Mainpage = ({ products = [], slideshowImages = [], isLoading = false }) => {
  const { userInfo, logout } = useContext(AuthContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showNoResults, setShowNoResults] = useState(false);
  const autoPlayRef = useRef(null);

  // Sync searchTerm with URL if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const searchParam = params.get('search');
    if (searchParam) {
      handleSearch(searchParam);
    }
  }, []);

  // Auto-play slideshow
  useEffect(() => {
    const startAutoPlay = () => {
      autoPlayRef.current = setInterval(() => {
        const slideCount = slideshowImages && slideshowImages.length > 0 ? slideshowImages.length : 3;
        setCurrentIndex((prevIndex) => (prevIndex + 1) % slideCount);
      }, 5000);
    };
    startAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [slideshowImages]);

  // Manual slide navigation
  const handleArrowClick = (newIndex) => {
    setCurrentIndex(newIndex);
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    setTimeout(() => {
      autoPlayRef.current = setInterval(() => {
        const slideCount = slideshowImages && slideshowImages.length > 0 ? slideshowImages.length : 3;
        setCurrentIndex((prevIndex) => (prevIndex + 1) % slideCount);
      }, 5000);
    }, 15000);
  };

  const nextSlide = () => {
    const slideCount = slideshowImages && slideshowImages.length > 0 ? slideshowImages.length : 3;
    handleArrowClick((currentIndex + 1) % slideCount);
  };

  const prevSlide = () => {
    const slideCount = slideshowImages && slideshowImages.length > 0 ? slideshowImages.length : 3;
    handleArrowClick((currentIndex - 1 + slideCount) % slideCount);
  };

  // Search logic
  const handleSearch = (term) => {
    setSearchTerm(term);
    const filter = term.toLowerCase().trim();
    if (filter === '') {
      setShowNoResults(false);
    } else {
      const matchFound = products.some(product =>
        product.name.toLowerCase().includes(filter)
      );
      setShowNoResults(!matchFound);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <div>
      <Header onSearch={handleSearch} initialSearchTerm={searchTerm} />

      {/* No Results Message */}
      {showNoResults && (
        <div className="search-no-results-wrapper">
          <div className="search-no-results-fullpage">
            <p className="search-no-results">No matches found</p>
          </div>
        </div>
      )}

      {/* Slideshow + Products */}
      {!showNoResults && (
        <>
          {/* Slideshow */}
          <div className="pp">
            {slideshowImages && slideshowImages.length > 0 ? (
              slideshowImages.map((slide, index) => (
                <div key={index} className={`slide-container ${currentIndex === index ? "active" : ""}`}>
                  <img
                    src={getSlideshowImageUrl(slide)}
                    className="slide-background active"
                    alt=""
                  />
                  <img
                    src={getSlideshowImageUrl(slide)}
                    className="active"
                    alt={slide.alt || slide.name || `Offer ${index + 1}`}
                  />
                </div>
              ))
            ) : (
              // Fallback to original static images if no slideshow images from DB
              [
                { src: "/a.png", alt: "Offer 1" },
                { src: "/offer.png", alt: "Offer 2" },
                { src: "/new4.jpg", alt: "Offer 3" }
              ].map((slide, index) => (
                <div key={index} className={`slide-container ${currentIndex === index ? "active" : ""}`}>
                  <img src={slide.src} className="slide-background active" alt="" />
                  <img src={slide.src} className="active" alt={slide.alt} />
                </div>
              ))
            )}
            <button className="arrow left-arrow" onClick={prevSlide}>
              &#8249;
            </button>
            <button className="arrow right-arrow" onClick={nextSlide}>
              &#8250;
            </button>
          </div>



          {/* Product Grid */}
          <div id="productSection">
            <div className="product-row">
              {filteredProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="product-link"
                >
                  <div className="product-card">
                    <img
                      src={getProductImageUrl(product, 1)}
                      className="product-img"
                      alt={product.alt}
                    />
                    <h3 className="product-title">{product.name}</h3>
                    <div className="product-price-container">
                      <span className="product-price">₹{product.price && String(product.price).replace(/[^0-9.]/g, '')}</span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="product-original-price" style={{ textDecoration: 'line-through', color: '#999', fontSize: '0.9em', marginLeft: '8px' }}>
                          ₹{String(product.originalPrice).replace(/[^0-9.]/g, '')}
                        </span>
                      )}
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="product-discount" style={{ color: '#27ae60', fontSize: '0.85em', fontWeight: 'bold', display: 'block' }}>
                          {product.discount ? `${product.discount}% OFF` : `${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF`}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div id="footer">
            <div className="end">
              <a
                href="https://www.instagram.com/the_golden_gems_perfumes/"
                className="y"
              >
                INSTAGRAM ID: THE GOLDEN GEMS AND PERFUMES
              </a>
              <h3 className="ch">contact:8098578259|9043074883</h3>
              <h3 className="nn">Gmail Id:Goldenperfumes809@gmail.com</h3>
            </div>
            <div className="scroll-text">
              <span>&lt;---------Visit us again---------&gt;</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Mainpage;