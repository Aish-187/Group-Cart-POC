import React from 'react';
import { removeCartItem, updateCartItem } from '../services/cartService';

function CartSummary({ summary, onRefresh }) {
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');

  const handleRemove = async (cartItemId) => {
    if (!window.confirm('Remove this item?')) return;
    try {
      await removeCartItem(summary.cartId, cartItemId, user.username);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to remove item.');
    }
  };

  const handleUpdateQty = async (cartItemId, currentQty) => {
    const newQty = parseInt(prompt('Enter new quantity:', currentQty));
    if (!newQty || newQty < 1) return alert('Quantity must be at least 1.');
    try {
      await updateCartItem(summary.cartId, cartItemId, { quantity: newQty });
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update quantity.');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="mb-0">Cart Items</h5>
        <span className="badge bg-secondary">{summary.items?.length || 0} items</span>
      </div>

      {summary.items?.length === 0 ? (
        <p className="text-muted">No items in cart yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-hover">
            <thead className="table-light">
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Subtotal</th>
                <th>Added By</th>
                {summary.status === 'ACTIVE' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {summary.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.itemName}</td>
                  <td>{item.category}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.price?.toFixed(2)}</td>
                  <td>₹{item.subtotal?.toFixed(2)}</td>
                  <td><span className="badge bg-info text-dark">{item.addedBy}</span></td>
                  {summary.status === 'ACTIVE' && (
                    <td>
                      {item.addedBy === user?.username && (
                        <>
                          <button
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => handleUpdateQty(item.id, item.quantity)}
                          >Edit</button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleRemove(item.id)}
                          >Remove</button>
                        </>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="table-success">
                <td colSpan={summary.status === 'ACTIVE' ? 6 : 5} className="text-end fw-bold">Total Amount:</td>
                <td className="fw-bold">₹{summary.totalAmount?.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}

export default CartSummary;
