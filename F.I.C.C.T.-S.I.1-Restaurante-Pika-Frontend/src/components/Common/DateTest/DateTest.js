import React from 'react';
import { formatDateBolivia, getCurrentDateTimeBolivia, formatDateOnlyBolivia, formatTimeOnlyBolivia } from '../../../utils/dateUtils';
import { TIMEZONE_CONFIG } from '../../../utils/constants';

export function DateTest() {
    // Fecha de ejemplo (UTC)
    const testDateUTC = '2024-09-21T21:47:42Z'; // 21:47:42 UTC
    const currentDate = new Date().toISOString();

    return (
        <div style={{
            padding: '20px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            margin: '20px',
            fontFamily: 'monospace'
        }}>
            <h3 style={{ color: '#333', marginBottom: '20px' }}>
                🕐 Prueba de Zona Horaria - {TIMEZONE_CONFIG.country}
            </h3>

            <div style={{ display: 'grid', gap: '15px' }}>
                <div style={{ background: '#fff', padding: '15px', borderRadius: '5px' }}>
                    <strong>📍 Configuración:</strong>
                    <br />
                    <span style={{ color: '#666' }}>
                        Zona Horaria: {TIMEZONE_CONFIG.timezone}<br />
                        Locale: {TIMEZONE_CONFIG.locale}
                    </span>
                </div>

                <div style={{ background: '#fff', padding: '15px', borderRadius: '5px' }}>
                    <strong>🌍 Fecha UTC de prueba:</strong>
                    <br />
                    <span style={{ color: '#e74c3c' }}>{testDateUTC}</span>
                    <br />
                    <span style={{ color: '#666', fontSize: '14px' }}>
                        (Esto debería ser 17:47:42 en Bolivia - UTC-4)
                    </span>
                </div>

                <div style={{ background: '#fff', padding: '15px', borderRadius: '5px' }}>
                    <strong>🇧🇴 Fecha formateada para Bolivia:</strong>
                    <br />
                    <span style={{ color: '#27ae60', fontSize: '18px', fontWeight: 'bold' }}>
                        {formatDateBolivia(testDateUTC)}
                    </span>
                </div>

                <div style={{ background: '#fff', padding: '15px', borderRadius: '5px' }}>
                    <strong>⏰ Hora actual en Bolivia:</strong>
                    <br />
                    <span style={{ color: '#3498db', fontSize: '16px' }}>
                        {getCurrentDateTimeBolivia()}
                    </span>
                </div>

                <div style={{ background: '#fff', padding: '15px', borderRadius: '5px' }}>
                    <strong>📅 Solo fecha (Bolivia):</strong>
                    <br />
                    <span style={{ color: '#9b59b6' }}>
                        {formatDateOnlyBolivia(testDateUTC)}
                    </span>
                </div>

                <div style={{ background: '#fff', padding: '15px', borderRadius: '5px' }}>
                    <strong>🕒 Solo hora (Bolivia):</strong>
                    <br />
                    <span style={{ color: '#f39c12' }}>
                        {formatTimeOnlyBolivia(testDateUTC)}
                    </span>
                </div>

                <div style={{ background: '#fff', padding: '15px', borderRadius: '5px' }}>
                    <strong>🔄 Comparación con hora actual:</strong>
                    <br />
                    <span style={{ color: '#666' }}>
                        UTC actual: {currentDate}<br />
                        Bolivia actual: {getCurrentDateTimeBolivia()}
                    </span>
                </div>

                <div style={{ background: '#e8f5e8', padding: '15px', borderRadius: '5px', border: '1px solid #27ae60' }}>
                    <strong>✅ Verificación:</strong>
                    <br />
                    <span style={{ color: '#27ae60' }}>
                        Si ves 17:47:42 en lugar de 21:47:42, ¡la corrección funciona! 🎉
                    </span>
                </div>
            </div>
        </div>
    );
}