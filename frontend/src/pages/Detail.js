import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../api';
import Spinner from '../Spinner';

const SEV = { critical: { label: 'Критический', bg: '#fef2f2', color: '#dc2626', border: '#fecaca' }, high: { label: 'Высокий', bg: '#fff7ed', color: '#ea580c', border: '#fed7aa' }, medium: { label: 'Средний', bg: '#fffbeb', color: '#d97706', border: '#fde68a' }, low: { label: 'Низкий', bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' } };
const ACTION_LABELS = { INCIDENT_CREATE: 'Создание', INCIDENT_UPDATE: 'Изменение', INCIDENT_DELETE: 'Удаление' };

const Detail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const permissions = useSelector(state => state.auth.permissions);
    const [item, setItem] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([
            api.get(`/api/incidents/${id}`),
            api.get(`/api/incidents/${id}/history`)
        ])
            .then(([incRes, histRes]) => { setItem(incRes.data); setHistory(histRes.data); })
            .catch(err => setError(err.response?.status === 404 ? 'Запись не найдена' : 'Ошибка сервера'))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <Spinner />;
    if (error) return <div style={s.page}><div style={s.card}><p style={{color:'#dc2626'}}>{error}</p><button onClick={() => navigate(-1)} style={s.btnGray}>Назад</button></div></div>;

    const sev = SEV[item.severity] || SEV.low;
    const rows = [
        ['Тип инцидента', item.type],
        ['Место происшествия', item.location],
        ['Тип места', item.placeType || '—'],
        ['Описание', item.description],
        ['Дата и время', item.datetime ? new Date(item.datetime).toLocaleString('ru-RU') : '—'],
        ['Пострадавших', item.injured ?? '—'],
        ['Погибших', item.dead ?? '—'],
        ['Источник', item.source || '—'],
    ];

    return (
        <div style={s.page}>
            <div style={s.card}>
                <div style={s.cardHeader}>
                    <div>
                        <div style={s.cardTitle}>{item.type}</div>
                        <div style={s.badges}>
                            <span style={{...s.badge, background: sev.bg, color: sev.color, border: `1px solid ${sev.border}`}}>{sev.label}</span>
                            <span style={s.statusBadge}>{item.status}</span>
                        </div>
                    </div>
                    <div style={s.btnGroup}>
                        {permissions?.edit && <button onClick={() => navigate(`/edit/${id}`)} style={s.btnBlue}>Редактировать</button>}
                        <button onClick={() => navigate(-1)} style={s.btnGray}>Назад</button>
                    </div>
                </div>
                <div style={s.table}>
                    {rows.map(([label, value]) => (
                        <div key={label} style={s.row}>
                            <span style={s.label}>{label}</span>
                            <span style={s.value}>{value}</span>
                        </div>
                    ))}
                </div>

                {history.length > 0 && (
                    <div style={s.historySection}>
                        <div style={s.historyTitle}>История изменений</div>
                        {history.map(log => (
                            <div key={log.id} style={s.historyRow}>
                                <span style={s.historyAction}>{ACTION_LABELS[log.action] || log.action}</span>
                                <span style={s.historyUser}>{log.userLogin || '—'}</span>
                                <span style={s.historyDate}>{new Date(log.createdAt).toLocaleString('ru-RU')}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: '#f1f5f9', padding: '32px 24px', fontFamily: 'system-ui, sans-serif' },
    card: { maxWidth: '720px', margin: '0 auto', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '24px 28px', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '12px' },
    cardTitle: { fontSize: '20px', fontWeight: '700', color: '#1a2332', marginBottom: '8px' },
    badges: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
    badge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },
    statusBadge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', backgroundColor: '#f1f5f9', color: '#475569' },
    btnGroup: { display: 'flex', gap: '8px' },
    btnBlue: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
    btnGray: { padding: '8px 16px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' },
    table: {},
    row: { display: 'flex', padding: '14px 28px', borderBottom: '1px solid #f1f5f9' },
    label: { minWidth: '180px', fontSize: '13px', fontWeight: '600', color: '#64748b' },
    value: { fontSize: '14px', color: '#1a2332', wordBreak: 'break-word' },
    historySection: { padding: '20px 28px', borderTop: '1px solid #e2e8f0' },
    historyTitle: { fontSize: '13px', fontWeight: '700', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' },
    historyRow: { display: 'flex', gap: '16px', padding: '8px 0', borderBottom: '1px solid #f8fafc', alignItems: 'center' },
    historyAction: { fontSize: '13px', fontWeight: '600', color: '#2563eb', minWidth: '100px' },
    historyUser: { fontSize: '13px', color: '#374151', flex: 1 },
    historyDate: { fontSize: '12px', color: '#94a3b8' },
};

export default Detail;
