import React, { useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const navigate = useNavigate();
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (!login || !password || !confirmPassword) { setError('Заполните все поля'); return; }
        if (password !== confirmPassword) { setError('Пароли не совпадают'); return; }
        if (password.length < 6) { setError('Пароль должен быть не менее 6 символов'); return; }

        setLoading(true);
        api.post('/api/register', { login, passwd: password })
            .then(() => navigate('/login'))
            .catch(err => {
                if (err.response?.status === 429) setError('Слишком много попыток. Попробуйте через 15 минут.');
                else setError(err.response?.data?.error || 'Ошибка регистрации');
            })
            .finally(() => setLoading(false));
    };

    return (
        <div style={s.page}>
            <div style={s.card}>
                <div style={s.brand}>Система мониторинга безопасности</div>
                <h2 style={s.title}>Регистрация</h2>
                <form onSubmit={handleSubmit} style={s.form}>
                    <div style={s.field}>
                        <label style={s.label}>Логин</label>
                        <input style={s.input} type="text" value={login} onChange={e => setLogin(e.target.value)} disabled={loading} placeholder="Введите логин" />
                    </div>
                    <div style={s.field}>
                        <label style={s.label}>Пароль</label>
                        <input style={s.input} type="password" value={password} onChange={e => setPassword(e.target.value)} disabled={loading} placeholder="Не менее 6 символов" />
                    </div>
                    <div style={s.field}>
                        <label style={s.label}>Подтверждение пароля</label>
                        <input style={s.input} type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} disabled={loading} placeholder="Повторите пароль" />
                    </div>
                    {error && <div style={s.error}>{error}</div>}
                    <button type="submit" disabled={loading} style={s.btn}>{loading ? 'Регистрация...' : 'Зарегистрироваться'}</button>
                </form>
                <p style={s.footer}>Уже есть аккаунт? <Link to="/login" style={s.link}>Войти</Link></p>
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
    input: { padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '15px', color: '#1a2332', outline: 'none' },
    error: { padding: '10px 14px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: '#dc2626', fontSize: '14px' },
    btn: { padding: '11px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginTop: '4px' },
    footer: { textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#64748b' },
    link: { color: '#2563eb', textDecoration: 'none', fontWeight: '500' },
};

export default Register;
