import { useState } from 'react';
import { loginUser, getProfile } from '../api/api';
import { Link, useNavigate } from 'react-router-dom';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    const res = await loginUser({ username, password });
    if (res.accessToken) {
      localStorage.setItem('accessToken', res.accessToken);
      localStorage.setItem('refreshToken', res.refreshToken);
      const profile = await getProfile();
      if (!profile?.error) onLogin?.(profile);
      navigate('/'); // редирект на главную
    } else {
      setMsg(res.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="form auth-card">
        <h1>Вход в аккаунт</h1>
        <p className="auth-subtitle">Продолжи покупки своих любимых кроссовок.</p>
        <form onSubmit={handleSubmit}>
          <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit">Войти</button>
        </form>
        <p className="auth-alt">
          Нет аккаунта? <Link to="/register">Создать</Link>
        </p>
        {msg && <p>{msg}</p>}
      </div>
    </div>
  );
}