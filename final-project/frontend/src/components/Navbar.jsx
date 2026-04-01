import { Link } from 'react-router-dom';

export default function Navbar({ user }) {
  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = '/login';
  };

  return (
    <nav>
      <Link to="/">Home</Link>
      {user ? (
        <>
          <span style={{ marginLeft: '20px' }}>{user.username} ({user.role})</span>
          {user.role === 'admin' && <Link to="/admin" style={{ marginLeft: '10px' }}>Admin</Link>}
          {user.role === 'user' && <Link to="/cart" style={{ marginLeft: '10px' }}>Cart</Link>}
          <button onClick={logout} style={{ marginLeft: '20px' }}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/login" style={{ marginLeft: '10px' }}>Login</Link>
          <Link to="/register" style={{ marginLeft: '10px' }}>Register</Link>
        </>
      )}
    </nav>
  );
}