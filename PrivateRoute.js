import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const PrivateRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Проверка на администратора (упрощенно - по email)
  // В реальном проекте должна быть проверка роли в БД
  if (adminOnly && user.email !== 'admin@envy.ru') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PrivateRoute;