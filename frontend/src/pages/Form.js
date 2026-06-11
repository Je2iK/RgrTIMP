import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addIncident } from '../store/incidentSlice';

const Form = () => {
    const permissions = useSelector(state => state.auth.permissions);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [form, setForm] = useState({ type: '', description: '', location: '', placeType: 'Улица/Общественное место', status: 'Новый', severity: 'low', datetime: '', injured: '', dead: '', source: '' });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');

    if (!permissions?.create) return (
        <div style={s.page}><div style={s.card}><p style={{color:'#dc2626',fontWeight:'600'}}>Недостаточно прав для создания инцидентов.</p><button onClick={() => navigate('/')} style={s.btnGray}>На главную</button></div></div>
    );

    const validate = () => {
        const e = {};
        if (!form.type.trim()) e.type = 'Обязательное поле';
        if (!form.description.trim()) e.description = 'Обязательное поле';
        if (!form.location.trim()) e.location = 'Обязательное поле';
        if (form.injured !== '' && (isNaN(form.injured) || +form.injured < 0 || +form.injured > 100000)) e.injured = 'Число от 0 до 100 000';
        if (form.dead !== '' && (isNaN(form.dead) || +form.dead < 0 || +form.dead > 100000)) e.dead = 'Число от 0 до 100 000';
        if (form.datetime) {
            const d = new Date(form.datetime);
            if (isNaN(d.getTime()) || d.getFullYear() > 2100 || d.getFullYear() < 1900) e.datetime = 'Введите корректную дату';
        }
        return e;
    };

    const handleChange = e => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleSubmit = e => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }
        const d = form.datetime ? new Date(form.datetime) : null;
        const payload = { ...form, datetime: d && !isNaN(d.getTime()) ? d.toISOString() : null, injured: form.injured !== '' ? parseInt(form.injured, 10) : null, dead: form.dead !== '' ? parseInt(form.dead, 10) : null, source: form.source || null };
        api.post('/api/incidents', payload)
            .then(res => { dispatch(addIncident(res.data)); navigate('/'); })
            .catch(() => setServerError('Ошибка сервера. Не удалось сохранить запись.'));
    };

    const field = (name, label, type = 'text', required = false) => (
        <div style={s.field}>
            <label style={s.label}>{label}{required && <span style={{color:'#dc2626'}}> *</span>}</label>
            <input name={name} type={type} value={form[name]} onChange={handleChange}
                style={{...s.input, ...(errors[name] ? {border:'1px solid #dc2626'} : {})}}
                min={type === 'number' ? 0 : undefined}
                max={type === 'number' ? 100000 : undefined}
            />
            {errors[name] && <span style={s.fieldError}>{errors[name]}</span>}
        </div>
    );

    return (
        <div style={s.page}>
            <div style={s.card}>
                <div style={s.cardHeader}>
                    <h2 style={s.cardTitle}>Регистрация инцидента</h2>
                    <button onClick={() => navigate('/')} style={s.btnGray}>Отмена</button>
                </div>
                <form onSubmit={handleSubmit} style={s.form}>
                    {field('type', 'Тип инцидента', 'text', true)}
                    <div style={s.field}>
                        <label style={s.label}>Описание <span style={{color:'#dc2626'}}>*</span></label>
                        <textarea name="description" value={form.description} onChange={handleChange} rows={4} style={{...s.textarea, ...(errors.description ? {border:'1px solid #dc2626'} : {})}} />
                        {errors.description && <span style={s.fieldError}>{errors.description}</span>}
                    </div>
                    {field('location', 'Место происшествия', 'text', true)}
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
                    {field('datetime', 'Дата и время', 'datetime-local')}
                    <div style={s.row2}>
                        {field('injured', 'Пострадавших (чел.)', 'number')}
                        {field('dead', 'Погибших (чел.)', 'number')}
                    </div>
                    {field('source', 'Источник информации')}
                    {serverError && <div style={s.error}>{serverError}</div>}
                    <div style={s.actions}>
                        <button type="submit" style={s.btnBlue}>Сохранить</button>
                        <button type="button" onClick={() => navigate('/')} style={s.btnGray}>Отмена</button>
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
    fieldError: { fontSize: '12px', color: '#dc2626' },
    error: { padding: '10px 14px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', color: '#dc2626', fontSize: '14px' },
    actions: { display: 'flex', gap: '10px', marginTop: '8px' },
    btnBlue: { padding: '10px 24px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' },
    btnGray: { padding: '10px 20px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
};

export default Form;
