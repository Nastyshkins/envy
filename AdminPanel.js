// frontend/src/pages/AdminPanel.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, ordersRes, usersRes, lowStockRes] = await Promise.all([
        axios.get('/api/admin.php?action=stats'),
        axios.get('/api/admin.php?action=orders'),
        axios.get('/api/admin.php?action=users'),
        axios.get('/api/admin.php?action=low-stock')
      ]);
      setStats(statsRes.data);
      setOrders(ordersRes.data);
      setUsers(usersRes.data);
      setLowStock(lowStockRes.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axios.put('/api/admin.php', { order_id: orderId, status });
      toast.success('Статус заказа обновлен');
      fetchData();
    } catch (error) {
      toast.error('Ошибка обновления статуса');
    }
  };

  const deleteProduct = async (productId) => {
    if (!window.confirm('Удалить этот товар?')) return;
    try {
      await axios.delete(`/api/admin.php?product_id=${productId}`);
      toast.success('Товар удален');
      fetchData();
    } catch (error) {
      toast.error('Ошибка удаления товара');
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="admin-container">
      <h2>Админ панель</h2>
      
      <div className="admin-tabs">
        <button onClick={() => setActiveTab('stats')} className={activeTab === 'stats' ? 'active' : ''}>
          Статистика
        </button>
        <button onClick={() => setActiveTab('orders')} className={activeTab === 'orders' ? 'active' : ''}>
          Заказы
        </button>
        <button onClick={() => setActiveTab('users')} className={activeTab === 'users' ? 'active' : ''}>
          Пользователи
        </button>
        <button onClick={() => setActiveTab('stock')} className={activeTab === 'stock' ? 'active' : ''}>
          Остатки
        </button>
      </div>

      {activeTab === 'stats' && stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h4>Товаров</h4>
            <p>{stats.total_products}</p>
          </div>
          <div className="stat-card">
            <h4>Пользователей</h4>
            <p>{stats.total_users}</p>
          </div>
          <div className="stat-card">
            <h4>Выручка</h4>
            <p>{Number(stats.total_revenue).toLocaleString()} ₽</p>
          </div>
          <div className="stat-card">
            <h4>Заказов</h4>
            <p>{stats.total_orders}</p>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div>
          <h3>Все заказы</h3>
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <span><strong>Заказ #{order.order_number}</strong></span>
                <span>{new Date(order.created_at).toLocaleDateString()}</span>
                <span>{order.user_name} ({order.user_email})</span>
              </div>
              <div className="order-body">
                <p>Сумма: {Number(order.total).toLocaleString()} ₽</p>
                <p>Статус: 
                  <select 
                    value={order.status} 
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    style={{ marginLeft: '0.5rem' }}
                  >
                    <option value="новый">Новый</option>
                    <option value="в сборке">В сборке</option>
                    <option value="собран">Собран</option>
                    <option value="упакован">Упакован</option>
                    <option value="отправлен">Отправлен</option>
                    <option value="получен">Получен</option>
                    <option value="отменен">Отменен</option>
                  </select>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'users' && (
        <div>
          <h3>Пользователи</h3>
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Имя</th>
                <th>Email</th>
                <th>Телефон</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'stock' && (
        <div>
          <h3>Низкий остаток (менее 5 шт.)</h3>
          {lowStock.length === 0 ? (
            <p>Все товары в достаточном количестве</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Товар</th>
                  <th>Размер</th>
                  <th>Остаток</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map(item => (
                  <tr key={`${item.id}-${item.size}`}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>{item.size}</td>
                    <td style={{ color: item.quantity === 0 ? 'red' : 'orange' }}>{item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;