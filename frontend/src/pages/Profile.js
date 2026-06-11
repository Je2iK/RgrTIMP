import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { logout } from '../store/authSlice';

const ROLE_LABELS = { admin: 'Администратор', employee: 'Сотрудник', user: 'Пользователь' };
const PERM_LABELS = { view: 'Просмотр', create: 'Создание', edit: 'Редактирование', delete: 'Удаление' };

const Profile = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, role, permissions } = useSelector(state => state.auth);

    const handleLogout = () => {
        api.post('/api/logout', {}).finally(() => { dispatch(logout()); navigate('/login'); });
    };

    return (
        <div style={s.page}>
            <div style={s.card}>
                <div style={s.cardHeader}>
                    <h2 style={s.cardTitle}>Профиль пользователя</h2>
                    <div style={s.btnGroup}>
                        <button onClick={() => navigate('/')} style={s.btnGray}>На главную</button>
                        <button onClick={handleLogout} style={s.btnRed}>Выйти</button>
                    </div>
                </div>

                <div style={s.section}>
                    <div style={s.avatar}>{user?.login?.charAt(0).toUpperCase() || 'U'}</div>
                    <div style={s.info}>
                        <div style={s.infoRow}>
                            <span style={s.infoLabel}>Логин</span>
                            <span style={s.infoValue}>{user?.login}</span>
                        </div>
                        <div style={s.infoRow}>
                            <span style={s.infoLabel}>Роль</span>
                            <span style={s.roleBadge}>{ROLE_LABELS[role] || role}</span>
                        </div>
                        <div style={s.infoRow}>
                            <span style={s.infoLabel}>ID</span>
                            <span style={{...s.infoValue, fontFamily: 'monospace', fontSize: '12px', color: '#94a3b8'}}>{user?.id}</span>
                        </div>
                    </div>
                </div>

                <div style={s.permSection}>
                    <div style={s.permTitle}>Права доступа</div>
                    <div style={s.permGrid}>
                        {Object.entries(PERM_LABELS).map(([key, label]) => (
                            <div key={key} style={s.permItem}>
                                <span style={{...s.permDot, backgroundColor: permissions?.[key] ? '#16a34a' : '#d1d5db'}} />
                                <span style={{...s.permLabel, color: permissions?.[key] ? '#1a2332' : '#94a3b8'}}>{label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={s.linksSection}>
                    <button onClick={() => navigate('/safety-stats')} style={s.linkBtn}>Статистика безопасности</button>
                    {role === 'admin' && <button onClick={() => navigate('/audit-logs')} style={s.linkBtn}>Журнал аудита</button>}
                </div>
            </div>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: '#f1f5f9', padding: '32px 24px', fontFamily: 'system-ui, sans-serif' },
    card: { maxWidth: '600px', margin: '0 auto', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid #e2e8f0' },
    cardTitle: { margin: 0, fontSize: '18px', fontWeight: '700', color: '#1a2332' },
    btnGroup: { display: 'flex', gap: '8px' },
    btnGray: { padding: '8px 16px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
    btnRed: { padding: '8px 16px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
    section: { display: 'flex', alignItems: 'center', gap: '24px', padding: '28px', borderBottom: '1px solid #f1f5f9' },
    avatar: { width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#1a2332', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: '700', flexShrink: 0 },
    info: { display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 },
    infoRow: { display: 'flex', alignItems: 'center', gap: '16px' },
    infoLabel: { minWidth: '60px', fontSize: '13px', fontWeight: '600', color: '#64748b' },
    infoValue: { fontSize: '14px', color: '#1a2332', fontWeight: '500' },
    roleBadge: { padding: '3px 12px', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: '4px', fontSize: '13px', fontWeight: '600' },
    permSection: { padding: '24px 28px', borderBottom: '1px solid #f1f5f9' },
    permTitle: { fontSize: '13px', fontWeight: '700', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px' },
    permGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' },
    permItem: { display: 'flex', alignItems: 'center', gap: '10px' },
    permDot: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0 },
    permLabel: { fontSize: '14px' },
    linksSection: { padding: '20px 28px', display: 'flex', gap: '10px' },
    linkBtn: { padding: '8px 16px', backgroundColor: '#f8fafc', color: '#374151', border: '1px solid #e2e8f0', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
};

export default Profile;
