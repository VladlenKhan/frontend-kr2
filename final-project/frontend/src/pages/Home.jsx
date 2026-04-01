import { useEffect, useState } from 'react';
import { fetchSneakers, getProfile } from '../api/api';
import SneakerCard from '../components/SneakerCard';

export default function Home() {
  const [sneakers, setSneakers] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchSneakers().then(setSneakers);
    getProfile().then(res => { if (!res.error) setUser(res); });
  }, []);

  return (
    <div className="container home-page">
      <section className="hero">
        <div className="hero__content">
          <p className="hero__badge">Sneaker Store</p>
          <h1>Найди свою идеальную пару кроссовок</h1>
          <p className="hero__subtitle">
            Актуальные модели, удобная посадка и стиль, который подчёркивает тебя каждый день.
          </p>
        </div>
      </section>

      <section className="catalog">
        <div className="catalog__header">
          <h2>Популярные модели</h2>
          <span>{sneakers.length} товаров</span>
        </div>

        <div className="catalog__grid">
          {sneakers.map((s) => (
            <SneakerCard key={s.id} sneaker={s} user={user} />
          ))}
        </div>
      </section>
    </div>
  );
}