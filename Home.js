import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/products.php?category=clothing')
      .then(res => {
        setFeaturedProducts(res.data.slice(0, 4));
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const reviews = [
    { text: "Потрясающее качество! Куртка просто бомба 🔥", author: "Анна С.", description: "Очень довольна покупкой" },
    { text: "Отличный сервис и быстрая доставка", author: "Мария К.", description: "Буду заказывать ещё" },
    { text: "Лучший магазин для тех, кто следит за модой", author: "Елена И.", description: "Стильные вещи" }
  ];

  return (
    <>
      <section className="hero">
        <h1>Сочетай невозможное</h1>
        <p>Уникальные вещи для твоего неповторимого стиля</p>
      </section>

      <div className="container">
        <h2>Популярные товары</h2>
        {loading ? (
          <div className="loading">Загрузка...</div>
        ) : (
          <div className="products-grid">
            {featuredProducts.map(product => (
              <div key={product.id} className="product-card">
                <img src={product.image_url} alt={product.name} className="product-image" />
                <div className="product-info">
                  <h3 className="product-title">{product.name}</h3>
                  <div className="product-rating">★ {Number(product.rating).toFixed(1)}</div>
                  <div className="product-price">{Number(product.price).toLocaleString()} ₽</div>
                  <Link to={`/product/${product.id}`}>
                    <button className="btn">Подробнее</button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <section className="reviews">
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Отзывы</h2>
        <div className="reviews-grid">
          {reviews.map((review, i) => (
            <div key={i} className="review-card">
              <p className="review-text">“{review.text}”</p>
              <p className="review-author">{review.author}</p>
              <small>{review.description}</small>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>EnvY</h4>
            <p>Сочетай невозможное</p>
          </div>
          <div className="footer-section">
            <h4>О магазине</h4>
            <a href="#">О нас</a>
            <a href="#">Каталог</a>
            <a href="#">Контакты</a>
          </div>
          <div className="footer-section">
            <h4>Помощь</h4>
            <a href="#">Доставка</a>
            <a href="#">Оплата</a>
            <a href="#">Возврат</a>
          </div>
          <div className="footer-section">
            <h4>Контакты</h4>
            <p>8-800-555-35-35</p>
            <p>info@envy.ru</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2024 EnvY. Все права защищены.</p>
        </div>
      </footer>
    </>
  );
};

export default Home;