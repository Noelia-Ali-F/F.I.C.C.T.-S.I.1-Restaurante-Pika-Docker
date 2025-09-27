// Detectar protocolo automáticamente para compatibilidad móvil
const getBaseAPI = () => {
  const protocol = window.location.protocol;
  const hostname = window.location.hostname;

  console.log(`🔍 Frontend URL: ${protocol}//${hostname}`);

  // Si el frontend está en HTTPS, usar HTTPS para el backend
  if (protocol === 'https:') {
    const apiUrl = process.env.REACT_APP_API_URL_HTTPS || 'https://35.225.250.79:8000';
    console.log(`🔒 Usando HTTPS Backend: ${apiUrl}`);
    return apiUrl;
  }

  // Si estamos en la IP de producción pero con HTTP, usar HTTP
  if (hostname === '35.225.250.79') {
    const apiUrl = process.env.REACT_APP_API_URL_HTTP || 'http://35.225.250.79:8000';
    console.log(`🌐 Usando HTTP Backend (producción): ${apiUrl}`);
    return apiUrl;
  }

  // En desarrollo local, usar HTTP
  const apiUrl = process.env.REACT_APP_API_URL_HTTP || 'http://127.0.0.1:8000';
  console.log(`💻 Usando HTTP Backend (local): ${apiUrl}`);
  return apiUrl;
};

export const BASE_API = getBaseAPI();
export const TOKEN = 'token';

// Configuración de zona horaria
export const TIMEZONE_CONFIG = {
    timezone: 'America/La_Paz', // Bolivia (UTC-4)
    locale: 'es-BO', // Español de Bolivia
    country: 'Bolivia'
};

// Configuración de timeouts para móviles
export const FETCH_CONFIG = {
    timeout: 30000, // 30 segundos para móviles
    retries: 3,
    retryDelay: 1000,
};

// Detectar si es dispositivo móvil
export const isMobileDevice = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

// Función helper para fetch con timeout y reintentos
export const fetchWithTimeout = async (url, options = {}) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_CONFIG.timeout);

    const fetchOptions = {
        ...options,
        signal: controller.signal,
        headers: {
            'User-Agent': isMobileDevice() ?
                'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36' :
                navigator.userAgent,
            ...options.headers,
        },
    };

    try {
        const response = await fetch(url, fetchOptions);
        clearTimeout(timeoutId);
        return response;
    } catch (error) {
        clearTimeout(timeoutId);
        throw error;
    }
};