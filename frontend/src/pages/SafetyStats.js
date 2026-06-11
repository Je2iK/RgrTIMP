import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import Spinner from '../Spinner';

const SEV_LABELS = { critical: 'Критический', high: 'Высокий', medium: 'Средний', low: 'Низкий' };
const SEV_COLORS = { critical: '#dc2626', high: '#ea580c', medium: '#d97706', low: '#16a34a' };

const SafetyStats = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({});

    useEffect(() => {
        api.get('/api/incidents')
            .then(res => {
                const data = res.data;
                const loc = {}, type = {}, sev = {};
                let casualties = 0;
                data.forEach(i => {
                    loc[i.location] = (loc[i.location] || 0) + 1;
                    type[i.type] = (type[i.type] || 0) + 1;
                    sev[i.severity] = (sev[i.severity] || 0) + 1;
                    casualties += (i.injured || 0) + (i.dead || 0);
                });
                setStats({
                    total: data.length,
                    casualties,
                    topLocations: Object.entries(loc).sort(([,a],[,b]) => b - a).slice(0, 5),
                    topTypes: Object.entries(type).sort(([,a],[,b]) => b - a),
                    sevDist: sev,
                });
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <Spinner />;

    const maxLoc = stats.topLocations?.[0]?.[1] || 1;

    return (
        <div style={s.page}>
            <header style={s.header}>
                <h1 style={s.headerTitle}>Статистика безопасности</h1>
                <button onClick={() => navigate(-1)} style={s.btnGray}>Назад</button>
            </header>

            <div style={s.metrics}>
                {[['Всего инцидентов', stats.total || 0], ['Пострадавших', stats.casualties || 0], ['Проблемных районов', stats.topLocations?.length || 0]].map(([label, val]) => (
                    <div key={label} style={s.metric}>
                        <div style={s.metricVal}>{val}</div>
                        <div style={s.metricLabel}>{label}</div>
                    </div>
                ))}
            </div>

            <div style={s.grid}>
                <div style={s.section}>
                    <div style={s.sectionTitle}>Опасные районы</div>
                    {stats.topLocations?.length ? stats.topLocations.map(([loc, cnt]) => (
                        <div key={loc} style={s.locRow}>
                            <div style={s.locName}>{loc}</div>
                            <div style={s.locBar}>
                                <div style={{...s.locBarFill, width: `${(cnt/maxLoc)*100}%`}} />
                            </div>
                            <div style={s.locCnt}>{cnt}</div>
                        </div>
                    )) : <div style={s.empty}>Нет данных</div>}
                </div>

                <div style={s.section}>
                    <div style={s.sectionTitle}>Типы инцидентов</div>
                    {stats.topTypes?.length ? stats.topTypes.map(([type, cnt]) => (
                        <div key={type} style={s.typeRow}>
                            <span style={s.typeLabel}>{type}</span>
                            <span style={s.typeCnt}>{cnt}</span>
                        </div>
                    )) : <div style={s.empty}>Нет данных</div>}
                </div>

                <div style={s.section}>
                    <div style={s.sectionTitle}>По уровню критичности</div>
                    {['critical','high','medium','low'].map(k => (
                        <div key={k} style={s.sevRow}>
                            <span style={{...s.sevDot, backgroundColor: SEV_COLORS[k]}} />
                            <span style={s.sevLabel}>{SEV_LABELS[k]}</span>
                            <span style={s.sevCnt}>{stats.sevDist?.[k] || 0}</span>
                        </div>
                    ))}
                </div>

                <div style={s.section}>
                    <div style={s.sectionTitle}>Рекомендации</div>
                    {[
                        'Незамедлительно регистрируйте все инциденты в системе',
                        'Указывайте точные адреса для анализа опасных зон',
                        'Корректно задавайте уровень критичности инцидента',
                        'Обновляйте статус инцидента по мере его разрешения',
                        'Указывайте источник информации для верификации данных',
                    ].map((tip, i) => (
                        <div key={i} style={s.tip}>
                            <span style={s.tipNum}>{i + 1}</span>
                            <span style={s.tipText}>{tip}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: '#f1f5f9', padding: '32px 24px', fontFamily: 'system-ui, sans-serif' },
    header: { maxWidth: '1100px', margin: '0 auto 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    headerTitle: { margin: 0, fontSize: '22px', fontWeight: '700', color: '#1a2332' },
    btnGray: { padding: '8px 18px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
    metrics: { maxWidth: '1100px', margin: '0 auto 24px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' },
    metric: { backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '24px', textAlign: 'center' },
    metricVal: { fontSize: '36px', fontWeight: '700', color: '#2563eb', marginBottom: '6px' },
    metricLabel: { fontSize: '13px', color: '#64748b', fontWeight: '500' },
    grid: { maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' },
    section: { backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px 24px' },
    sectionTitle: { fontSize: '13px', fontWeight: '700', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' },
    locRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' },
    locName: { fontSize: '13px', color: '#1a2332', minWidth: '0', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    locBar: { width: '80px', height: '6px', backgroundColor: '#f1f5f9', borderRadius: '3px', overflow: 'hidden', flexShrink: 0 },
    locBarFill: { height: '100%', backgroundColor: '#2563eb', borderRadius: '3px' },
    locCnt: { fontSize: '13px', fontWeight: '600', color: '#64748b', minWidth: '20px', textAlign: 'right' },
    typeRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f8fafc' },
    typeLabel: { fontSize: '14px', color: '#374151' },
    typeCnt: { fontSize: '13px', fontWeight: '600', color: '#2563eb', backgroundColor: '#eff6ff', padding: '2px 10px', borderRadius: '12px' },
    sevRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid #f8fafc' },
    sevDot: { width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 },
    sevLabel: { flex: 1, fontSize: '14px', color: '#374151' },
    sevCnt: { fontSize: '14px', fontWeight: '700', color: '#1a2332' },
    tip: { display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'flex-start' },
    tipNum: { minWidth: '20px', height: '20px', backgroundColor: '#eff6ff', color: '#2563eb', borderRadius: '50%', fontSize: '11px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' },
    tipText: { fontSize: '13px', color: '#475569', lineHeight: '1.5' },
    empty: { fontSize: '13px', color: '#94a3b8', textAlign: 'center', padding: '20px 0' },
};

export default SafetyStats;
