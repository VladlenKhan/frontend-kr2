import { useEffect, useMemo, useState } from 'react';
import { createSneaker, deleteSneaker, fetchSneakers, updateSneaker } from '../api/api';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
  const [sneakers, setSneakers] = useState([]);
  const [newSneaker, setNewSneaker] = useState({ name: '', price: '', description: '', image: '' });
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ name: '', price: '', description: '', image: '' });
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchSneakers().then(setSneakers);
  }, []);

  const sorted = useMemo(
    () => [...sneakers].sort((a, b) => String(a.name).localeCompare(String(b.name))),
    [sneakers]
  );

  const handleCreate = async () => {
    setMsg('');
    const res = await createSneaker(newSneaker);
    if (res?.error) return setMsg(res.error);
    setSneakers((prev) => [...prev, res]);
    setNewSneaker({ name: '', price: '', description: '', image: '' });
  };

  const startEdit = (s) => {
    setMsg('');
    setEditingId(s.id);
    setDraft({
      name: s.name || '',
      price: s.price ?? '',
      description: s.description || '',
      image: s.image || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft({ name: '', price: '', description: '', image: '' });
  };

  const saveEdit = async () => {
    if (!editingId) return;
    setMsg('');
    const res = await updateSneaker(editingId, draft);
    if (res?.error) return setMsg(res.error);
    setSneakers((prev) => prev.map((s) => (s.id === editingId ? { ...s, ...res } : s)));
    cancelEdit();
  };

  const remove = async (id) => {
    setMsg('');
    const res = await deleteSneaker(id);
    if (res?.error) return setMsg(res.error);
    setSneakers((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="container">
      <div className="admin">
        <div className="admin__header">
          <h1>Админ-панель</h1>
          <button className="admin__back" onClick={() => navigate('/')}>На главную</button>
        </div>

        {msg && <p className="admin__msg">{msg}</p>}

        <div className="admin__forms">
          <div className="admin-card">
            <h2>Добавить товар</h2>
            <div className="admin-form">
              <input placeholder="Name" value={newSneaker.name} onChange={e => setNewSneaker({ ...newSneaker, name: e.target.value })} />
              <input placeholder="Price" type="number" value={newSneaker.price} onChange={e => setNewSneaker({ ...newSneaker, price: e.target.value })} />
              <input placeholder="Description" value={newSneaker.description} onChange={e => setNewSneaker({ ...newSneaker, description: e.target.value })} />
              <input placeholder="Image URL" value={newSneaker.image} onChange={e => setNewSneaker({ ...newSneaker, image: e.target.value })} />
              <button onClick={handleCreate}>Добавить</button>
            </div>
          </div>

          <div className="admin-card">
            <h2>Редактировать товар</h2>
            {editingId ? (
              <div className="admin-form">
                <input placeholder="Name" value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
                <input placeholder="Price" type="number" value={draft.price} onChange={e => setDraft({ ...draft, price: e.target.value })} />
                <input placeholder="Description" value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} />
                <input placeholder="Image URL" value={draft.image} onChange={e => setDraft({ ...draft, image: e.target.value })} />
                <div className="admin-actions">
                  <button onClick={saveEdit}>Сохранить</button>
                  <button className="secondary" onClick={cancelEdit}>Отмена</button>
                </div>
              </div>
            ) : (
              <p className="admin-hint">Нажми “Редактировать” у товара ниже.</p>
            )}
          </div>
        </div>

        <div className="admin__grid">
          {sorted.map((s) => (
            <div key={s.id} className="admin-item">
              <div className="admin-item__preview">
                <img src={s.image} alt={s.name} />
              </div>
              <div className="admin-item__meta">
                <div className="admin-item__name">{s.name}</div>
                <div className="admin-item__desc">{s.description}</div>
                <div className="admin-item__price">{s.price}₽</div>
              </div>
              <div className="admin-item__actions">
                <button onClick={() => startEdit(s)}>Редактировать</button>
                <button className="danger" onClick={() => remove(s.id)}>Удалить</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}