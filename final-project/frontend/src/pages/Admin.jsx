import { useState, useEffect } from 'react';
import { fetchSneakers, createSneaker } from '../api/api';

export default function Admin() {
  const [sneakers, setSneakers] = useState([]);
  const [newSneaker, setNewSneaker] = useState({ name: '', price: '', description: '', image: '' });

  useEffect(() => {
    fetchSneakers().then(setSneakers);
  }, []);

  const handleCreate = async () => {
    const res = await createSneaker(newSneaker);
    setSneakers([...sneakers, res]);
    setNewSneaker({ name: '', price: '', description: '', image: '' });
  };

  return (
    <div className="container">
      <h1>Admin Panel</h1>
      <div style={{ marginBottom: '20px' }}>
        <input placeholder="Name" value={newSneaker.name} onChange={e => setNewSneaker({ ...newSneaker, name: e.target.value })} />
        <input placeholder="Price" type="number" value={newSneaker.price} onChange={e => setNewSneaker({ ...newSneaker, price: e.target.value })} />
        <input placeholder="Description" value={newSneaker.description} onChange={e => setNewSneaker({ ...newSneaker, description: e.target.value })} />
        <input placeholder="Image URL" value={newSneaker.image} onChange={e => setNewSneaker({ ...newSneaker, image: e.target.value })} />
        <button onClick={handleCreate}>Add Sneaker</button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
        {sneakers.map(s => (
          <div key={s.id} className="sneaker-card">
            <img src={s.image} alt={s.name} />
            <h3>{s.name}</h3>
            <p>{s.description}</p>
            <p className="price">{s.price}₽</p>
          </div>
        ))}
      </div>
    </div>
  );
}