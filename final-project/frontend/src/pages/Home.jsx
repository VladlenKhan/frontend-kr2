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
    <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
      {sneakers.map(s => (
        <SneakerCard key={s.id} sneaker={s} user={user} />
      ))}
    </div>
  );
}