import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';

export default function Home() {
  const [sneakers, setSneakers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSneakers = async () => {
      try {
        const res = await api.get('/api/sneakers'); // ✅ правильный путь
        setSneakers(res.data);
      } catch (err) {
        console.error('Ошибка загрузки:', err);

        if (err.response?.status === 401) {
          navigate('/login'); // только если реально не авторизован
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSneakers();
  }, [navigate]);

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  if (loading) {
    return <div style={{ color: 'white', padding: '40px' }}>Загрузка...</div>;
  }

  return (
    <div style={{ background: '#0f0f0f', minHeight: '100vh', color: '#fff' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        padding: '20px 40px',
        background: '#1a1a1a'
      }}>
        <h1>🛍️ SneakerStore</h1>
        <button onClick={logout}>Выйти</button>
      </div>

      <div style={{ padding: '40px' }}>
        <h2>Наши кроссовки</h2>

        <div style={{ display: 'grid', gap: '20px' }}>
          {sneakers.map(s => (
            <div key={s.id}>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <b>{s.price} ₽</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}