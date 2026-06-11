import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useSelector, useDispatch } from 'react-redux';
import { setIncidents, removeIncident } from '../store/incidentSlice';
import { logout } from '../store/authSlice';
import Spinner from '../Spinner';

const SEVERITY_LABELS = { critical: 'Критический', high: 'Высокий', medium: 'Средний', low: 'Низкий' };
const SEVERITY_COLORS = {
    critical: { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' },
    high:     { bg: '#fff7ed', color: '#ea580c', border: '#fed7aa' },
    medium:   { bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
    low:      { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
};
const STATUS_COLORS = {
    'Закрыт':      { bg: '#f1f5f9', color: '#475569' },
    'В обработке': { bg: '#eff6ff', color: '#2563eb' },
    'Новый':       { bg: '#ecfdf5', color: '#16a34a' },
    'Открыт':      { bg: '#ecfdf5', color: '#16a34a' },
};

const Home = () => {
    const dispatch = useDispatch();
    const allIncidents = useSelector(state => state.incidents.list);
    const { user, permissions, role } = useSelector(state => state.auth);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [visiblePage, setVisiblePage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const itemsPerPage = 10;
    const observer = useRef();
    const [sortBy, setSortBy] = useState('date-desc');
    const [filterSeverity, setFilterSeverity] = useState('all');
    const [filterPlaceType, setFilterPlaceType] = useState('all');
    const [search, setSearch] = useState('');
    const [confirmId, setConfirmId] = useState(null);

    useEffect(() => {
        setLoading(true);
        api.get('/api/incidents')
            .then(res => { dispatch(setIncidents(res.data)); setError(''); })
            .catch(err => {
                if (err.response?.status === 401) setError('Сессия истекла или вы не авторизованы.');
                else setError('Сервер недоступен. Не удалось загрузить данные.');
            })
            .finally(() => setLoading(false));
    }, [dispatch]);

    const sortedIncidents = [...allIncidents]
        .filter(i => {
            const sevOk = filterSeverity === 'all' || i.severity === filterSeverity;
            const placeOk = filterPlaceType === 'all' || i.placeType === filterPlaceType;
            const q = search.toLowerCase();
            const searchOk = !q || i.type.toLowerCase().includes(q) || i.location.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
            return sevOk && placeOk && searchOk;
        })
        .sort((a, b) => {
            if (sortBy === 'date-asc') return new Date(a.datetime || 0) - new Date(b.datetime || 0);
            if (sortBy === 'severity') {
                const o = { critical: 3, high: 2, medium: 1, low: 0 };
                return (o[b.severity] || 0) - (o[a.severity] || 0);
            }
            return new Date(b.datetime || 0) - new Date(a.datetime || 0);
        });

    const visibleIncidents = sortedIncidents.slice(0, visiblePage * itemsPerPage);

    const lastElementRef = useCallback(node => {
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore && !loadingMore) setVisiblePage(p => p + 1);
        }, { threshold: 0.5 });
        if (node) observer.current.observe(node);
    }, [hasMore, loadingMore]);

    useEffect(() => {
        if (visiblePage > 1) {
            setLoadingMore(true);
            const t = setTimeout(() => {
                setLoadingMore(false);
                if (visiblePage * itemsPerPage >= sortedIncidents.length) setHasMore(false);
            }, 300);
            return () => clearTimeout(t);
        }
    }, [visiblePage, sortedIncidents.length]);

    const handleLogout = () => {
        api.post('/api/logout', {}).finally(() => dispatch(logout()));
    };

    const deleteItem = id => {
        api.delete(`/api/incidents/${id}`)
            .then(() => { dispatch(removeIncident(id)); setConfirmId(null); })
            .catch(err => setError(err.response?.status === 403 ? 'Недостаточно прав для удаления.' : 'Ошибка при удалении записи.'));
    };

    return (
        <div style={s.page}>
            <header style={s.header}>
                <div style={s.headerLeft}>
                    <span style={s.logo}>СМБ</span>
                    <span style={s.headerTitle}>Система мониторинга безопасности</span>
                </div>
                <div style={s.headerRight}>
                    <Link to="/safety-stats" style={s.navBtn}>Статистика</Link>
                    {role === 'admin' && <Link to="/users" style={s.navBtn}>Пользователи</Link>}
                    {role === 'admin' && <Link to="/audit-logs" style={s.navBtn}>Журнал аудита</Link>}
                    <Link to="/profile" style={s.navBtnActive}>{user?.login}</Link>
                    <button onClick={handleLogout} style={s.logoutBtn}>Выйти</button>
                </div>
            </header>

            <main style={s.main}>
                {error && <div style={s.errorBanner}>{error}</div>}

                <div style={s.toolbar}>
                    <div style={s.toolbarLeft}>
                        <h1 style={s.pageTitle}>Инциденты <span style={s.count}>{sortedIncidents.length}</span></h1>
                    </div>
                    <div style={s.toolbarRight}>
                        <input
                            type="text"
                            placeholder="Поиск по типу, месту, описанию..."
                            value={search}
                            onChange={e => { setSearch(e.target.value); setVisiblePage(1); setHasMore(true); }}
                            style={s.searchInput}
                        />
                        <select value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)} style={s.select}>
                            <option value="all">Все уровни</option>
                            <option value="critical">Критический</option>
                            <option value="high">Высокий</option>
                            <option value="medium">Средний</option>
                            <option value="low">Низкий</option>
                        </select>
                        <select value={filterPlaceType} onChange={e => setFilterPlaceType(e.target.value)} style={s.select}>
                            <option value="all">Все места</option>
                            <option value="Улица/Общественное место">Улица</option>
                            <option value="Магазин/ТЦ">Магазин/ТЦ</option>
                            <option value="Транспорт">Транспорт</option>
                            <option value="Парк/Сквер">Парк/Сквер</option>
                            <option value="Учреждение">Учреждение</option>
                            <option value="Жилое помещение">Жилое помещение</option>
                            <option value="Прочее">Прочее</option>
                        </select>
                        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={s.select}>
                            <option value="date-desc">Сначала новые</option>
                            <option value="date-asc">Сначала старые</option>
                            <option value="severity">По критичности</option>
                        </select>
                        {permissions?.create && <Link to="/add" style={s.addBtn}>+ Добавить</Link>}
                    </div>
                </div>

                {loading ? <Spinner /> : (
                    <>
                        {confirmId && (
                            <div style={s.overlay}>
                                <div style={s.dialog}>
                                    <div style={s.dialogTitle}>Подтверждение удаления</div>
                                    <p style={s.dialogText}>Вы уверены, что хотите удалить этот инцидент? Действие необратимо.</p>
                                    <div style={s.dialogBtns}>
                                        <button onClick={() => deleteItem(confirmId)} style={s.btnDanger}>Удалить</button>
                                        <button onClick={() => setConfirmId(null)} style={s.btnGrayDialog}>Отмена</button>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div style={s.table}>
                            <div style={s.tableHead}>
                                <div style={{...s.col, flex: '0 0 110px'}}>Уровень</div>
                                <div style={{...s.col, flex: '1'}}>Тип / Место</div>
                                <div style={{...s.col, flex: '0 0 120px'}}>Статус</div>
                                <div style={{...s.col, flex: '0 0 110px'}}>Дата</div>
                                <div style={{...s.col, flex: '0 0 80px', textAlign: 'right'}}>Действия</div>
                            </div>
                            {visibleIncidents.length === 0 && (
                                <div style={s.empty}>Нет инцидентов по заданным фильтрам</div>
                            )}
                            {visibleIncidents.map((item, idx) => {
                                const sev = SEVERITY_COLORS[item.severity] || SEVERITY_COLORS.low;
                                const st = STATUS_COLORS[item.status] || STATUS_COLORS['Открыт'];
                                const isLast = idx === visibleIncidents.length - 1;
                                return (
                                    <div key={item.id} ref={isLast ? lastElementRef : null} style={s.row}>
                                        <div style={{...s.col, flex: '0 0 110px'}}>
                                            <span style={{...s.badge, background: sev.bg, color: sev.color, border: `1px solid ${sev.border}`}}>
                                                {SEVERITY_LABELS[item.severity] || item.severity}
                                            </span>
                                        </div>
                                        <div style={{...s.col, flex: '1', flexDirection: 'column', alignItems: 'flex-start', gap: '2px'}}>
                                            <Link to={`/detail/${item.id}`} style={s.rowLink}>{item.type}</Link>
                                            <span style={s.subText}>{item.location}</span>
                                        </div>
                                        <div style={{...s.col, flex: '0 0 120px'}}>
                                            <span style={{...s.badge, background: st.bg, color: st.color}}>{item.status}</span>
                                        </div>
                                        <div style={{...s.col, flex: '0 0 110px', color: '#64748b', fontSize: '13px'}}>
                                            {item.datetime ? new Date(item.datetime).toLocaleDateString('ru-RU') : '—'}
                                        </div>
                                        <div style={{...s.col, flex: '0 0 80px', justifyContent: 'flex-end', gap: '8px'}}>
                                            {permissions?.edit && (
                                                <Link to={`/edit/${item.id}`} style={s.actionBtn}>Изменить</Link>
                                            )}
                                            {permissions?.delete && (
                                                <button onClick={() => setConfirmId(item.id)} style={s.deleteBtn}>Удалить</button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        {loadingMore && <div style={{textAlign: 'center', padding: '20px'}}><Spinner /></div>}
                        {!hasMore && visibleIncidents.length > 0 && <div style={s.endMsg}>Все записи загружены</div>}
                    </>
                )}
            </main>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: '#f1f5f9', fontFamily: 'system-ui, -apple-system, sans-serif' },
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
    toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' },
    toolbarLeft: {},
    pageTitle: { margin: 0, fontSize: '22px', fontWeight: '700', color: '#1a2332', display: 'flex', alignItems: 'center', gap: '10px' },
    count: { fontSize: '14px', fontWeight: '600', backgroundColor: '#e2e8f0', color: '#475569', padding: '2px 10px', borderRadius: '12px' },
    toolbarRight: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' },
    select: { padding: '7px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', color: '#374151', backgroundColor: '#fff', cursor: 'pointer', outline: 'none' },
    addBtn: { padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', textDecoration: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: '600' },
    table: { backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    tableHead: { display: 'flex', alignItems: 'center', padding: '10px 20px', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' },
    col: { display: 'flex', alignItems: 'center', padding: '0 8px', fontSize: '13px', fontWeight: '600', color: '#64748b' },
    row: { display: 'flex', alignItems: 'center', padding: '12px 20px', borderBottom: '1px solid #f1f5f9', transition: 'background 0.1s' },
    badge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' },
    rowLink: { fontWeight: '600', color: '#1a2332', textDecoration: 'none', fontSize: '14px' },
    subText: { fontSize: '12px', color: '#94a3b8' },
    actionBtn: { fontSize: '12px', color: '#2563eb', textDecoration: 'none', fontWeight: '500' },
    deleteBtn: { fontSize: '12px', color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500', padding: 0 },
    empty: { padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' },
    endMsg: { textAlign: 'center', padding: '20px', color: '#94a3b8', fontSize: '13px' },
    searchInput: { padding: '7px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', color: '#374151', outline: 'none', width: '260px' },
    overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    dialog: { backgroundColor: '#fff', borderRadius: '8px', padding: '28px 32px', maxWidth: '400px', width: '90%', boxShadow: '0 8px 32px rgba(0,0,0,0.18)' },
    dialogTitle: { fontSize: '17px', fontWeight: '700', color: '#1a2332', marginBottom: '10px' },
    dialogText: { fontSize: '14px', color: '#475569', marginBottom: '24px', lineHeight: '1.5' },
    dialogBtns: { display: 'flex', gap: '10px' },
    btnDanger: { padding: '9px 20px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
    btnGrayDialog: { padding: '9px 20px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' },
};

export default Home;