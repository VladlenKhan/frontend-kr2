import { useState } from 'react';
import { registerUser } from '../api/api';
import { Link, useNavigate } from 'react-router-dom';

export default function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    const res = await registerUser({ username, password, role });
    if (res.message) {
      navigate('/login'); // перенаправление после успешной регистрации
    } else {
      setMsg(res.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="form auth-card">
        <h1>Регистрация</h1>
        <p className="auth-subtitle">Создай аккаунт и собирай свой идеальный дроп.</p>
        <form onSubmit={handleSubmit}>
          <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role">
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit">Создать аккаунт</button>
        </form>
        <p className="auth-alt">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
        {msg && <p>{msg}</p>}
      </div>
    </div>
  );
}