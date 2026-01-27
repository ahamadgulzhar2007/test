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
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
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

    if (!paymentMethod) {
      alert('Please select a payment method');
      return;
    }

    // Check if Razorpay SDK is loaded (pre-flight check before creating backend order)
    if (!window.Razorpay || typeof window.Razorpay !== 'function') {
      console.error('Razorpay SDK not loaded. Please ensure the Razorpay script is loaded in your HTML.');
      alert('Payment gateway is not available. Please refresh the page and try again. If the problem persists, contact support.');
      return;
    }

    let totalShipping = 0;
    const orderItems = billSummary.items.map(item => {
      totalShipping += (item.shippingPrice || 0);

      return {
        name: item.name,
        qty: item.quantity,
        image: item.image,
        price: parseFloat(item.price),
        product: item.id
      };
    });

    const totalAmount = billSummary.total + totalShipping;

    const shippingAddress = {
      name,
      email,
      phone,
      address,
      city,
      postalCode: postalCode,
      country: 'India'
    };

    const orderData = {
      orderItems,
      shippingAddress,
      paymentMethod: 'Razorpay',
      taxPrice: 0,
      shippingPrice: totalShipping,
      totalPrice: totalAmount,
    };

    try {
      // 1. Create Razorpay order on backend
      const res = await fetch('/api/orders/razorpay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ amount: totalAmount })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to create payment order');
      }

      const razorpayOrder = await res.json();

      if (!razorpayOrder.id) {
        alert('Error creating payment order. Please try again.');
        return;
      }

      // 2. Open Razorpay Checkout
      const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY;
      if (!razorpayKey) {
        console.error('Razorpay key not configured. Please set VITE_RAZORPAY_KEY in your .env file');
        alert('Payment configuration error. Please contact support. (Error: Missing Razorpay key)');
        return;
      }

      const options = {
        key: razorpayKey,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'The Golden Gems & Perfumes',
        description: 'Purchase Payment',
        order_id: razorpayOrder.id,
        handler: async function (response) {
          // 3. Verify payment and finalize order on backend
          try {
            const verifyRes = await fetch('/api/orders/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              credentials: 'include',
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderData: orderData
              })
            });

            if (verifyRes.ok) {
              const finalizeOrder = await verifyRes.json();
              setShowCustomAlert(true);
              safeStorage.remove('buyNowItem');
              safeStorage.remove('cartItems');
            } else {
              const verifyData = await verifyRes.json();
              // Store pending payment for retry flow
              const pendingPayment = {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderData: orderData,
                timestamp: new Date().toISOString()
              };
              safeStorage.set('pendingPayment', JSON.stringify(pendingPayment));
              alert('Payment verification failed: ' + (verifyData.message || 'Unknown error') + '\n\nPayment ID: ' + response.razorpay_payment_id + '\n\nPlease try again or contact support with your Payment ID.');
            }
          } catch (err) {
            console.error('Verification error:', err);
            // Store pending payment for retry flow
            const pendingPayment = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderData: orderData,
              timestamp: new Date().toISOString()
            };
            safeStorage.set('pendingPayment', JSON.stringify(pendingPayment));
            alert('Error verifying payment. Payment ID: ' + response.razorpay_payment_id + '\n\nPlease try again or contact support with your Payment ID.');
          }
        },
        prefill: {
          name: name,
          email: email,
          contact: phone
        },
        theme: {
          color: '#d4af37' // Golden color theme
        }
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.on('payment.failed', function (response) {
        alert('Payment Failed: ' + response.error.description);
      });
      rzp1.open();

    } catch (error) {
      console.error('Error in payment flow:', error);
      alert('Error initiating payment: ' + error.message);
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
                  name="name"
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
                  name="email"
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
                  name="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="address">Address:</label>
                <textarea
                  id="address"
                  name="address"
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
                  name="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="postalCode">Postal Code (PIN):</label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  value={postalCode}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 6);
                    setPostalCode(val);
                  }}
                  placeholder="Enter 6-digit PIN"
                  maxLength="6"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="payment">Payment Method:</label>
                <select
                  id="payment"
                  name="payment"
                  value={paymentMethod}
                  onChange={(e) => handlePaymentMethodChange(e.target.value)}
                  required
                >
                  <option value="">Select Payment Method</option>
                  <option value="razorpay">Online Payment (Razorpay)</option>
                </select>

              </div>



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
