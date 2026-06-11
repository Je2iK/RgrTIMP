import React from 'react';

const Spinner = () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '20px auto' }}>
        <img
            src="/logo192.png"
            alt="loading"
            style={{ width: 60, height: 60, animation: 'spin 1s linear infinite', display: 'block' }}
            onError={(e) => {
                // Фолбек на случай, если картинка не найдена в папке public
                e.target.style.display = 'none';
            }}
        />
        <p style={{ marginTop: '10px', color: '#007bff', fontWeight: 'bold' }}>Синхронизация данных...</p>
    </div>
);

export default Spinner;
