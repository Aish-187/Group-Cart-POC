import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllItems } from '../services/itemService';
import { addItemToCart, getCartSummary } from '../services/cartService';

const ITEM_IMAGES = {
  'Rice':         'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop&auto=format',
  'Milk':         'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop&auto=format',
  'Bread':        'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=400&fit=crop&auto=format',
  'Eggs':         'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=400&fit=crop&auto=format',
  'Shampoo':      'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=400&h=400&fit=crop&auto=format',
  'Soap':         'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=400&h=400&fit=crop&auto=format',
  'Detergent':    'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop&auto=format',
  'Biscuits':     'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=400&fit=crop&auto=format',
  'Chips':        'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&h=400&fit=crop&auto=format',
  'Water Bottle': 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&h=400&fit=crop&auto=format',
  'Toothpaste':   'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=400&h=400&fit=crop&auto=format',
  'Tissue Paper': 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&h=400&fit=crop&auto=format',
};

const ITEMS_PER_PAGE = 8;

function RetailItemsPage() {
  const [items, setItems] = useState([]);
  const [messages, setMessages] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const [currentPage, setCurrentPage] = useState(1);
  const [cartItems, setCartItems] = useState({});
  const [cartTotal, setCartTotal] = useState(0);
  const [cartItemCount, setCartItemCount] = useState(0);
  const [addingItems, setAddingItems] = useState({});
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');
  const activeCartId = sessionStorage.getItem('activeCartId');

  useEffect(() => {
    getAllItems()
      .then((res) => setItems(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!activeCartId) return;
    getCartSummary(Number(activeCartId))
      .then((res) => {
        const map = {};
        let total = 0;
        let count = 0;
        (res.data.items || []).forEach((ci) => {
          map[ci.itemId] = (map[ci.itemId] || 0) + ci.quantity;
          total += ci.subtotal || 0;
          count += ci.quantity;
        });
        setCartItems(map);
        setCartTotal(total);
        setCartItemCount(count);
      })
      .catch(() => {});
  }, [activeCartId]);

  const categories = useMemo(() => ['All', ...new Set(items.map((i) => i.category))], [items]);

  const filtered = useMemo(() => {
    let result = items
      .filter(i => activeCategory === 'All' || i.category === activeCategory)
      .filter(i => !searchQuery || i.itemName.toLowerCase().includes(searchQuery.toLowerCase()));

    switch (sortBy) {
      case 'price-asc':
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        result = [...result].sort((a, b) => a.itemName.localeCompare(b.itemName));
        break;
      default:
        break;
    }
    return result;
  }, [items, activeCategory, searchQuery, sortBy]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedItems = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // Reset page when filters change
  useEffect(() => { setCurrentPage(1); }, [activeCategory, searchQuery, sortBy]);

  const handleAddToCart = useCallback(async (item) => {
    if (!activeCartId) {
      setMessages((prev) => ({ ...prev, [item.id]: 'no-cart' }));
      return;
    }
    setAddingItems((prev) => ({ ...prev, [item.id]: true }));
    try {
      await addItemToCart(Number(activeCartId), { itemId: item.id, quantity: 1, addedBy: user.username });
      setCartItems((prev) => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }));
      setCartTotal((prev) => prev + item.price);
      setCartItemCount((prev) => prev + 1);
      setMessages((prev) => ({ ...prev, [item.id]: 'added' }));
      setTimeout(() => setMessages((prev) => ({ ...prev, [item.id]: '' })), 2000);
    } catch (err) {
      setMessages((prev) => ({ ...prev, [item.id]: err.response?.data?.error || 'error' }));
    } finally {
      setAddingItems((prev) => ({ ...prev, [item.id]: false }));
    }
  }, [activeCartId, user]);

  if (loading) {
    return (
      <div className="ms-plp-loading">
        <div className="ms-plp-loading-inner">
          <div className="spinner-border" style={{ color: 'var(--teal)', width: '2.5rem', height: '2.5rem' }}></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ms-plp" style={{ paddingBottom: activeCartId && cartItemCount > 0 ? 72 : 0 }}>
      {/* Breadcrumb */}
      <div className="ms-plp-breadcrumb">
        <span onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>Home</span>
        <span className="ms-plp-breadcrumb-sep">/</span>
        <span className="ms-plp-breadcrumb-active">
          {activeCategory === 'All' ? 'All Products' : activeCategory}
        </span>
      </div>

      {/* Page Header */}
      <div className="ms-plp-header">
        <h1 className="ms-plp-title">
          {activeCategory === 'All' ? 'All Products' : activeCategory}
        </h1>
        {!activeCartId && (
          <div className="ms-plp-notice">
            <span>You need an active cart to add items.</span>
            <button className="ms-plp-notice-btn" onClick={() => navigate('/create-cart')}>Create Cart</button>
            <button className="ms-plp-notice-btn ms-plp-notice-btn--secondary" onClick={() => navigate('/join-cart')}>Join Cart</button>
          </div>
        )}
      </div>

      <div className="ms-plp-layout">
        {/* Sidebar */}
        <aside className="ms-plp-sidebar">
          {/* Search */}
          <div className="ms-plp-search">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ms-plp-search-input"
            />
            {searchQuery && (
              <button className="ms-plp-search-clear" onClick={() => setSearchQuery('')}>&times;</button>
            )}
          </div>

          {/* Categories */}
          <div className="ms-plp-filter-group">
            <h3 className="ms-plp-filter-title">Categories</h3>
            <ul className="ms-plp-category-list">
              {categories.map((cat) => (
                <li key={cat}>
                  <button
                    className={`ms-plp-category-item ${activeCategory === cat ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    <span>{cat}</span>
                    <span className="ms-plp-category-count">
                      {cat === 'All' ? items.length : items.filter(i => i.category === cat).length}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main Content */}
        <main className="ms-plp-main">
          {/* Toolbar */}
          <div className="ms-plp-toolbar">
            <span className="ms-plp-results-count">
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
              {searchQuery && <> for "<strong>{searchQuery}</strong>"</>}
            </span>
            <div className="ms-plp-sort">
              <label htmlFor="sort-select">Sort by:</label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="ms-plp-sort-select"
              >
                <option value="relevance">Relevance</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {paginatedItems.length > 0 ? (
            <div className="ms-plp-grid">
              {paginatedItems.map((item) => {
                const imgUrl = ITEM_IMAGES[item.itemName] || `https://picsum.photos/seed/${item.id}/400/400`;
                const msg = messages[item.id];
                const inCart = cartItems[item.id] || 0;
                const isAdding = addingItems[item.id];

                return (
                  <div className="ms-product-card" key={item.id}>
                    <div className="ms-product-card-image">
                      <img src={imgUrl} alt={item.itemName}
                        onError={(e) => { e.target.style.display = 'none'; }} />
                      {inCart > 0 && (
                        <span className="ms-product-card-badge">{inCart} in basket</span>
                      )}
                    </div>
                    <div className="ms-product-card-body">
                      <p className="ms-product-card-category">{item.category}</p>
                      <h3 className="ms-product-card-name">{item.itemName}</h3>
                      <p className="ms-product-card-price">₹{item.price?.toFixed(2)}</p>
                      {item.availableQuantity <= 10 && (
                        <p className="ms-product-card-stock">Only {item.availableQuantity} left</p>
                      )}
                      <button
                        className={`ms-product-card-btn ${msg === 'added' ? 'ms-product-card-btn--added' : ''}`}
                        onClick={() => handleAddToCart(item)}
                        disabled={!activeCartId || item.availableQuantity === 0 || isAdding}
                      >
                        {isAdding ? 'Adding...' : msg === 'added' ? '✓ Added' : 'Add to basket'}
                      </button>
                      {msg && msg !== 'added' && (
                        <p className="ms-product-card-error">
                          {msg === 'no-cart' ? 'Create or join a cart first' : msg}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="ms-plp-empty">
              <h3>No products found</h3>
              <p>Try adjusting your search or browse a different category.</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="ms-plp-pagination">
              <button
                className="ms-plp-page-btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                ← Previous
              </button>
              <div className="ms-plp-page-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`ms-plp-page-num ${currentPage === page ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                className="ms-plp-page-btn"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Minimal Cart Bar */}
      {activeCartId && cartItemCount > 0 && (
        <div className="ms-cart-bar">
          <div className="ms-cart-bar-info">
            <span className="ms-cart-bar-count">{cartItemCount} {cartItemCount === 1 ? 'item' : 'items'}</span>
            <span className="ms-cart-bar-total">₹{cartTotal.toFixed(2)}</span>
          </div>
          <button className="ms-cart-bar-btn" onClick={() => navigate('/cart')}>
            View basket
          </button>
        </div>
      )}
    </div>
  );
}

export default RetailItemsPage;
