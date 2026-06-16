import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: ''
  });
  const { login, register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isLogin) {
      const success = await login(formData.email, formData.password);
      if (success) {
        toast.success('Добро пожаловать!');
        navigate('/');
      } else {
        toast.error('Неверный email или пароль');
      }
    } else {
      if (!formData.name || !formData.phone) {
        toast.error('Заполните все поля');
        return;
      }
      const success = await register(formData.email, formData.password, formData.name, formData.phone);
      if (success) {
        toast.success('Регистрация успешна!');
        navigate('/');
      } else {
        toast.error('Ошибка регистрации');
      }
    }
  };

  return (
    <div className="auth-container">
      <h2>{isLogin ? 'Вход в аккаунт' : 'Регистрация'}</h2>
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />
        </div>
        <div className="form-group">
          <label>Пароль</label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            required
          />
        </div>
        {!isLogin && (
          <>
            <div className="form-group">
              <label>Имя</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Телефон</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                required
              />
            </div>
          </>
        )}
        <button type="submit" className="btn btn-primary">
          {isLogin ? 'Войти' : 'Зарегистрироваться'}
        </button>
      </form>
      <div className="auth-link">
        {isLogin ? (
          <p>Нет аккаунта? <a onClick={() => setIsLogin(false)} style={{cursor: 'pointer'}}>Зарегистрироваться</a></p>
        ) : (
          <p>Уже есть аккаунт? <a onClick={() => setIsLogin(true)} style={{cursor: 'pointer'}}>Войти</a></p>
        )}
      </div>
    </div>
  );
};

export default Login;