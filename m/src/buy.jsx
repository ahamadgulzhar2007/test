import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './buy.css';
import safeStorage from './utils/storage';
import { AuthContext } from './context/AuthContext';
import Header from './components/Header/Header';

const Buy = () => {
  const { userInfo, logout } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [showCustomAlert, setShowCustomAlert] = useState(false);
  const [billSummary, setBillSummary] = useState({ items: [], total: 0 });
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const navigate = useNavigate();

  // Check authentication and load order summary from localStorage
  useEffect(() => {
    // Check authentication after component mounts
    if (!userInfo) {
      // Show login prompt instead of immediate redirect
      setShowLoginPrompt(true);
      return;
    }

    let buyNowItem = null;
    try {
      const storedItem = safeStorage.get('buyNowItem');
      buyNowItem = storedItem ? JSON.parse(storedItem) : null;
    } catch (e) { buyNowItem = null; }

    if (buyNowItem) {
      const itemTotal = buyNowItem.price * buyNowItem.quantity;
      const totalOriginal = (buyNowItem.originalPrice || buyNowItem.price) * buyNowItem.quantity;
      setBillSummary({
        items: [{ ...buyNowItem, total: itemTotal }],
        total: itemTotal,
        totalSavings: totalOriginal - itemTotal
      });
      // Optionally pre-fill user info if available
      if (userInfo) {
        setName(userInfo.name || '');
        setEmail(userInfo.email || '');
        setPhone(userInfo.phone || '');
      }
    } else {
      let cart = [];
      try {
        const storedCart = safeStorage.get('cartItems');
        cart = storedCart ? JSON.parse(storedCart) : [];
      } catch (e) { cart = []; }

      if (cart.length === 0) {
        navigate('/cart');
        return;
      }

      let total = 0;
      let totalSavings = 0;
      const items = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        const itemOriginal = (item.originalPrice || item.price) * item.quantity;
        total += itemTotal;
        totalSavings += (itemOriginal - itemTotal);
        return { ...item, total: itemTotal };
      });
      setBillSummary({ items, total, totalSavings });

      if (userInfo) {
        setName(userInfo.name || '');
        setEmail(userInfo.email || '');
        setPhone(userInfo.phone || '');
      }
    }
  }, [navigate, userInfo]);

  const handlePaymentMethodChange = (value) => {
    setPaymentMethod(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userInfo) {
      alert('Please login to place an order');
      return;
    }

    let totalShipping = 0;
    const orderItems = billSummary.items.map(item => {
      // Add shipping for this item (simplified: one shipping per item type or per order)
      // Actually, let's just use the shipping from the item if it exists
      totalShipping += (item.shippingPrice || 0);

      return {
        name: item.name,
        qty: item.quantity,
        image: item.image,
        price: parseFloat(item.price), // Ensure price is number
        product: item.id
      };
    });

    const shippingAddress = {
      name,
      email,
      phone,
      address,
      city,
      postalCode: '000000', // Default or add field
      country: 'India' // Default or add field
    };

    const orderData = {
      orderItems,
      shippingAddress,
      paymentMethod,
      taxPrice: 0,
      shippingPrice: totalShipping,
      totalPrice: billSummary.total + totalShipping
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(orderData)
      });

      if (response.ok) {
        const order = await response.json();
        console.log('Order created:', order);
        setShowCustomAlert(true);
        // Clear buyNowItem or cart after successful order
        safeStorage.remove('buyNowItem');
        // For demo, clear cart items
        safeStorage.remove('cartItems');
      } else {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        const errorMessage = errorData.message || errorData.error || 'Unknown error';
        alert('Failed to place order: ' + errorMessage);
        console.error('Order error details:', errorData);
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Error placing order');
    }
  };

  const closeAlert = () => {
    setShowCustomAlert(false);
    navigate('/');
  };

  const handleLoginClick = () => {
    // Store the intended destination so user can return after login
    sessionStorage.setItem('redirectAfterLogin', '/buy');
    navigate('/login');
  };

  const handleGoBack = () => {
    // Navigate to main/home page instead of relying on browser history
    navigate('/'); // Go to main page
  };

  return (
    <div className="buy-page-wrapper">
      <Header />

      {showLoginPrompt ? (
        // Show login prompt if user is not authenticated
        <div className="login-prompt-container">
          <div className="login-prompt-content">
            <h2>Please Login to Continue</h2>
            <p>To complete your purchase, you need to be logged in to your account.</p>
            <div className="login-prompt-buttons">
              <button onClick={handleLoginClick} className="btn btn-primary login-btn">
                Login to Continue
              </button>
              <button onClick={handleGoBack} className="btn btn-secondary back-btn">
                Back to Shopping
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Checkout Form */}
          <div className="checkout-container">
            <h2>Checkout</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Full Name:</label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email:</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone Number:</label>
                <input
                  type="tel"
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="address">Address:</label>
                <textarea
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="city">City:</label>
                <input
                  type="text"
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="payment">Payment Method:</label>
                <select
                  id="payment"
                  value={paymentMethod}
                  onChange={(e) => handlePaymentMethodChange(e.target.value)}
                  required
                >
                  <option value="">Select Payment Method</option>
                  <option value="cod">Cash on Delivery</option>
                  <option value="card">Credit/Debit Card</option>
                  <option value="upi">UPI</option>
                </select>
              </div>

              {paymentMethod === 'card' && (
                <div className="form-group" id="cardDetails">
                  <label htmlFor="cardNumber">Card Number:</label>
                  <input type="text" id="cardNumber" />
                  <label htmlFor="expiry">Expiry Date:</label>
                  <input type="text" id="expiry" placeholder="MM/YY" />
                  <label htmlFor="cvv">CVV:</label>
                  <input type="text" id="cvv" />
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="form-group" id="upiDetails">
                  <label htmlFor="upiId">UPI ID:</label>
                  <input type="text" id="upiId" />
                </div>
              )}

              <button type="submit" className="checkout-btn">Place Order</button>
            </form>
          </div>

          {/* Bill Summary */}
          <div className="bill-summary">
            <h3>Bill Summary</h3>
            {billSummary.items.length > 0 ? (
              <>
                {billSummary.items.map((item, index) => (
                  <div key={index} className="bill-item">
                    <span>{item.name} (x{item.quantity})</span>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                      <span style={{ fontWeight: 'bold' }}>₹{String(item.total).replace(/[^0-9.]/g, '')}</span>
                      {item.originalPrice && item.originalPrice > item.price && (
                        <span style={{ fontSize: '0.8em', color: '#888', textDecoration: 'line-through' }}>
                          ₹{String(item.originalPrice * item.quantity).replace(/[^0-9.]/g, '')}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                <div className="bill-total" style={{ borderTop: '2px solid #eee', marginTop: '10px', paddingTop: '10px' }}>
                  <p style={{ display: 'flex', justifyContent: 'space-between', margin: '5px 0' }}>
                    <span>Subtotal:</span>
                    <span>₹{String(billSummary.total).replace(/[^0-9.]/g, '')}</span>
                  </p>
                  <p style={{ display: 'flex', justifyContent: 'space-between', margin: '5px 0' }}>
                    <span>Shipping Charge:</span>
                    <span>{billSummary.items.reduce((acc, item) => acc + (item.shippingPrice || 0), 0) > 0 ? `₹${billSummary.items.reduce((acc, item) => acc + (item.shippingPrice || 0), 0)}` : 'FREE'}</span>
                  </p>
                  {billSummary.totalSavings > 0 && (
                    <p style={{ display: 'flex', justifyContent: 'space-between', margin: '5px 0', color: '#27ae60', fontWeight: 'bold' }}>
                      <span>Total Savings:</span>
                      <span>-₹{String(billSummary.totalSavings).replace(/[^0-9.]/g, '')}</span>
                    </p>
                  )}
                  <p style={{ display: 'flex', justifyContent: 'space-between', margin: '10px 0 0', fontSize: '1.2em', fontWeight: 'bold' }}>
                    <span>Total:</span>
                    <span>₹{Number(billSummary.total) + billSummary.items.reduce((acc, item) => acc + (item.shippingPrice || 0), 0)}</span>
                  </p>
                </div>
              </>
            ) : (
              <p>No items in order.</p>
            )}
          </div>
        </>
      )}

      {/* Footer */}
      <div className="end">
        <a
          href="https://www.instagram.com/the_golden_gems_perfumes/?igsh=d3I5MDBzYzlvZzR0#"
          className="y"
        >
          INSTAGRAM ID: THE GOLDEN GEMS AND PERFUMES
        </a>
        <h3 className="ch">contact:8098578259|9043074883</h3>
        <h3 className="nn">Gmail Id:Goldenperfumes809@gmail.com</h3>
      </div>

      {/* Custom Alert */}
      {showCustomAlert && (
        <div className="custom-alert-overlay">
          <div className="custom-alert show">
            <h3>Success!</h3>
            <p>Order placed successfully! You will receive a confirmation message shortly.</p>
            <button onClick={closeAlert} className="alert-ok-btn">OK</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Buy;
