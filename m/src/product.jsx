import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import './products.css'; // Use the CSS I provided earlier
import safeStorage from './utils/storage';
import { AuthContext } from './context/AuthContext';
import Header from './components/Header/Header';

const Product = ({ products = [], isLoading = false }) => {
  const { userInfo, logout } = useContext(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loadingReview, setLoadingReview] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');

  // Helper to get image URL (Strictly prioritizes database binary data)
  const getProductImageUrl = (p, slot = 1) => {
    if (!p) return '/placeholder.png';
    const timestamp = Date.now();

    if (slot === 1) {
      // Prioritize binary data from DB (Check for contentType since we exclude buffer for speed)
      if (p.imageContentType || p.imageData) return `/api/images/get/${p.id}?t=${timestamp}`;
      // Fallback only if no DB image exists
      return p.image || '/placeholder.png';
    } else if (slot === 2) {
      // Only show if binary data is in DB
      if (p.imageContentType2 || p.imageData2) return `/api/images/get2/${p.id}?t=${timestamp}`;
      return null;
    } else if (slot === 3) {
      // Only show if binary data is in DB
      if (p.imageContentType3 || p.imageData3) return `/api/images/get3/${p.id}?t=${timestamp}`;
      return null;
    }
    return null;
  };

  // Fetch product detail (including reviews) whenever ID changes
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        // Enhanced cache-busting for individual product pages
        const timestamp = Date.now();
        const randomNum = Math.random();

        const res = await fetch(`/api/products/${id}?t=${timestamp}&v=${randomNum}`, {
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          },
          cache: 'no-cache'
        });

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const data = await res.json();
        console.log('Frontend received product detail:', data);
        setProduct(data);
        if (data) {
          setSelectedImage(getProductImageUrl(data, 1));
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  // Utility function to check if localStorage is available
  const isLocalStorageAvailable = () => {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  };

  // No automatic redirect - show error message instead
  useEffect(() => {
    if (!loading && !product) {
      console.error(`Product not found: ${id}`);
    }
  }, [id, product, loading]);

  const submitReviewHandler = async (e) => {
    e.preventDefault();
    setLoadingReview(true);
    let userInfoVal = null;
    try {
      const storedUser = safeStorage.get('userInfo');
      userInfoVal = storedUser ? JSON.parse(storedUser) : null;
    } catch (e) { userInfoVal = null; }

    if (!userInfoVal) {
      alert('Please sign in to leave a review');
      setLoadingReview(false);
      return;
    }

    try {
      const res = await fetch(`/api/products/${id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ rating, comment }),
      });

      const data = await res.json();

      if (res.ok) {
        alert('Review Submitted!');
        setRating(0);
        setComment('');
        // Refresh product data with cache-busting
        const timestamp = Date.now();
        const randomNum = Math.random();

        const refreshRes = await fetch(`/api/products/${id}?t=${timestamp}&v=${randomNum}`, {
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          },
          cache: 'no-cache'
        });

        if (!refreshRes.ok) {
          throw new Error(`HTTP error! status: ${refreshRes.status}`);
        }

        const refreshData = await refreshRes.json();
        setProduct(refreshData);
      } else {
        alert(data.message || 'Failed to submit review');
      }
    } catch (error) {
      console.error(error);
      alert('Error submitting review');
    }
    setLoadingReview(false);
  };

  // Add to cart function
  const addToCart = () => {
    // Check if user is logged in
    if (!userInfo) {
      alert('Please sign in to add items to cart');
      navigate('/login');
      return;
    }

    if (!product) return;

    const cartItem = {
      name: product.name,
      price: product.price,
      shippingPrice: product.shippingPrice || 0,
      image: getProductImageUrl(product, 1),
      quantity: qty,
      id: product.id.trim()
    };

    let cart = [];
    try {
      const storedCart = safeStorage.get('cartItems');
      cart = storedCart ? JSON.parse(storedCart) : [];
    } catch (e) { cart = []; }

    const existingIndex = cart.findIndex(item => item.id === product.id);
    if (existingIndex > -1) {
      cart[existingIndex].quantity += qty;
    } else {
      cart.push(cartItem);
    }

    safeStorage.set('cartItems', JSON.stringify(cart));
    alert('Added to cart!');
  };

  // Buy now function
  const buyNow = () => {
    // Check if user is logged in
    if (!userInfo) {
      alert('Please sign in to buy products');
      navigate('/login');
      return;
    }

    if (!product) return;
    const buyNowItem = {
      name: product.name,
      price: product.price,
      shippingPrice: product.shippingPrice || 0,
      image: getProductImageUrl(product, 1),
      quantity: qty,
      id: product.id.trim()
    };
    safeStorage.set('buyNowItem', JSON.stringify(buyNowItem));
    navigate('/buy');
  };

  if (loading) return <div className="loading-container" style={{ textAlign: 'center', marginTop: '50px' }}><h2>Loading Product...</h2></div>;
  if (!product) return <div className="error-container" style={{ textAlign: 'center', marginTop: '50px' }}><h2>Product Not Found: {id}</h2><Link to="/">Go Back Home</Link></div>;

  return (
    <div>
      <Header />

      {/* Product Detail Content */}
      <div className="product-detail-page">
        <div className="product-main-content">
          {/* LEFT: IMAGE */}
          <div className="product-image-panel">
            <img src={selectedImage} alt={product.alt} className="main-img" />

            {/* THUMBNAILS (Only if second or third image exists) */}
            {(getProductImageUrl(product, 2) || getProductImageUrl(product, 3)) && (
              <div className="thumbnail-container">
                <img
                  src={getProductImageUrl(product, 1)}
                  className={`thumbnail ${selectedImage && selectedImage.includes(`/api/images/get/${product.id}`) ? 'active' : ''}`}
                  alt="Main View"
                  onClick={() => setSelectedImage(getProductImageUrl(product, 1))}
                />
                {getProductImageUrl(product, 2) && (
                  <img
                    src={getProductImageUrl(product, 2)}
                    className={`thumbnail ${selectedImage && selectedImage.includes(`/api/images/get2/${product.id}`) ? 'active' : ''}`}
                    alt="Second View"
                    onClick={() => setSelectedImage(getProductImageUrl(product, 2))}
                  />
                )}
                {getProductImageUrl(product, 3) && (
                  <img
                    src={getProductImageUrl(product, 3)}
                    className={`thumbnail ${selectedImage && selectedImage.includes(`/api/images/get3/${product.id}`) ? 'active' : ''}`}
                    alt="Third View"
                    onClick={() => setSelectedImage(getProductImageUrl(product, 3))}
                  />
                )}
              </div>
            )}
          </div>

          {/* RIGHT: INFO */}
          <div className="product-info-panel">
            <h1 className="product-title">{product.name}</h1>
            <div className="average-rating">
              <span className="average-stars">
                {'★'.repeat(Math.round(product.rating || 0))}{'☆'.repeat(5 - Math.round(product.rating || 0))}
              </span>
              <span className="review-count">({product.numReviews} reviews)</span>
            </div>
            <div className="display">
              <div className="price-display">
                <span className="current-price">₹{product.price && String(product.price).replace(/[^0-9.]/g, '')}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="original-price" style={{ textDecoration: 'line-through', color: '#888', marginLeft: '10px', fontSize: '0.9em' }}>
                      ₹{String(product.originalPrice).replace(/[^0-9.]/g, '')}
                    </span>
                    <span className="discount-badge" style={{ color: '#27ae60', marginLeft: '10px', fontWeight: 'bold' }}>
                      {product.discount ? `${product.discount}% OFF` : `${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF`}
                    </span>
                  </>
                )}
              </div>
              <div className="stock-status" style={{ color: (product.inStock && Number(product.countInStock) > 0) ? '#2ecc71' : '#e74c3c', fontWeight: 'bold', marginTop: '5px' }}>
                {(product.inStock && Number(product.countInStock) > 0) ? `In Stock (${product.countInStock} left)` : 'Out of Stock'}
              </div>
            </div>
            <div className="quantity-selector">
              <span style={{ fontWeight: 'bold', marginRight: '10px' }}>Quantity:</span>
              <button
                className="quantity-btn"
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                -
              </button>
              <span className="quantity-value">{qty}</span>
              <button
                className="quantity-btn"
                onClick={() => setQty(Math.min(Number(product.countInStock) || 1, qty + 1))}
                disabled={qty >= (Number(product.countInStock) || 1)}
              >
                +
              </button>
            </div>

            <div className="action-buttons">
              <button
                className="add-to-cart-btn"
                onClick={addToCart}
                disabled={!product.inStock || Number(product.countInStock) === 0}
                style={{ opacity: (!product.inStock || Number(product.countInStock) === 0) ? 0.5 : 1, cursor: (!product.inStock || Number(product.countInStock) === 0) ? 'not-allowed' : 'pointer' }}
              >
                Add to Cart
              </button>
              {(product.inStock && Number(product.countInStock) > 0) ? (
                <Link to="/buy" onClick={buyNow}>
                  <button className="buy-now-btn">Buy Now</button>
                </Link>
              ) : (
                <button className="buy-now-btn" disabled style={{ opacity: 0.5, cursor: 'not-allowed' }}>Buy Now</button>
              )}
            </div>

            <div className="delivery-note">
              Delivery by {product.estimatedDelivery || '3-5 Days'} |
              {product.shippingPrice > 0 ? ` ₹${product.shippingPrice} Delivery Charge` : ' Free Delivery'}
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="product-tabs-section">
          <button
            className={`tab-button ${activeTab === 'description' ? 'active' : ''}`}
            onClick={() => setActiveTab('description')}
          >
            Description
          </button>
          <button
            className={`tab-button ${activeTab === 'specifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('specifications')}
          >
            Specifications
          </button>
          <button
            className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews
          </button>
        </div>

        {activeTab === 'description' && (
          <div className="tab-content-area active">
            <p>{product.description}</p>
          </div>
        )}

        {activeTab === 'specifications' && (
          <div className="tab-content-area active">
            <ul>
              <li>Brand: {product.brand}</li>
              <li>Type: {product.type}</li>
              <li>Volume: {product.volume}</li>
              <li>Gender: {product.gender || 'Unisex'}</li>
            </ul>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="tab-content-area active reviews-container">
            <div className="existing-reviews">
              <h3>Customer Reviews</h3>
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((rev, index) => (
                  <div key={index} className="review-item">
                    <span className="review-header">{rev.name}</span>
                    <span className="review-stars">{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</span>
                    <span className="review-comment">{rev.comment}</span>
                    <span className="review-date">{new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                ))
              ) : (
                <p>No reviews yet. Be the first to review!</p>
              )}
            </div>

            <div className="add-review-form">
              <h3>Write a Review</h3>
              {!userInfo ? (
                <div style={{
                  padding: '20px',
                  background: '#fff3cd',
                  border: '1px solid #ffc107',
                  borderRadius: '5px',
                  textAlign: 'center'
                }}>
                  <p style={{ margin: '10px 0', color: '#856404' }}>
                    Please <Link to="/login" style={{ color: '#007bff', fontWeight: 'bold' }}>sign in</Link> to write a review
                  </p>
                </div>
              ) : (
                <form onSubmit={submitReviewHandler}>
                  <div className="form-group">
                    <span id="rating-label" style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Rating</span>
                    <input type="hidden" id="rating-input" name="rating" value={rating} required />
                    <div className="star-rating-input" aria-labelledby="rating-label">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className="star"
                          role="button"
                          aria-label={`${star} Stars`}
                          style={{
                            cursor: 'pointer',
                            color: star <= (hoverRating || rating) ? '#f39c12' : '#e4e5e9',
                            fontSize: '24px',
                            marginRight: '5px'
                          }}
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="review-comment">Review</label>
                    <textarea
                      id="review-comment"
                      name="comment"
                      rows="4"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Write your review here..."
                      required
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '5px',
                        border: '1px solid #ddd',
                        fontSize: '14px',
                        fontFamily: 'inherit',
                        resize: 'vertical'
                      }}
                    ></textarea>
                  </div>
                  <button type="submit" name="submit-review" disabled={loadingReview || !rating} className="submit-review-btn">
                    {loadingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer (reuse your main page footer) */}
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
    </div>
  );
};

export default Product;
