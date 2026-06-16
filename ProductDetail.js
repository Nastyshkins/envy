import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`/api/products.php?id=${id}`);
        setProduct(res.data);
        // ✅ Безопасная проверка sizes
        if (Array.isArray(res.data.sizes) && res.data.sizes.length > 0) {
          const availableSize = res.data.sizes.find(s => s.quantity > 0);
          if (availableSize) setSelectedSize(availableSize.size);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        toast.error('Товар не найден');
        navigate('/catalog');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Войдите в аккаунт чтобы добавить товар в корзину');
      navigate('/login');
      return;
    }

    if (!selectedSize) {
      toast.error('Выберите размер');
      return;
    }

    try {
      await addToCart(product.id, selectedSize, quantity);
      toast.success('Товар добавлен в корзину');
    } catch (error) {
      toast.error('Ошибка при добавлении в корзину');
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (!product) {
    return <div className="loading">Товар не найден</div>;
  }

  // ✅ Безопасная проверка на массив
  const availableSizes = Array.isArray(product.sizes) 
    ? product.sizes.filter(s => s.quantity > 0) 
    : [];

  return (
    <div className="product-detail">
      <img src={product.image_url} alt={product.name} className="product-detail-image" />
      <div className="product-detail-info">
        <h1 className="product-detail-title">{product.name}</h1>
        <div className="product-rating" style={{ fontSize: '1.2rem' }}>★ {Number(product.rating).toFixed(1)}</div>
        <div className="product-detail-price">{Number(product.price).toLocaleString()} ₽</div>
        
        <p className="product-detail-description">{product.description}</p>
        
        <div className="product-detail-meta">
          <p><strong>Страна:</strong> {product.country || 'Не указана'}</p>
          <p><strong>Совет по размеру:</strong> {product.size_advice || 'Смотрите по размерной сетке'}</p>
        </div>

        <div className="size-selector">
          <label><strong>Выберите размер:</strong></label>
          <div className="size-buttons">
            {availableSizes.map(size => (
              <button
                key={size.size}
                onClick={() => setSelectedSize(size.size)}
                className={`size-btn ${selectedSize === size.size ? 'selected' : ''}`}
              >
                {size.size}
              </button>
            ))}
          </div>
          {availableSizes.length === 0 && (
            <p style={{ color: '#999' }}>Нет доступных размеров</p>
          )}
        </div>

        <div className="quantity-selector">
          <label><strong>Количество:</strong></label>
          <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="quantity-btn">-</button>
          <span style={{ minWidth: '40px', textAlign: 'center' }}>{quantity}</span>
          <button onClick={() => setQuantity(quantity + 1)} className="quantity-btn">+</button>
        </div>

        <button 
          onClick={handleAddToCart} 
          className="btn btn-primary" 
          style={{ marginTop: '1rem' }}
          disabled={availableSizes.length === 0}
        >
          {availableSizes.length === 0 ? 'Нет в наличии' : 'Добавить в корзину'}
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;