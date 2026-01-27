import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './cart.css';
import safeStorage from './utils/storage';
import { AuthContext } from './context/AuthContext';
import Header from './components/Header/Header';

const Cart = () => {
  const { userInfo, logout } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [showNoResults, setShowNoResults] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  // Load cart from localStorage on component mount
  useEffect(() => {
    let savedCart = [];
    try {
      const storedCart = safeStorage.get('cartItems');
      savedCart = storedCart ? JSON.parse(storedCart) : [];
    } catch (e) { savedCart = []; }
    setCartItems(savedCart);
    calculateTotal(savedCart);
  }, []);

  const calculateTotal = (items) => {
    const cartTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setTotal(cartTotal);
  };

  const updateQuantity = (index, delta) => {
    const updatedCart = [...cartItems];
    const newQuantity = updatedCart[index].quantity + delta;
    if (newQuantity > 0) {
      updatedCart[index].quantity = newQuantity;
      setCartItems(updatedCart);
      safeStorage.set('cartItems', JSON.stringify(updatedCart));
      calculateTotal(updatedCart);
    }
  };

  const removeItem = (index) => {
    const updatedCart = cartItems.filter((_, i) => i !== index);
    setCartItems(updatedCart);
    safeStorage.set('cartItems', JSON.stringify(updatedCart));
    calculateTotal(updatedCart);
  };

  const proceedToBuy = (index) => {
    if (!userInfo) {
      alert('Please sign in to buy products');
      navigate('/login');
      return;
    }

    const item = cartItems[index];
    safeStorage.set('buyNowItem', JSON.stringify(item));
    navigate('/buy');
  };

  const handleCheckout = () => {
    if (!userInfo) {
      alert('Please sign in to checkout');
      navigate('/login');
      return;
    }

    safeStorage.set('checkoutFromCart', 'true');
    navigate('/buy');
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    setShowNoResults(term.trim() !== '');
  };

  return (
    <div className="cart-page-wrapper">
      <Header onSearch={handleSearch} initialSearchTerm={searchTerm} />

      {/* Search No Results Message */}
      {showNoResults && (
        <div className="no-results-message">
          Search not available on cart page
        </div>
      )}

      {/* Cart Content or Empty Message */}
      {!showNoResults && cartItems.length === 0 ? (
        <div className="empty-cart-wrapper">
          <p className="empty-cart">Your cart is empty</p>
          <Link to="/" style={{ color: '#b8860b', textDecoration: 'none', fontWeight: 'bold' }}>Continue Shopping</Link>
        </div>
      ) : !showNoResults ? (
        <div className="cart-container">
          <h2 style={{ marginBottom: '20px', textAlign: 'center' }}>Your Cart</h2>
          {cartItems.map((item, index) => {
            const itemTotal = item.price * item.quantity;
            return (
              <div key={index} className="cart-item">
                <img
                  src={item.image || 'gucci.jpg'}
                  alt={item.name}
                />
                <div className="cart-item-details">
                  <h3 className="product-title">{item.name}</h3>
                  <div className="price-section">
                    <span className="current-price">₹{item.price && String(item.price).replace(/[^0-9.]/g, '')}</span>
                    {item.originalPrice && item.originalPrice > item.price && (
                      <>
                        <span className="old-price">
                          ₹{String(item.originalPrice).replace(/[^0-9.]/g, '')}
                        </span>
                        <span className="discount">
                          {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% OFF
                        </span>
                      </>
                    )}
                  </div>
                  <div className="quantity-controls">
                    <button onClick={() => updateQuantity(index, -1)}>-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(index, 1)}>+</button>
                  </div>
                  <p style={{ fontWeight: 'bold', marginTop: '10px' }}>Subtotal: ₹{String(itemTotal).replace(/[^0-9.]/g, '')}</p>
                </div>
                <div className="item-actions">
                  <button className="remove-btn" onClick={() => removeItem(index)}>Remove</button>
                  <button className="buy-now-btn-cart" onClick={() => proceedToBuy(index)}>Buy Now</button>
                </div>
              </div>
            );
          })}
          <div className="cart-total">
            <h3 style={{ fontSize: '22px' }}>Total: ₹{String(total).replace(/[^0-9.]/g, '')}</h3>
            <button
              className="checkout-btn"
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      ) : null}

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
    </div>
  );
};

export default Cart;
