import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import api from '../api';
import Spinner from '../Spinner';

const ROLE_LABELS = { admin: 'Администратор', employee: 'Сотрудник', user: 'Пользователь' };
const ROLE_COLORS = {
    admin:    { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
    employee: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
    user:     { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
};

const AdminPanel = () => {
    const dispatch = useDispatch();
    const { user, role } = useSelector(state => state.auth);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editingRole, setEditingRole] = useState('');
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (role !== 'admin') return;
        api.get('/api/users')
            .then(res => setUsers(res.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [role]);

    const handleLogout = () => {
        api.post('/api/logout', {}).finally(() => dispatch(logout()));
    };

    const startEdit = (u) => {
        setEditingId(u.id);
        setEditingRole(u.role);
        setSuccess('');
        setError('');
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditingRole('');
    };

    const saveRole = (id) => {
        setSaving(true);
        setError('');
        api.put(`/api/users/${id}/role`, { role: editingRole })
            .then(res => {
                setUsers(prev => prev.map(u => u.id === id ? { ...u, role: res.data.role } : u));
                setEditingId(null);
                setSuccess(`Роль пользователя успешно обновлена.`);
                setTimeout(() => setSuccess(''), 3000);
            })
            .catch(err => setError(err.response?.data?.error || 'Ошибка при обновлении роли.'))
            .finally(() => setSaving(false));
    };

    if (role !== 'admin') {
        return (
            <div style={s.page}>
                <div style={s.forbidden}>Доступ запрещён. Только для администраторов.</div>
            </div>
        );
    }

    const filtered = users.filter(u => {
        const q = search.toLowerCase();
        return !q || u.login.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
    });

    return (
        <div style={s.page}>
            <header style={s.header}>
                <div style={s.headerLeft}>
                    <span style={s.logo}>СМБ</span>
                    <span style={s.headerTitle}>Система мониторинга безопасности</span>
                </div>
                <div style={s.headerRight}>
                    <Link to="/" style={s.navBtn}>Инциденты</Link>
                    <Link to="/safety-stats" style={s.navBtn}>Статистика</Link>
                    <Link to="/audit-logs" style={s.navBtn}>Журнал аудита</Link>
                    <Link to="/profile" style={s.navBtnActive}>{user?.login}</Link>
                    <button onClick={handleLogout} style={s.logoutBtn}>Выйти</button>
                </div>
            </header>

            <main style={s.main}>
                {error && <div style={s.errorBanner}>{error}</div>}
                {success && <div style={s.successBanner}>{success}</div>}

                <div style={s.toolbar}>
                    <div style={s.toolbarLeft}>
                        <h1 style={s.pageTitle}>
                            Пользователи <span style={s.count}>{filtered.length}</span>
                        </h1>
                    </div>
                    <div style={s.toolbarRight}>
                        <input
                            type="text"
                            placeholder="Поиск по логину или роли..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            style={s.searchInput}
                        />
                    </div>
                </div>

                {loading ? <Spinner /> : (
                    <div style={s.table}>
                        <div style={s.tableHead}>
                            <div style={{...s.col, flex: '1'}}>Логин</div>
                            <div style={{...s.col, flex: '0 0 160px'}}>Роль</div>
                            <div style={{...s.col, flex: '0 0 160px'}}>Дата регистрации</div>
                            <div style={{...s.col, flex: '0 0 180px', justifyContent: 'flex-end'}}>Действия</div>
                        </div>

                        {filtered.length === 0 && (
                            <div style={s.empty}>Пользователи не найдены</div>
                        )}

                        {filtered.map(u => {
                            const rc = ROLE_COLORS[u.role] || ROLE_COLORS.user;
                            const isEditing = editingId === u.id;
                            const isMe = u.id === user?.id;

                            return (
                                <div key={u.id} style={s.row}>
                                    <div style={{...s.col, flex: '1', gap: '6px'}}>
                                        <span style={s.loginText}>{u.login}</span>
                                        {isMe && <span style={s.meBadge}>вы</span>}
                                    </div>

                                    <div style={{...s.col, flex: '0 0 160px'}}>
                                        {isEditing ? (
                                            <select
                                                value={editingRole}
                                                onChange={e => setEditingRole(e.target.value)}
                                                style={s.roleSelect}
                                                autoFocus
                                            >
                                                <option value="admin">Администратор</option>
                                                <option value="employee">Сотрудник</option>
                                                <option value="user">Пользователь</option>
                                            </select>
                                        ) : (
                                            <span style={{...s.badge, background: rc.bg, color: rc.color, border: `1px solid ${rc.border}`}}>
                                                {ROLE_LABELS[u.role] || u.role}
                                            </span>
                                        )}
                                    </div>

                                    <div style={{...s.col, flex: '0 0 160px', color: '#64748b', fontSize: '13px'}}>
                                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString('ru-RU') : '—'}
                                    </div>

                                    <div style={{...s.col, flex: '0 0 180px', justifyContent: 'flex-end', gap: '8px'}}>
                                        {isEditing ? (
                                            <>
                                                <button
                                                    onClick={() => saveRole(u.id)}
                                                    disabled={saving}
                                                    style={s.saveBtn}
                                                >
                                                    {saving ? 'Сохранение...' : 'Сохранить'}
                                                </button>
                                                <button onClick={cancelEdit} style={s.cancelBtn}>Отмена</button>
                                            </>
                                        ) : (
                                            <button
                                                onClick={() => startEdit(u)}
                                                style={s.editBtn}
                                                disabled={isMe}
                                                title={isMe ? 'Нельзя изменить свою роль' : ''}
                                            >
                                                Изменить роль
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: '#f1f5f9', fontFamily: 'system-ui, -apple-system, sans-serif' },
    forbidden: { maxWidth: '600px', margin: '80px auto', textAlign: 'center', color: '#dc2626', fontSize: '16px', fontWeight: '600' },
    header: { backgroundColor: '#1a2332', padding: '0 32px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
    headerLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
    logo: { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700', fontSize: '13px', padding: '4px 8px', borderRadius: '4px', letterSpacing: '0.05em' },
    headerTitle: { color: '#cbd5e1', fontSize: '14px', fontWeight: '500' },
    headerRight: { display: 'flex', alignItems: 'center', gap: '8px' },
    navBtn: { color: '#94a3b8', fontSize: '13px', textDecoration: 'none', padding: '6px 12px', borderRadius: '4px', fontWeight: '500' },
    navBtnActive: { color: '#e2e8f0', fontSize: '13px', textDecoration: 'none', padding: '6px 12px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.08)', fontWeight: '600' },
    logoutBtn: { color: '#94a3b8', fontSize: '13px', background: 'none', border: '1px solid #334155', padding: '5px 12px', borderRadius: '4px', cursor: 'pointer', marginLeft: '4px' },
    main: { maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' },
    errorBanner: { padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: '#dc2626', fontSize: '14px', marginBottom: '20px' },
    successBanner: { padding: '12px 16px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '6px', color: '#16a34a', fontSize: '14px', marginBottom: '20px' },
    toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' },
    toolbarLeft: {},
    pageTitle: { margin: 0, fontSize: '22px', fontWeight: '700', color: '#1a2332', display: 'flex', alignItems: 'center', gap: '10px' },
    count: { fontSize: '14px', fontWeight: '600', backgroundColor: '#e2e8f0', color: '#475569', padding: '2px 10px', borderRadius: '12px' },
    toolbarRight: { display: 'flex', gap: '8px', alignItems: 'center' },
    searchInput: { padding: '7px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', color: '#374151', outline: 'none', width: '260px' },
    table: { backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    tableHead: { display: 'flex', alignItems: 'center', padding: '10px 20px', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' },
    col: { display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: '13px', fontWeight: '600', color: '#64748b' },
    row: { display: 'flex', alignItems: 'center', padding: '12px 20px', borderBottom: '1px solid #f1f5f9' },
    badge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' },
    loginText: { fontWeight: '600', color: '#1a2332', fontSize: '14px' },
    meBadge: { fontSize: '11px', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: '4px', padding: '1px 6px', fontWeight: '600' },
    roleSelect: { padding: '5px 8px', border: '1px solid #93c5fd', borderRadius: '6px', fontSize: '13px', color: '#374151', outline: 'none', backgroundColor: '#fff', cursor: 'pointer' },
    editBtn: { fontSize: '12px', color: '#2563eb', background: 'none', border: '1px solid #bfdbfe', borderRadius: '4px', padding: '4px 10px', cursor: 'pointer', fontWeight: '500', opacity: 1 },
    saveBtn: { fontSize: '12px', color: '#fff', background: '#2563eb', border: 'none', borderRadius: '4px', padding: '5px 12px', cursor: 'pointer', fontWeight: '600' },
    cancelBtn: { fontSize: '12px', color: '#374151', background: '#fff', border: '1px solid #d1d5db', borderRadius: '4px', padding: '5px 10px', cursor: 'pointer' },
    empty: { padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' },
};

export default AdminPanel;