import React, { useState } from 'react';
import api from '../api';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../store/authSlice';

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!username || !password) { setError('Заполните все поля'); return; }
        try {
            setLoading(true);
            const response = await api.post('/api/login', { login: username, passwd: password });
            dispatch(login(response.data.user));
            navigate('/');
        } catch (err) {
            if (err.response?.status === 401) setError('Неверный логин или пароль');
            else if (err.response?.status === 429) setError('Слишком много попыток. Попробуйте через 15 минут.');
            else if (err.response?.status === 500) setError('Ошибка сервера');
            else setError('Не удалось подключиться к серверу');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={s.page}>
            <div style={s.card}>
                <div style={s.brand}>Система мониторинга безопасности</div>
                <h2 style={s.title}>Вход в систему</h2>
                <form onSubmit={handleSubmit} style={s.form}>
                    <div style={s.field}>
                        <label style={s.label}>Логин</label>
                        <input style={s.input} type="text" value={username} onChange={e => setUsername(e.target.value)} disabled={loading} placeholder="Введите логин" />
                    </div>
                    <div style={s.field}>
                        <label style={s.label}>Пароль</label>
                        <input style={s.input} type="password" value={password} onChange={e => setPassword(e.target.value)} disabled={loading} placeholder="Введите пароль" />
                    </div>
                    {error && <div style={s.error}>{error}</div>}
                    <button type="submit" disabled={loading} style={s.btn}>{loading ? 'Выполняется вход...' : 'Войти'}</button>
                </form>
                <p style={s.footer}>Нет аккаунта? <Link to="/register" style={s.link}>Зарегистрироваться</Link></p>
            </div>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9' },
    card: { backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1), 0 4px 16px rgba(0,0,0,0.06)', padding: '48px 40px', width: '100%', maxWidth: '400px' },
    brand: { fontSize: '12px', fontWeight: '600', color: '#2563eb', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '24px', textAlign: 'center' },
    title: { margin: '0 0 32px', fontSize: '24px', fontWeight: '700', color: '#1a2332', textAlign: 'center' },
    form: { display: 'flex', flexDirection: 'column', gap: '20px' },
    field: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '13px', fontWeight: '600', color: '#374151', letterSpacing: '0.02em' },
    input: { padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '15px', color: '#1a2332', outline: 'none', transition: 'border-color 0.15s' },
    error: { padding: '10px 14px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: '#dc2626', fontSize: '14px' },
    btn: { padding: '11px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginTop: '4px' },
    footer: { textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#64748b' },
    link: { color: '#2563eb', textDecoration: 'none', fontWeight: '500' },
};

export default Login;
