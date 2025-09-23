import {BASE_API} from '../utils/constants';

export async function getAuditLogsApi(token, params = {}) {
  try {
    // Construir query parameters
    const queryParams = new URLSearchParams();
    if (params.user) queryParams.append('user', params.user);
    if (params.action) queryParams.append('action', params.action);
    if (params.page) queryParams.append('page', params.page);
    if (params.page_size) queryParams.append('page_size', params.page_size);

    const url = `${BASE_API}/api/audit-logs/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

    const requestParams = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    console.log('getAuditLogsApi URL:', url);
    console.log('getAuditLogsApi params:', requestParams);

    const response = await fetch(url, requestParams);

    console.log('getAuditLogsApi response status:', response.status);

    if (!response.ok) {
        console.error('getAuditLogsApi error:', response.status, response.statusText);
        throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('getAuditLogsApi result:', result);
    return result;
  } catch (error) {
    console.error('getAuditLogsApi catch error:', error);
    throw error;
  }
}

export async function exportAuditLogsApi(token, params = {}) {
  try {
    // Construir query parameters para exportación
    const queryParams = new URLSearchParams();
    if (params.user) queryParams.append('user', params.user);
    if (params.action) queryParams.append('action', params.action);
    if (params.date_from) queryParams.append('date_from', params.date_from);
    if (params.date_to) queryParams.append('date_to', params.date_to);
    queryParams.append('format', params.format || 'csv');

    const url = `${BASE_API}/api/audit-logs/export/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

    const requestParams = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const response = await fetch(url, requestParams);

    if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    // Para descargas de archivos
    const blob = await response.blob();
    return blob;
  } catch (error) {
    console.error('exportAuditLogsApi error:', error);
    throw error;
  }
}