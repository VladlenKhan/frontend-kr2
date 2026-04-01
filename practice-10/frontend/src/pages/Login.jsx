import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        console.log('🚀 Попытка входа...', { username, password });

        try {
            const res = await api.post('/api/auth/login', { username, password });

            console.log('✅ Ответ от сервера:', res.data);

            if (res.data.accessToken) {
                localStorage.setItem('accessToken', res.data.accessToken);
                localStorage.setItem('refreshToken', res.data.refreshToken || '');

                console.log('✅ Токены сохранены в localStorage');
                navigate('/');        // ← должен перекинуть на главную
            } else {
                console.error('❌ Нет accessToken в ответе');
                setError('Ошибка: сервер не вернул токен');
            }
        } catch (err) {
            console.error('❌ Ошибка при входе:', err.response?.data || err.message);
            setError(err.response?.data?.error || 'Неверные данные или сервер не отвечает');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Вход в аккаунт</h2>
                <p>Введите свои данные</p>

                {error && <p className="error">{error}</p>}

                <form onSubmit={handleSubmit}>
                    <input
                        className="auth-input"
                        type="text"
                        placeholder="Имя пользователя"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                    <input
                        className="auth-input"
                        type="password"
                        placeholder="Пароль"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit" className="auth-button" disabled={loading}>
                        {loading ? 'Вход...' : 'Войти'}
                    </button>
                </form>

                <p style={{ marginTop: '25px' }}>
                    Нет аккаунта? <a href="/register" style={{ color: '#e63939' }}>Зарегистрироваться</a>
                </p>
            </div>
        </div>
    );
}