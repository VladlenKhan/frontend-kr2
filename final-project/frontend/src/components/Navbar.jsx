import { Link } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    onLogout?.();
    window.location.href = '/login';
  };

  return (
    <nav className="main-nav">
      <Link className="brand" to="/">KR2 Sneakers</Link>
      {user ? (
        <div className="nav-links">
          <Link to="/">Главная</Link>
          {user.role === 'user' && <Link to="/cart">Корзина</Link>}
          {user.role === 'admin' && <Link to="/admin">Админ</Link>}
          <Link to="/profile">Профиль</Link>
          <span className="nav-user">{user.username} ({user.role})</span>
          <button onClick={logout}>Выйти</button>
        </div>
      ) : (
        <div className="nav-links">
          <Link to="/">Главная</Link>
          <Link to="/login">Вход</Link>
          <Link to="/register">Регистрация</Link>
        </div>
      )}
    </nav>
  );
}