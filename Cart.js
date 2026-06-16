import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
import axios from 'axios';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [checkoutData, setCheckoutData] = useState({
    delivery_address: '',
    delivery_method: 'courier',
    payment_method: 'card_online',
    comment: ''
  });
  const [showCheckout, setShowCheckout] = useState(false);

  const handleCheckout = async () => {
    if (!checkoutData.delivery_address) {
      toast.error('Введите адрес доставки');
      return;
    }

    try {
      // ✅ Убираем user_id - бэкенд берет из сессии
      const response = await axios.post('/api/orders.php', checkoutData);
      
      if (response.data.success) {
        toast.success('Заказ оформлен!');
        navigate('/profile');
      }
    } catch (error) {
      toast.error('Ошибка при оформлении заказа');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-container">
        <div className="empty-cart">
          <h2>Ваша корзина пуста</h2>
          <p>Добавьте товары в корзину чтобы оформить заказ</p>
          <button onClick={() => navigate('/catalog')} className="btn btn-primary" style={{ width: 'auto', marginTop: '1rem' }}>
            Перейти в каталог
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h1>Корзина</h1>
      
      {cartItems.map(item => (
        <div key={`${item.id}-${item.size}`} className="cart-item">
          <img src={item.image_url} alt={item.name} className="cart-item-image" />
          <div className="cart-item-info">
            <h3>{item.name}</h3>
            <p>Размер: {item.size}</p>
            <div className="cart-item-price">{Number(item.price).toLocaleString()} ₽</div>
          </div>
          <div className="cart-item-actions">
            <button onClick={() => updateQuantity(item.id, item.size, Math.max(1, item.quantity - 1))} className="quantity-btn">-</button>
            <span>{item.quantity}</span>
            <button onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)} className="quantity-btn">+</button>
            <button onClick={() => removeFromCart(item.id, item.size)} className="remove-btn">🗑️</button>
          </div>
        </div>
      ))}

      <div className="cart-summary">
        <h3>Итого: {getCartTotal().toLocaleString()} ₽</h3>
        
        {!showCheckout ? (
          <button onClick={() => setShowCheckout(true)} className="btn btn-primary checkout-btn">
            Оформить заказ
          </button>
        ) : (
          <div style={{ marginTop: '1rem', textAlign: 'left' }}>
            <h4>Данные для доставки</h4>
            <div className="form-group">
              <label>Адрес доставки *</label>
              <input
                type="text"
                value={checkoutData.delivery_address}
                onChange={(e) => setCheckoutData({...checkoutData, delivery_address: e.target.value})}
                placeholder="г. Москва, ул. Примерная, д. 1, кв. 1"
              />
            </div>
            <div className="form-group">
              <label>Способ доставки</label>
              <select value={checkoutData.delivery_method} onChange={(e) => setCheckoutData({...checkoutData, delivery_method: e.target.value})}>
                <option value="courier">Курьером</option>
                <option value="pickup">Самовывоз</option>
                <option value="post">Почтой</option>
              </select>
            </div>
            <div className="form-group">
              <label>Способ оплаты</label>
              <select value={checkoutData.payment_method} onChange={(e) => setCheckoutData({...checkoutData, payment_method: e.target.value})}>
                <option value="card_online">Картой онлайн</option>
                <option value="card_courier">Картой курьеру</option>
                <option value="cash">Наличными</option>
              </select>
            </div>
            <div className="form-group">
              <label>Комментарий к заказу</label>
              <textarea value={checkoutData.comment} onChange={(e) => setCheckoutData({...checkoutData, comment: e.target.value})} rows="3"></textarea>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button onClick={handleCheckout} className="btn btn-primary">Подтвердить заказ</button>
              <button onClick={() => setShowCheckout(false)} className="btn">Назад</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;