import { useState } from 'react';

export default function SneakerCard({ sneaker, user }) {
  const [liked, setLiked] = useState(false);

  const addToCart = () => {
    if (user?.role !== 'user') return;
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart.push(sneaker);
    localStorage.setItem('cart', JSON.stringify(cart));
    setLiked(true);
  };

  return (
    <div className="sneaker-card">
      <img src={sneaker.image} alt={sneaker.name} />
      <h3>{sneaker.name}</h3>
      <p>{sneaker.description}</p>
      <p className="price">{sneaker.price}₽</p>
      {user?.role === 'user' && (
        <button onClick={addToCart} style={{ background: liked ? 'red' : '#ff4500', color: '#fff' }}>
          ♥
        </button>
      )}
    </div>
  );
}