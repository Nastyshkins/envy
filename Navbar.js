import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Вы вышли из аккаунта');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">EnvY</Link>
      <div className="nav-links">
        <Link to="/catalog">Каталог</Link>
        {user ? (
          <>
            <Link to="/profile">Профиль</Link>
            {user.email === 'admin@envy.ru' && (
              <Link to="/admin">Админ</Link>
            )}
            <button 
              onClick={handleLogout} 
              style={{ 
                background: 'none', 
                border: 'none', 
                color: '#333', 
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Выйти
            </button>
          </>
        ) : (
          <Link to="/login">Войти</Link>
        )}
        <Link to="/cart" className="cart-icon">
          🛒
          {cartItems.length > 0 && (
            <span className="cart-count">{cartItems.length}</span>
          )}
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;