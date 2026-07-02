import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUnreadCount } from '../services/notificationService';
import MsLogo from './MsLogo';

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('user') || 'null'));
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const handler = () => setUser(JSON.parse(sessionStorage.getItem('user') || 'null'));
    window.addEventListener('auth-change', handler);
    return () => window.removeEventListener('auth-change', handler);
  }, []);

  useEffect(() => {
    if (!user) return;
    const fetchCount = () => {
      getUnreadCount(user.username).then(res => setUnreadCount(res.data.count)).catch(() => {});
    };
    fetchCount();
    const interval = setInterval(fetchCount, 3000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('activeCartId');
    window.dispatchEvent(new Event('auth-change'));
    navigate('/home');
  };

  const getRoleBasedLinks = () => {
    if (!user) return null;
    switch (user.role) {
      case 'USER':
        return (
          <>
            <li className="nav-item"><Link className="nav-link px-3" to="/home">Home</Link></li>
            <li className="nav-item"><Link className="nav-link px-3" to="/items">Shop</Link></li>
            <li className="nav-item"><Link className="nav-link px-3" to="/cart">Cart</Link></li>
            <li className="nav-item"><Link className="nav-link px-3" to="/orders">Orders</Link></li>
          </>
        );
      case 'STORE_MANAGER':
        return (
          <li className="nav-item"><Link className="nav-link px-3" to="/store-manager">Dashboard</Link></li>
        );
      case 'DELIVERY_PARTNER':
        return (
          <li className="nav-item"><Link className="nav-link px-3" to="/delivery-partner">My Deliveries</Link></li>
        );
      default:
        return null;
    }
  };

  return (
    <nav className="navbar navbar-expand-lg" style={{
      background: '#000',
      padding: '8px 0',
      borderBottom: '3px solid #004225',
      boxShadow: '0 2px 12px rgba(0,0,0,0.15)'
    }}>
      <div className="container-fluid px-3 px-md-5">
        <Link className="navbar-brand d-flex align-items-center gap-3 text-white text-decoration-none" to="/home">
          <MsLogo size={44} />
          <span className="d-none d-md-flex flex-column" style={{ lineHeight: 1.15 }}>
            <span className="brand-serif" style={{ fontSize: '1rem', color: '#fff', letterSpacing: 0.3, fontWeight: 600 }}>Group Cart</span>
            <span style={{ fontSize: '0.62rem', color: '#0F5C5C', letterSpacing: 2.5, textTransform: 'uppercase', marginTop: 2 }}>
              Est. 1884 · Shop together
            </span>
          </span>
        </Link>

        {user ? (
          <>
            <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
              <span className="navbar-toggler-icon" style={{ filter: 'brightness(2)' }}></span>
            </button>
            <div className="collapse navbar-collapse" id="navbarNav">
              <ul className="navbar-nav ms-auto align-items-center">
                {getRoleBasedLinks()}
                
                {/* Notification Bell */}
                <li className="nav-item ms-2">
                  <button
                    className="btn btn-link nav-link position-relative px-3"
                    onClick={() => window.dispatchEvent(new Event('toggle-notifications'))}
                    title="Notifications"
                    style={{ color: '#fff', fontSize: '1.1rem' }}
                  >
                    🔔
                    {unreadCount > 0 && (
                      <span className="position-absolute translate-middle badge rounded-pill"
                        style={{ top: 8, right: 4, background: '#ff6161', fontSize: '0.6rem', padding: '3px 5px' }}>
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </button>
                </li>

                {/* User Menu */}
                <li className="nav-item ms-2">
                  <div className="dropdown">
                    <button className="btn d-flex align-items-center gap-2 text-white" 
                      data-bs-toggle="dropdown" style={{ fontSize: '0.85rem' }}>
                      <div className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.2)', fontSize: '0.8rem', fontWeight: 700 }}>
                        {user.fullName?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="text-start d-none d-md-block">
                        <div className="fw-semibold" style={{ lineHeight: 1.2 }}>{user.fullName}</div>
                        <div style={{ fontSize: '0.65rem', opacity: 0.7 }}>{user.role.replace(/_/g, ' ')}</div>
                      </div>
                      <span style={{ fontSize: '0.6rem', opacity: 0.7 }}>▼</span>
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0" style={{ borderRadius: 8 }}>
                      <li className="px-3 py-2 border-bottom">
                        <div className="fw-bold">{user.fullName}</div>
                        <div className="text-muted small">{user.username} • {user.role.replace(/_/g, ' ')}</div>
                      </li>
                      <li><button className="dropdown-item py-2" onClick={handleLogout}>🚪 Logout</button></li>
                    </ul>
                  </div>
                </li>
              </ul>
            </div>
          </>
        ) : (
          <div className="ms-auto">
            <Link className="btn btn-outline-light btn-sm px-4" to="/home" style={{ borderRadius: 4 }}>Login</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
