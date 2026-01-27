import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Header from './components/Header/Header';
import './AdminProducts.css';

const AdminProducts = () => {
    const { userInfo } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('products'); // 'products', 'orders', 'reviews', 'slideshow'
    const [orders, setOrders] = useState([]);
    const [slideshowItems, setSlideshowItems] = useState([]);
    const [editingProduct, setEditingProduct] = useState(null);
    const [editingSlideshow, setEditingSlideshow] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [updating, setUpdating] = useState(false); // New state for update loading

    useEffect(() => {
        if (activeTab === 'products') fetchProducts();
        if (activeTab === 'orders') fetchOrders();
        if (activeTab === 'slideshow') fetchSlideshow();
        if (activeTab === 'reviews') fetchProducts(); // Load products to get reviews
    }, [activeTab]);

    const handleDeleteReview = async (productId, reviewId) => {
        if (!window.confirm('Delete this review?')) return;
        try {
            const res = await fetch(`/api/products/${productId}/reviews/${reviewId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            if (res.ok) {
                alert('Review deleted');
                fetchProducts(); // Refresh to update review counts/rating
            }
        } catch (error) {
            console.error('Error deleting review:', error);
        }
    };

    const fetchProducts = async () => {
        try {
            const includeReviews = activeTab === 'reviews' ? '&includeReviews=true' : '';
            const res = await fetch(`/api/products?t=${Date.now()}${includeReviews}`);
            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ message: res.statusText }));
                throw new Error(errorData.message || `HTTP error! status: ${res.status}`);
            }
            const data = await res.json();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/orders?t=${Date.now()}`, {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ message: res.statusText }));
                throw new Error(errorData.message || `HTTP error! status: ${res.status}`);
            }
            const data = await res.json();
            setOrders(data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSlideshow = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/slideshow/admin?t=${Date.now()}`, {
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ message: res.statusText }));
                throw new Error(errorData.message || `HTTP error! status: ${res.status}`);
            }
            const data = await res.json();
            setSlideshowItems(data);
        } catch (error) {
            console.error('Error fetching slideshow:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeliver = async (id) => {
        if (!window.confirm('Mark this order as delivered?')) return;

        // Optimistic update
        setOrders(prevOrders => prevOrders.map(o =>
            o._id === id ? { ...o, isDelivered: true, deliveredAt: new Date().toISOString() } : o
        ));

        try {
            const res = await fetch(`/api/orders/${id}/deliver`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            if (!res.ok) {
                // Revert on failure
                const err = await res.json();
                alert(`Error: ${err.message}`);
                fetchOrders(); // Re-fetch to sync true state
            }
            // Success: state already updated, no need to alert or re-fetch immediately unless needed for sync
        } catch (error) {
            console.error('Error updating delivery status:', error);
            fetchOrders(); // Revert/Sync on error
        }
    };

    const handleEdit = (product) => {
        setEditingProduct({ ...product });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setUpdating(true);
        try {
            // Create a clean update object without Buffer fields
            const updateData = {
                name: editingProduct.name,
                price: editingProduct.price,
                shippingPrice: editingProduct.shippingPrice,
                estimatedDelivery: editingProduct.estimatedDelivery,
                originalPrice: editingProduct.originalPrice,
                discount: editingProduct.discount,
                description: editingProduct.description,
                brand: editingProduct.brand,
                type: editingProduct.type,
                volume: editingProduct.volume,
                gender: editingProduct.gender,
                alt: editingProduct.alt,
                countInStock: editingProduct.countInStock,
                inStock: editingProduct.inStock
            };

            console.log('Updating product with data:', updateData);
            const res = await fetch(`/api/products/${editingProduct.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`
                },
                body: JSON.stringify(updateData)
            });
            if (res.ok) {
                const updatedProduct = await res.json();
                console.log('Product updated successfully:', updatedProduct);
                alert('Product updated successfully!');
                setEditingProduct(null);
                fetchProducts();
            } else {
                const errorData = await res.json();
                alert(`Update failed: ${errorData.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error updating product:', error);
            alert('Error updating product. Please try again.');
        } finally {
            setUpdating(false);
        }
    };

    const handleFileUpload = async (e, slot = 1) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        setUploading(true);
        const endpointMap = {
            1: `/api/images/upload/${editingProduct.id}`,
            2: `/api/images/upload2/${editingProduct.id}`,
            3: `/api/images/upload3/${editingProduct.id}`
        };
        const endpoint = endpointMap[slot];
        console.log(`Uploading to: ${endpoint}`);

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${userInfo.token}`
                },
                body: formData
            });

            console.log(`Response status: ${res.status}`);
            if (res.ok) {
                alert(`Image ${slot} uploaded successfully!`);

                // Fetch fresh data for the list and current modal
                const refreshRes = await fetch('/api/products');
                const productsData = await refreshRes.json();
                setProducts(productsData);

                const updated = productsData.find(p => p.id === editingProduct.id);
                if (updated) {
                    setEditingProduct(updated);
                }
            } else {
                const errData = await res.json();
                alert(`Upload failed: ${errData.message || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error uploading image:', error);
        } finally {
            setUploading(false);
        }
    };

    const handleSlideshowFileUpload = async (e, id) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        setUploading(true);
        try {
            const res = await fetch(`/api/images/slideshow/${id}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${userInfo.token}` },
                body: formData
            });

            if (res.ok) {
                alert('Slideshow image uploaded!');
                fetchSlideshow();
                if (editingSlideshow && editingSlideshow._id === id) {
                    const fresh = await (await fetch('/api/slideshow/admin', {
                        headers: { Authorization: `Bearer ${userInfo.token}` }
                    })).json();
                    setEditingSlideshow(fresh.find(i => i._id === id));
                }
            } else {
                const err = await res.json();
                alert(`Upload failed: ${err.message}`);
            }
        } catch (error) {
            console.error('Error uploading slideshow image:', error);
        } finally {
            setUploading(false);
        }
    };

    const handleCreateSlideshow = async () => {
        const title = window.prompt('Enter Slide Title:');
        if (!title) return;
        try {
            const res = await fetch('/api/slideshow', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`
                },
                body: JSON.stringify({ title, image: '/placeholder.png', alt: title, order: slideshowItems.length })
            });
            if (res.ok) {
                fetchSlideshow();
            }
        } catch (error) {
            console.error('Error creating slide:', error);
        }
    };

    const handleDeleteSlideshow = async (id) => {
        if (!window.confirm('Delete this slide?')) return;
        try {
            const res = await fetch(`/api/slideshow/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${userInfo.token}` }
            });
            if (res.ok) {
                fetchSlideshow();
            }
        } catch (error) {
            console.error('Error deleting slide:', error);
        }
    };

    const handleUpdateSlideshow = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/slideshow/${editingSlideshow._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${userInfo.token}`
                },
                body: JSON.stringify(editingSlideshow)
            });
            if (res.ok) {
                alert('Slide updated!');
                setEditingSlideshow(null);
                fetchSlideshow();
            }
        } catch (error) {
            console.error('Error updating slide:', error);
        }
    };

    if (!userInfo || !userInfo.isAdmin) {
        return <div className="admin-denied">Access Denied. Admin only.</div>;
    }

    return (
        <div className="admin-container">
            <Header />
            <div className="admin-content">
                <div className="admin-tabs">
                    <button className={activeTab === 'products' ? 'active' : ''} onClick={() => setActiveTab('products')}>Products</button>
                    <button className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>Orders</button>
                    <button className={activeTab === 'reviews' ? 'active' : ''} onClick={() => setActiveTab('reviews')}>Reviews</button>
                    <button className={activeTab === 'slideshow' ? 'active' : ''} onClick={() => setActiveTab('slideshow')}>Slideshow</button>
                </div>
                <div style={{ marginBottom: '15px', textAlign: 'right' }}>
                    <button
                        onClick={() => {
                            if (activeTab === 'products') fetchProducts();
                            if (activeTab === 'orders') fetchOrders();
                            if (activeTab === 'slideshow') fetchSlideshow();
                        }}
                        style={{
                            padding: '8px 15px',
                            backgroundColor: '#2ecc71',
                            color: 'white',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}
                    >
                        🔄 Refresh Data
                    </button>
                </div>

                {loading ? <p>Loading...</p> : (
                    <>
                        {activeTab === 'products' && (
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Preview</th>
                                        <th>Product Name</th>
                                        <th>ID</th>
                                        <th>Price</th>
                                        <th>Images</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map(p => (
                                        <tr key={p._id}>
                                            <td>
                                                <div className="admin-preview-img">
                                                    <img src={(p.imageContentType || p.imageData ? `/api/images/get/${p.id}?t=${Date.now()}` : p.image)} alt={p.name} />
                                                </div>
                                            </td>
                                            <td className="admin-p-name">{p.name}</td>
                                            <td className="admin-p-id">{p.id}</td>
                                            <td className="admin-p-price">₹{p.price}</td>
                                            <td className="admin-p-images">
                                                <span className="image-count-badge">
                                                    {([(p.imageContentType || p.imageData || p.image), (p.imageContentType2 || p.imageData2), (p.imageContentType3 || p.imageData3)].filter(item => !!item).length)} / 3
                                                </span>
                                            </td>
                                            <td>
                                                <button className="admin-edit-btn" onClick={() => handleEdit(p)}>Edit Details / Images</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        {activeTab === 'orders' && (
                            <div className="admin-orders-list">
                                <h3>Total Orders: {orders.length}</h3>
                                {orders.length === 0 ? <p>No orders yet.</p> : (
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>#</th>
                                                <th>Order ID</th>
                                                <th>Customer</th>
                                                <th>Total</th>
                                                <th>Paid</th>
                                                <th>Delivered</th>
                                                <th>Date</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.map((o, index) => (
                                                <tr key={o._id}>
                                                    <td style={{ fontWeight: 'bold', color: '#555' }}>{index + 1}</td>
                                                    <td>{o._id.substring(0, 8)}...</td>
                                                    <td>
                                                        <div>{o.shippingAddress?.name || o.user?.name}</div>
                                                        <div style={{ fontSize: '12px', color: '#777' }}>{o.shippingAddress?.phone}</div>
                                                    </td>
                                                    <td>₹{o.totalPrice}</td>
                                                    <td>{o.isPaid ? '✅ Yes' : '❌ No'}</td>
                                                    <td>
                                                        {o.isDelivered ? (
                                                            <span style={{ color: 'green', fontWeight: 'bold' }}>
                                                                ✅ Delivered<br />
                                                                <span style={{ fontSize: '10px', color: '#777' }}>
                                                                    {o.deliveredAt ? new Date(o.deliveredAt).toLocaleDateString() : 'Just now'}
                                                                </span>
                                                            </span>
                                                        ) : (
                                                            <button
                                                                className="admin-edit-btn"
                                                                style={{ backgroundColor: '#f39c12', fontSize: '12px', padding: '5px 10px' }}
                                                                onClick={() => handleDeliver(o._id)}
                                                            >
                                                                Mark Delivered
                                                            </button>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <div>{new Date(o.createdAt).toLocaleDateString()}</div>
                                                        <div style={{ fontSize: '12px', color: '#777' }}>{new Date(o.createdAt).toLocaleTimeString()}</div>
                                                    </td>
                                                    <td>
                                                        <button className="admin-view-btn" onClick={() => alert(JSON.stringify(o.shippingAddress, null, 2))}>Address</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}

                        {activeTab === 'reviews' && (
                            <div className="admin-reviews-list">
                                <h3>Customer Reviews</h3>
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Product</th>
                                            <th>User</th>
                                            <th>Rating</th>
                                            <th>Comment</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.flatMap(p => (Array.isArray(p.reviews) ? p.reviews : []).map(r => (
                                            <tr key={r._id}>
                                                <td>{p.name}</td>
                                                <td>{r.name}</td>
                                                <td>{r.rating}⭐</td>
                                                <td style={{ maxWidth: '200px' }}>{r.comment}</td>
                                                <td>
                                                    <button className="admin-delete-btn" onClick={() => handleDeleteReview(p._id, r._id)}>Delete</button>
                                                </td>
                                            </tr>
                                        )))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        {activeTab === 'slideshow' && (
                            <div className="admin-slideshow-list">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                    <h3>Slideshow Management</h3>
                                    <button className="admin-edit-btn" onClick={handleCreateSlideshow}>+ Add New Slide</button>
                                </div>
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Preview</th>
                                            <th>Title</th>
                                            <th>Order</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {slideshowItems.map(item => (
                                            <tr key={item._id}>
                                                <td>
                                                    <div className="admin-preview-img">
                                                        <img src={item.imageContentType || item.imageData ? `/api/images/slideshow/${item._id}?t=${Date.now()}` : item.image} alt={item.title} />
                                                    </div>
                                                </td>
                                                <td>{item.title}</td>
                                                <td>{item.order}</td>
                                                <td>{item.isActive ? '✅ Active' : '❌ Inactive'}</td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '10px' }}>
                                                        <button className="admin-edit-btn" onClick={() => setEditingSlideshow(item)}>Edit</button>
                                                        <button className="admin-delete-btn" onClick={() => handleDeleteSlideshow(item._id)}>Delete</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}

                {editingProduct && (
                    <div className="edit-modal">
                        <div className="modal-content">
                            <h3>Manage Product: {editingProduct.name}</h3>
                            <form onSubmit={handleUpdate}>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="productName">Product Name</label>
                                        <input
                                            type="text"
                                            id="productName"
                                            name="productName"
                                            value={editingProduct.name}
                                            onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="productPrice">Price (₹)</label>
                                        <input
                                            type="number"
                                            id="productPrice"
                                            name="productPrice"
                                            value={editingProduct.price}
                                            onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="productOriginalPrice">Original Price (₹)</label>
                                        <input
                                            type="number"
                                            id="productOriginalPrice"
                                            name="productOriginalPrice"
                                            value={editingProduct.originalPrice}
                                            onChange={(e) => setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value) })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="productDiscount">Discount (%)</label>
                                        <input
                                            type="number"
                                            id="productDiscount"
                                            name="productDiscount"
                                            value={editingProduct.discount}
                                            onChange={(e) => setEditingProduct({ ...editingProduct, discount: Number(e.target.value) })}
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="productShippingPrice">Shipping Price (₹)</label>
                                        <input
                                            type="number"
                                            id="productShippingPrice"
                                            name="productShippingPrice"
                                            value={editingProduct.shippingPrice}
                                            onChange={(e) => setEditingProduct({ ...editingProduct, shippingPrice: Number(e.target.value) })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="productDelivery">Estimated Delivery</label>
                                        <input
                                            type="text"
                                            id="productDelivery"
                                            name="productDelivery"
                                            value={editingProduct.estimatedDelivery}
                                            placeholder="e.g. Tomorrow or 3-5 days"
                                            onChange={(e) => setEditingProduct({ ...editingProduct, estimatedDelivery: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="productGender">Gender</label>
                                        <select
                                            className="admin-select"
                                            id="productGender"
                                            name="productGender"
                                            value={editingProduct.gender || ''}
                                            onChange={(e) => setEditingProduct({ ...editingProduct, gender: e.target.value })}
                                            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                        >
                                            <option value="">Select Gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Unisex">Unisex</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="upload-section-header">
                                    <h4>Image Management (Supports 3 Distinct Views)</h4>
                                    <p>Upload high-quality images for each slot. Slot 1 is the main identity.</p>
                                </div>
                                <div className="upload-section">
                                    <div className="upload-slot">
                                        <div className="slot-header">
                                            <span className="slot-num">1</span>
                                            <label htmlFor="file-upload-1">Primary Image</label>
                                            <span className={`slot-status ${editingProduct.imageContentType || editingProduct.imageData || editingProduct.image ? 'saved' : 'empty'}`}>
                                                {editingProduct.imageContentType || editingProduct.imageData || editingProduct.image ? 'SAVED' : 'EMPTY'}
                                            </span>
                                        </div>
                                        <div className="current-preview">
                                            <img src={(editingProduct.imageContentType || editingProduct.imageData ? `/api/images/get/${editingProduct.id}` : editingProduct.image) + `?t=${Date.now()}`} alt="Primary" />
                                        </div>
                                        <input id="file-upload-1" type="file" onChange={(e) => handleFileUpload(e, 1)} disabled={uploading} />
                                    </div>

                                    <div className="upload-slot">
                                        <div className="slot-header">
                                            <span className="slot-num">2</span>
                                            <label htmlFor="file-upload-2">Secondary View</label>
                                            <span className={`slot-status ${editingProduct.imageContentType2 || editingProduct.imageData2 ? 'saved' : 'empty'}`}>
                                                {editingProduct.imageContentType2 || editingProduct.imageData2 ? 'SAVED' : 'EMPTY'}
                                            </span>
                                        </div>
                                        <div className="current-preview">
                                            {editingProduct.imageContentType2 || editingProduct.imageData2 ? (
                                                <img src={`/api/images/get2/${editingProduct.id}?t=${Date.now()}`} alt="Secondary" />
                                            ) : (
                                                <div className="no-image">No Image</div>
                                            )}
                                        </div>
                                        <input id="file-upload-2" type="file" onChange={(e) => handleFileUpload(e, 2)} disabled={uploading} />
                                    </div>

                                    <div className="upload-slot slot-3">
                                        <div className="slot-header">
                                            <span className="slot-num">3</span>
                                            <label htmlFor="file-upload-3">Tertiary View</label>
                                            <span className={`slot-status ${editingProduct.imageContentType3 || editingProduct.imageData3 ? 'saved' : 'empty'}`}>
                                                {editingProduct.imageContentType3 || editingProduct.imageData3 ? 'SAVED' : 'EMPTY'}
                                            </span>
                                        </div>
                                        <div className="current-preview">
                                            {editingProduct.imageContentType3 || editingProduct.imageData3 ? (
                                                <img src={`/api/images/get3/${editingProduct.id}?t=${Date.now()}`} alt="Third" />
                                            ) : (
                                                <div className="no-image">No Image</div>
                                            )}
                                        </div>
                                        <input id="file-upload-3" type="file" onChange={(e) => handleFileUpload(e, 3)} disabled={uploading} />
                                    </div>
                                </div>

                                <div className="modal-buttons">
                                    <button type="submit" className="save-btn" disabled={updating || uploading}>
                                        {updating ? 'Updating...' : 'Update Product Details'}
                                    </button>
                                    <button type="button" className="cancel-btn" onClick={() => setEditingProduct(null)} disabled={updating || uploading}>Close</button>
                                </div>
                                {uploading && <p className="uploading-msg">Uploading image... Please wait.</p>}
                                {updating && <p className="uploading-msg">Updating product details... Please wait.</p>}
                            </form>
                        </div>
                    </div>
                )}

                {editingSlideshow && (
                    <div className="edit-modal">
                        <div className="modal-content">
                            <h3>Edit Slide: {editingSlideshow.title}</h3>
                            <form onSubmit={handleUpdateSlideshow}>
                                <div className="form-group">
                                    <label htmlFor="slideTitle">Title</label>
                                    <input
                                        type="text"
                                        id="slideTitle"
                                        name="slideTitle"
                                        value={editingSlideshow.title}
                                        onChange={(e) => setEditingSlideshow({ ...editingSlideshow, title: e.target.value })}
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="slideOrder">Order</label>
                                        <input
                                            type="number"
                                            id="slideOrder"
                                            name="slideOrder"
                                            value={editingSlideshow.order}
                                            onChange={(e) => setEditingSlideshow({ ...editingSlideshow, order: Number(e.target.value) })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="slideActive">Active</label>
                                        <select
                                            className="admin-select"
                                            id="slideActive"
                                            name="slideActive"
                                            value={editingSlideshow.isActive}
                                            onChange={(e) => setEditingSlideshow({ ...editingSlideshow, isActive: e.target.value === 'true' })}
                                        >
                                            <option value="true">Active</option>
                                            <option value="false">Inactive</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label htmlFor="slideLink">Link (URL)</label>
                                    <input
                                        type="text"
                                        id="slideLink"
                                        name="slideLink"
                                        value={editingSlideshow.link || ''}
                                        onChange={(e) => setEditingSlideshow({ ...editingSlideshow, link: e.target.value })}
                                    />
                                </div>

                                <div className="upload-section">
                                    <div className="upload-slot">
                                        <div className="slot-header">
                                            <label htmlFor="slideshow-upload">Slide Image</label>
                                        </div>
                                        <div className="current-preview" style={{ width: '300px', height: '150px' }}>
                                            <img src={(editingSlideshow.imageContentType || editingSlideshow.imageData ? `/api/images/slideshow/${editingSlideshow._id}` : editingSlideshow.image) + `?t=${Date.now()}`} alt="Slide" />
                                        </div>
                                        <input id="slideshow-upload" type="file" onChange={(e) => handleSlideshowFileUpload(e, editingSlideshow._id)} disabled={uploading} />
                                    </div>
                                </div>

                                <div className="modal-buttons">
                                    <button type="submit" className="save-btn">Save Changes</button>
                                    <button type="button" className="cancel-btn" onClick={() => setEditingSlideshow(null)}>Close</button>
                                </div>
                                {uploading && <p className="uploading-msg">Uploading image... Please wait.</p>}
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminProducts;
