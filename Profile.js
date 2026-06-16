import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get('/api/orders.php');
        setOrders(res.data);
      } catch (error) {
        console.error('Error fetching orders:', error);
        toast.error('Ошибка загрузки заказов');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusClass = (status) => {
    const statusMap = {
      'новый': 'status-new',
      'в сборке': 'status-processing',
      'собран': 'status-processing',
      'упакован': 'status-processing',
      'отправлен': 'status-shipped',
      'получен': 'status-delivered',
      'отменен': 'status-cancelled'
    };
    return statusMap[status] || 'status-new';
  };

  const getStatusLabel = (status) => {
    const labels = {
      'новый': 'Новый',
      'в сборке': 'В сборке',
      'собран': 'Собран',
      'упакован': 'Упакован',
      'отправлен': 'Отправлен',
      'получен': 'Получен',
      'отменен': 'Отменен'
    };
    return labels[status] || status;
  };

  const getDeliveryLabel = (method) => {
    const labels = {
      'courier': 'Курьером',
      'pickup': 'Самовывоз',
      'post': 'Почтой'
    };
    return labels[method] || method;
  };

  const getPaymentLabel = (method) => {
    const labels = {
      'card_online': 'Картой онлайн',
      'card_courier': 'Картой курьеру',
      'cash': 'Наличными'
    };
    return labels[method] || method;
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>Личный кабинет</h2>
        <div className="profile-info">
          <p><strong>Имя:</strong> {user?.name || 'Не указано'}</p>
          <p><strong>Email:</strong> {user?.email || 'Не указан'}</p>
          <p><strong>Телефон:</strong> {user?.phone || 'Не указан'}</p>
        </div>
      </div>

      <div className="profile-card">
        <h3>История заказов</h3>
        {orders.length === 0 ? (
          <p>У вас пока нет заказов</p>
        ) : (
          orders.map(order => (
            <div 
              key={order.id} 
              className="order-card" 
              onClick={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)}
              style={{ cursor: 'pointer' }}
            >
              <div className="order-header">
                <span><strong>Заказ #{order.order_number}</strong></span>
                <span>{new Date(order.created_at).toLocaleDateString('ru-RU')}</span>
                <span className={`order-status ${getStatusClass(order.status)}`}>
                  {getStatusLabel(order.status)}
                </span>
              </div>
              <div className="order-body">
                <p>Сумма: {Number(order.total).toLocaleString()} ₽</p>
                <p>Способ доставки: {getDeliveryLabel(order.delivery_method)}</p>
                <p>Способ оплаты: {getPaymentLabel(order.payment_method)}</p>
                {selectedOrder === order.id && (
                  <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #eee' }}>
                    <h4>Товары в заказе:</h4>
                    {order.items && order.items.length > 0 ? (
                      order.items.map((item, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0' }}>
                          <span>{item.product_name} (Размер: {item.size}) x {item.quantity}</span>
                          <span>{Number(item.price * item.quantity).toLocaleString()} ₽</span>
                        </div>
                      ))
                    ) : (
                      <p>Товары не загружены</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Profile;