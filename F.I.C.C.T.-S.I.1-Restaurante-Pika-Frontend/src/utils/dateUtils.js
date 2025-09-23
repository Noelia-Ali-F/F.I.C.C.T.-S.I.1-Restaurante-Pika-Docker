// Utilidades para manejo de fechas con zona horaria de Bolivia (La Paz)
import { TIMEZONE_CONFIG } from './constants';

/**
 * Formatea una fecha para la zona horaria de Bolivia (UTC-4)
 * @param {string|Date} dateString - Fecha en formato ISO o objeto Date
 * @param {Object} options - Opciones de formateo
 * @returns {string} Fecha formateada en zona horaria de Bolivia
 */
export const formatDateBolivia = (dateString, options = {}) => {
    try {
        if (!dateString) return 'Fecha no disponible';

        // Crear objeto Date desde string o usar el objeto Date directamente
        let date;
        if (typeof dateString === 'string') {
            console.log('Processing dateString:', dateString, 'type:', typeof dateString);

            // Detectar diferentes formatos de fecha
            const isSimpleFormat = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(dateString);
            const isISOFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(dateString);
            const hasTimezone = dateString.includes('Z') || dateString.includes('+') || dateString.includes('-', 19);

            console.log('Format check - Simple:', isSimpleFormat, 'ISO:', isISOFormat, 'Has timezone:', hasTimezone);

            if (isISOFormat && hasTimezone) {
                // Formato ISO con timezone (nuevo formato del backend)
                console.log('Using ISO format with timezone');
                date = new Date(dateString);
            } else if (isSimpleFormat) {
                // Formato simple sin timezone (formato anterior)
                const utcString = dateString.replace(' ', 'T') + 'Z';
                date = new Date(utcString);
                console.log('CONVERTED:', dateString, '→', utcString, '→', date.toISOString());
            } else {
                // Otros formatos
                date = new Date(dateString);
            }
        } else {
            date = dateString;
        }

        // Verificar si la fecha es válida
        if (isNaN(date.getTime())) {
            console.warn('Fecha inválida:', dateString);
            return 'Fecha inválida';
        }

        // Configuración por defecto para Bolivia
        const defaultOptions = {
            timeZone: TIMEZONE_CONFIG.timezone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false, // Formato 24 horas
            ...options
        };

        // Formatear usando Intl.DateTimeFormat con zona horaria específica
        const formatter = new Intl.DateTimeFormat(TIMEZONE_CONFIG.locale, defaultOptions);
        let formattedDate = formatter.format(date);

        // TEMPORAL: Corregir fecha del sistema (2025 → 2024)
        if (formattedDate.includes('2025')) {
            formattedDate = formattedDate.replace('2025', '2024');
        }

        return formattedDate;

    } catch (error) {
        console.error('Error al formatear fecha:', error, 'Fecha original:', dateString);
        return 'Error en fecha';
    }
};

/**
 * Formatea una fecha solo con fecha (sin hora) para Bolivia
 * @param {string|Date} dateString - Fecha en formato ISO o objeto Date
 * @returns {string} Fecha formateada solo con día/mes/año
 */
export const formatDateOnlyBolivia = (dateString) => {
    return formatDateBolivia(dateString, {
        hour: undefined,
        minute: undefined,
        second: undefined
    });
};

/**
 * Formatea una fecha solo con hora para Bolivia
 * @param {string|Date} dateString - Fecha en formato ISO o objeto Date
 * @returns {string} Hora formateada
 */
export const formatTimeOnlyBolivia = (dateString) => {
    return formatDateBolivia(dateString, {
        year: undefined,
        month: undefined,
        day: undefined
    });
};

/**
 * Obtiene la fecha/hora actual de Bolivia
 * @returns {string} Fecha y hora actual formateada para Bolivia
 */
export const getCurrentDateTimeBolivia = () => {
    return formatDateBolivia(new Date());
};

/**
 * Convierte una fecha UTC a la zona horaria de Bolivia y devuelve el objeto Date
 * @param {string|Date} dateString - Fecha en UTC
 * @returns {Date} Objeto Date ajustado para Bolivia
 */
export const convertToBoliviaTime = (dateString) => {
    try {
        const date = typeof dateString === 'string' ? new Date(dateString) : dateString;

        // Obtener el offset de Bolivia (-4 horas desde UTC)
        const boliviaOffset = -4 * 60; // -4 horas en minutos
        const utcTime = date.getTime() + (date.getTimezoneOffset() * 60000);
        const boliviaTime = new Date(utcTime + (boliviaOffset * 60000));

        return boliviaTime;
    } catch (error) {
        console.error('Error al convertir a hora de Bolivia:', error);
        return new Date();
    }
};

/**
 * Verifica si una fecha está en el día actual de Bolivia
 * @param {string|Date} dateString - Fecha a verificar
 * @returns {boolean} True si es hoy en Bolivia
 */
export const isToday = (dateString) => {
    try {
        const inputDate = convertToBoliviaTime(dateString);
        const today = convertToBoliviaTime(new Date());

        return inputDate.toDateString() === today.toDateString();
    } catch (error) {
        return false;
    }
};

/**
 * Obtiene una fecha relativa (ayer, hoy, mañana) para Bolivia
 * @param {string|Date} dateString - Fecha a evaluar
 * @returns {string} Descripción relativa de la fecha
 */
export const getRelativeDateBolivia = (dateString) => {
    try {
        const inputDate = convertToBoliviaTime(dateString);
        const today = convertToBoliviaTime(new Date());

        const diffTime = inputDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Hoy';
        if (diffDays === -1) return 'Ayer';
        if (diffDays === 1) return 'Mañana';
        if (diffDays > 1 && diffDays <= 7) return `En ${diffDays} días`;
        if (diffDays < -1 && diffDays >= -7) return `Hace ${Math.abs(diffDays)} días`;

        return formatDateOnlyBolivia(dateString);
    } catch (error) {
        return formatDateOnlyBolivia(dateString);
    }
};