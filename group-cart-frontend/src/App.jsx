import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import NotificationPanel from './components/NotificationPanel';
import HomePage from './pages/HomePage';
import CreateCartPage from './pages/CreateCartPage';
import JoinCartPage from './pages/JoinCartPage';
import RetailItemsPage from './pages/RetailItemsPage';
import GroupCartPage from './pages/GroupCartPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import StoreManagerPage from './pages/StoreManagerPage';
import DeliveryPartnerPage from './pages/DeliveryPartnerPage';
import CheckoutPage from './pages/CheckoutPage';
import RegisterPage from './pages/RegisterPage';

function PrivateRoute({ children, allowedRoles }) {
  const user = JSON.parse(sessionStorage.getItem('user') || 'null');
  if (!user) return <Navigate to="/home" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/home" />;
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <NotificationPanel />
      <Routes>
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/create-cart" element={<PrivateRoute allowedRoles={['USER']}><CreateCartPage /></PrivateRoute>} />
        <Route path="/join-cart" element={<PrivateRoute allowedRoles={['USER']}><JoinCartPage /></PrivateRoute>} />
        <Route path="/join-cart/:shareCode" element={<PrivateRoute allowedRoles={['USER']}><JoinCartPage /></PrivateRoute>} />
        <Route path="/items" element={<PrivateRoute allowedRoles={['USER']}><RetailItemsPage /></PrivateRoute>} />
        <Route path="/cart" element={<PrivateRoute allowedRoles={['USER']}><GroupCartPage /></PrivateRoute>} />
        <Route path="/checkout" element={<PrivateRoute allowedRoles={['USER']}><CheckoutPage /></PrivateRoute>} />
        <Route path="/orders" element={<PrivateRoute allowedRoles={['USER']}><OrderHistoryPage /></PrivateRoute>} />
        <Route path="/orders/:orderId/track" element={<PrivateRoute allowedRoles={['USER']}><OrderTrackingPage /></PrivateRoute>} />
        <Route path="/store-manager" element={<PrivateRoute allowedRoles={['STORE_MANAGER']}><StoreManagerPage /></PrivateRoute>} />
        <Route path="/delivery-partner" element={<PrivateRoute allowedRoles={['DELIVERY_PARTNER']}><DeliveryPartnerPage /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
