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
    // Check if user is logged in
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
    // Check if user is logged in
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
    if (term.trim() !== '') {
      setShowNoResults(true);
    } else {
      setShowNoResults(false);
    }
  };

  return (
    <div className="cart-page-wrapper">
      <Header onSearch={handleSearch} initialSearchTerm={searchTerm} />

      {/* Search No Results Message - Specific to cart page behavior */}
      {showNoResults && (
        <div className="no-results-message" style={{ textAlign: 'center', marginTop: '100px', color: 'red' }}>
          Search not available on cart page
        </div>
      )}

      {/* Cart Content or Empty Message */}
      {!showNoResults && cartItems.length === 0 ? (
        <div className="empty-cart-wrapper" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p className="empty-cart" style={{ fontSize: '24px', fontWeight: 'bold' }}>Your cart is empty</p>
        </div>
      ) : !showNoResults ? (
        <div className="cart-container" style={{ padding: '80px 20px 40px' }}>
          <h2 style={{ marginBottom: '20px' }}>Your Cart</h2>
          {cartItems.map((item, index) => {
            const itemTotal = item.price * item.quantity;
            return (
              <div key={index} className="cart-item" style={{ display: 'flex', background: '#fff', padding: '20px', marginBottom: '15px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', alignItems: 'center' }}>
                <img
                  src={item.image || 'gucci.jpg'}
                  alt={item.name}
                  style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '5px', marginRight: '20px' }}
                />
                <div className="cart-item-details" style={{ flex: 1 }}>
                  <h3 className="product-title" style={{ fontSize: '18px', color: '#333' }}>{item.name}</h3>
                  <div style={{ margin: '5px 0' }}>
                    <span style={{ color: '#b8860b', fontWeight: 'bold' }}>₹{item.price && String(item.price).replace(/[^0-9.]/g, '')}</span>
                    {item.originalPrice && item.originalPrice > item.price && (
                      <>
                        <span style={{ textDecoration: 'line-through', color: '#888', marginLeft: '10px', fontSize: '0.9em' }}>
                          ₹{String(item.originalPrice).replace(/[^0-9.]/g, '')}
                        </span>
                        <span style={{ color: '#27ae60', marginLeft: '10px', fontWeight: 'bold', fontSize: '0.85em' }}>
                          {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% OFF
                        </span>
                      </>
                    )}
                  </div>
                  <div className="quantity-controls" style={{ display: 'flex', alignItems: 'center', margin: '10px 0' }}>
                    <button onClick={() => updateQuantity(index, -1)} style={{ width: '25px', height: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid #ddd' }}>-</button>
                    <span style={{ margin: '0 15px' }}>{item.quantity}</span>
                    <button onClick={() => updateQuantity(index, 1)} style={{ width: '25px', height: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '1px solid #ddd' }}>+</button>
                  </div>
                  <p style={{ fontWeight: 'bold' }}>Subtotal: ₹{String(itemTotal).replace(/[^0-9.]/g, '')}</p>
                </div>
                <div className="item-actions">
                  <button onClick={() => removeItem(index)} style={{ background: '#ff4d4d', color: '#fff', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', marginRight: '10px' }}>Remove</button>
                  <button onClick={() => proceedToBuy(index)} style={{ background: '#2ecc71', color: '#fff', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }}>Buy Now</button>
                </div>
              </div>
            );
          })}
          <div className="cart-total" style={{ textAlign: 'right', marginTop: '30px', padding: '20px', borderTop: '2px solid #eee' }}>
            <h3 style={{ fontSize: '22px' }}>Total: ₹{String(total).replace(/[^0-9.]/g, '')}</h3>
            <button
              onClick={handleCheckout}
              style={{ background: '#f1c40f', color: '#000', border: 'none', padding: '15px 40px', fontSize: '18px', fontWeight: 'bold', borderRadius: '8px', cursor: 'pointer', marginTop: '20px' }}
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
