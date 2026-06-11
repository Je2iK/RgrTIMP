import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../api';
import Spinner from '../Spinner';

const Edit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const permissions = useSelector(state => state.auth.permissions);
    const [form, setForm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get(`/api/incidents/${id}`)
            .then(res => {
                const d = res.data;
                setForm({ ...d, datetime: d.datetime ? new Date(d.datetime).toISOString().slice(0, 16) : '', injured: d.injured ?? '', dead: d.dead ?? '', source: d.source || '', placeType: d.placeType || 'Улица/Общественное место' });
            })
            .catch(() => setError('Не удалось загрузить инцидент'))
            .finally(() => setLoading(false));
    }, [id]);

    if (!permissions?.edit) return <div style={s.page}><div style={s.card}><p style={{color:'#dc2626'}}>Недостаточно прав для редактирования.</p><button onClick={() => navigate(-1)} style={s.btnGray}>Назад</button></div></div>;
    if (loading) return <Spinner />;
    if (error) return <div style={s.page}><div style={s.card}><p style={{color:'#dc2626'}}>{error}</p><button onClick={() => navigate(-1)} style={s.btnGray}>Назад</button></div></div>;

    const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = e => {
        e.preventDefault();
        setSaving(true);
        const d = form.datetime ? new Date(form.datetime) : null;
        const payload = { ...form, datetime: d && !isNaN(d.getTime()) ? d.toISOString() : null, injured: form.injured !== '' ? parseInt(form.injured, 10) : null, dead: form.dead !== '' ? parseInt(form.dead, 10) : null, source: form.source || null };
        api.put(`/api/incidents/${id}`, payload)
            .then(() => navigate(`/detail/${id}`))
            .catch(() => { setError('Ошибка при сохранении'); setSaving(false); });
    };

    return (
        <div style={s.page}>
            <div style={s.card}>
                <div style={s.cardHeader}>
                    <h2 style={s.cardTitle}>Редактирование инцидента</h2>
                    <button onClick={() => navigate(-1)} style={s.btnGray}>Отмена</button>
                </div>
                <form onSubmit={handleSubmit} style={s.form}>
                    {[
                        { name: 'type', label: 'Тип инцидента', type: 'text', required: true },
                        { name: 'location', label: 'Место происшествия', type: 'text', required: true },
                        { name: 'datetime', label: 'Дата и время', type: 'datetime-local' },
                        { name: 'injured', label: 'Пострадавших (чел.)', type: 'number' },
                        { name: 'dead', label: 'Погибших (чел.)', type: 'number' },
                        { name: 'source', label: 'Источник информации', type: 'text' },
                    ].map(f => (
                        <div key={f.name} style={s.field}>
                            <label style={s.label}>{f.label}</label>
                            <input name={f.name} type={f.type} value={form[f.name]} onChange={handleChange} required={f.required} min={f.type === 'number' ? 0 : undefined} max={f.type === 'number' ? 100000 : undefined} style={s.input} />
                        </div>
                    ))}
                    <div style={s.field}>
                        <label style={s.label}>Описание</label>
                        <textarea name="description" value={form.description} onChange={handleChange} rows={4} style={s.textarea} required />
                    </div>
                    <div style={s.row2}>
                        <div style={s.field}>
                            <label style={s.label}>Тип места</label>
                            <select name="placeType" value={form.placeType} onChange={handleChange} style={s.select}>
                                {['Улица/Общественное место','Магазин/ТЦ','Транспорт','Парк/Сквер','Учреждение (школа, офис)','Жилое помещение','Прочее'].map(v => <option key={v} value={v}>{v}</option>)}
                            </select>
                        </div>
                        <div style={s.field}>
                            <label style={s.label}>Статус</label>
                            <select name="status" value={form.status} onChange={handleChange} style={s.select}>
                                {['Новый','Открыт','В обработке','Закрыт'].map(v => <option key={v} value={v}>{v}</option>)}
                            </select>
                        </div>
                        <div style={s.field}>
                            <label style={s.label}>Критичность</label>
                            <select name="severity" value={form.severity} onChange={handleChange} style={s.select}>
                                <option value="low">Низкий</option>
                                <option value="medium">Средний</option>
                                <option value="high">Высокий</option>
                                <option value="critical">Критический</option>
                            </select>
                        </div>
                    </div>
                    {error && <div style={s.error}>{error}</div>}
                    <div style={s.actions}>
                        <button type="submit" disabled={saving} style={s.btnBlue}>{saving ? 'Сохранение...' : 'Сохранить'}</button>
                        <button type="button" onClick={() => navigate(-1)} style={s.btnGray}>Отмена</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const s = {
    page: { minHeight: '100vh', backgroundColor: '#f1f5f9', padding: '32px 24px', fontFamily: 'system-ui, sans-serif' },
    card: { maxWidth: '720px', margin: '0 auto', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', overflow: 'hidden' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 28px', borderBottom: '1px solid #e2e8f0' },
    cardTitle: { margin: 0, fontSize: '18px', fontWeight: '700', color: '#1a2332' },
    form: { padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '16px' },
    field: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
    label: { fontSize: '13px', fontWeight: '600', color: '#374151' },
    input: { padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', color: '#1a2332', outline: 'none' },
    textarea: { padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', color: '#1a2332', outline: 'none', resize: 'vertical' },
    select: { padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', color: '#1a2332', outline: 'none', backgroundColor: '#fff' },
    row2: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
    error: { padding: '10px 14px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: '#dc2626', fontSize: '14px' },
    actions: { display: 'flex', gap: '10px', marginTop: '8px' },
    btnBlue: { padding: '10px 24px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
    btnGray: { padding: '10px 20px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
};

export default Edit;
