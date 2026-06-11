import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../api';
import Spinner from '../Spinner';

const ACTION_LABELS = {
    LOGIN: 'Вход в систему',
    LOGIN_FAIL: 'Неудачная попытка входа',
    LOGOUT: 'Выход из системы',
    REGISTER: 'Регистрация пользователя',
    INCIDENT_CREATE: 'Создание инцидента',
    INCIDENT_UPDATE: 'Изменение инцидента',
    INCIDENT_DELETE: 'Удаление инцидента',
};

const ACTION_COLORS = {
    LOGIN: { bg: '#f0fdf4', color: '#16a34a' },
    LOGIN_FAIL: { bg: '#fef2f2', color: '#dc2626' },
    LOGOUT: { bg: '#f8fafc', color: '#64748b' },
    REGISTER: { bg: '#eff6ff', color: '#2563eb' },
    INCIDENT_CREATE: { bg: '#eff6ff', color: '#2563eb' },
    INCIDENT_UPDATE: { bg: '#fffbeb', color: '#d97706' },
    INCIDENT_DELETE: { bg: '#fef2f2', color: '#dc2626' },
};

const AuditLog = () => {
    const navigate = useNavigate();
    const role = useSelector(state => state.auth.role);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (role !== 'admin') return;
        api.get('/api/audit-logs')
            .then(res => setLogs(res.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [role]);

    if (role !== 'admin') return (
        <div style={s.page}><div style={s.card}><p style={{color:'#dc2626'}}>Доступ только для администратора.</p><button onClick={() => navigate('/')} style={s.btnGray}>На главную</button></div></div>
    );

    if (loading) return <Spinner />;

    return (
        <div style={s.page}>
            <div style={s.header}>
                <h1 style={s.title}>Журнал аудита</h1>
                <button onClick={() => navigate('/')} style={s.btnGray}>На главную</button>
            </div>

            <div style={s.table}>
                <div style={s.thead}>
                    <div style={{...s.cell, flex: '0 0 150px'}}>Время</div>
                    <div style={{...s.cell, flex: '0 0 120px'}}>Пользователь</div>
                    <div style={{...s.cell, flex: '1'}}>Действие</div>
                    <div style={{...s.cell, flex: '1'}}>Объект</div>
                    <div style={{...s.cell, flex: '0 0 130px'}}>IP-адрес</div>
                </div>
                {logs.length === 0 && <div style={s.empty}>Записей нет</div>}
                {logs.map(log => {
                    const ac = ACTION_COLORS[log.action] || { bg: '#f8fafc', color: '#64748b' };
                    return (
                        <div key={log.id} style={s.row}>
                            <div style={{...s.cell, flex: '0 0 150px', color: '#64748b', fontSize: '12px'}}>
                                {new Date(log.createdAt).toLocaleString('ru-RU')}
                            </div>
                            <div style={{...s.cell, flex: '0 0 120px', fontWeight: '600', color: '#1a2332', fontSize: '13px'}}>
                                {log.userLogin || '—'}
                            </div>
                            <div style={{...s.cell, flex: '1'}}>
                                <span style={{...s.badge, background: ac.bg, color: ac.color}}>
                                    {ACTION_LABELS[log.action] || log.action}
                                </span>
                            </div>
                            <div style={{...s.cell, flex: '1', color: '#64748b', fontSize: '12px', fontFamily: 'monospace'}}>
                                {log.targetId ? `${log.target}:${log.targetId.slice(0, 12)}…` : '—'}
                            </div>
                            <div style={{...s.cell, flex: '0 0 130px', color: '#94a3b8', fontSize: '12px', fontFamily: 'monospace'}}>
                                {log.ip || '—'}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: '#f1f5f9', padding: '32px 24px', fontFamily: 'system-ui, sans-serif' },
    header: { maxWidth: '1200px', margin: '0 auto 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    title: { margin: 0, fontSize: '22px', fontWeight: '700', color: '#1a2332' },
    btnGray: { padding: '8px 18px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
    table: { maxWidth: '1200px', margin: '0 auto', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    thead: { display: 'flex', padding: '10px 20px', backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' },
    cell: { padding: '0 8px', fontSize: '12px', fontWeight: '600', color: '#64748b', display: 'flex', alignItems: 'center' },
    row: { display: 'flex', padding: '10px 20px', borderBottom: '1px solid #f1f5f9' },
    badge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' },
    empty: { padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' },
};

export default AuditLog;
