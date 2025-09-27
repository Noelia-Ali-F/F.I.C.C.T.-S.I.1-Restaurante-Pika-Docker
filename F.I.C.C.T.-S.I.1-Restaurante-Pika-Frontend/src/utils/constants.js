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

// Detectar Chrome móvil específicamente
export const isChromeMobile = () => {
    const userAgent = navigator.userAgent;
    return /Chrome/i.test(userAgent) && /Mobile/i.test(userAgent) && !/Edg/i.test(userAgent);
};

// Detectar tipo de navegador móvil
export const getMobileBrowserInfo = () => {
    const userAgent = navigator.userAgent;

    if (/Chrome/i.test(userAgent) && /Mobile/i.test(userAgent) && !/Edg/i.test(userAgent)) {
        return { browser: 'chrome', isMobile: true };
    }
    if (/Edg/i.test(userAgent) && /Mobile/i.test(userAgent)) {
        return { browser: 'edge', isMobile: true };
    }
    if (/Safari/i.test(userAgent) && /Mobile/i.test(userAgent) && !/Chrome/i.test(userAgent)) {
        return { browser: 'safari', isMobile: true };
    }
    if (/Firefox/i.test(userAgent) && /Mobile/i.test(userAgent)) {
        return { browser: 'firefox', isMobile: true };
    }

    return { browser: 'unknown', isMobile: isMobileDevice() };
};

// Función helper para fetch con timeout y reintentos
export const fetchWithTimeout = async (url, options = {}) => {
    const browserInfo = getMobileBrowserInfo();
    const controller = new AbortController();

    // Timeout específico para Chrome móvil (más tiempo)
    const timeout = browserInfo.browser === 'chrome' && browserInfo.isMobile ? 45000 : FETCH_CONFIG.timeout;
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    // Headers específicos para Chrome móvil
    let headers = {
        'Accept': 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        ...options.headers,
    };

    // Headers específicos para Chrome móvil
    if (browserInfo.browser === 'chrome' && browserInfo.isMobile) {
        headers = {
            ...headers,
            'User-Agent': 'Mozilla/5.0 (Linux; Android 12; SM-G975F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.120 Mobile Safari/537.36',
            'X-Requested-With': 'XMLHttpRequest',
            'Origin': window.location.origin,
            'Referer': window.location.href,
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Site': 'cross-site',
            'Sec-Fetch-Dest': 'empty',
        };
    }

    const fetchOptions = {
        ...options,
        signal: controller.signal,
        headers,
        // Configuración específica para Chrome móvil
        mode: 'cors',
        credentials: 'omit', // Chrome móvil es estricto con credentials
        redirect: 'follow',
    };

    console.log(`🌍 Fetch para ${browserInfo.browser} móvil: ${browserInfo.isMobile}`);
    console.log(`⏱️ Timeout: ${timeout}ms`);

    try {
        const response = await fetch(url, fetchOptions);
        clearTimeout(timeoutId);
        return response;
    } catch (error) {
        clearTimeout(timeoutId);
        console.error(`❌ Error en ${browserInfo.browser} móvil:`, error.message);
        throw error;
    }
};

// Función de fetch con reintentos específica para Chrome móvil
export const fetchWithRetry = async (url, options = {}, maxRetries = 3) => {
    const browserInfo = getMobileBrowserInfo();
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`🔄 Intento ${attempt} de ${maxRetries} para ${browserInfo.browser}`);

            // Esperar entre reintentos (específico para Chrome móvil)
            if (attempt > 1) {
                const delay = browserInfo.browser === 'chrome' ?
                    FETCH_CONFIG.retryDelay * attempt :
                    FETCH_CONFIG.retryDelay;

                await new Promise(resolve => setTimeout(resolve, delay));
            }

            const response = await fetchWithTimeout(url, options);

            // Chrome móvil: verificar si la respuesta es válida
            if (!response.ok && browserInfo.browser === 'chrome' && attempt < maxRetries) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return response;

        } catch (error) {
            console.warn(`⚠️ Intento ${attempt} falló:`, error.message);
            lastError = error;

            // No reintentar en el último intento
            if (attempt === maxRetries) {
                break;
            }

            // Chrome móvil: reintentar en ciertos errores específicos
            if (browserInfo.browser === 'chrome' && browserInfo.isMobile) {
                const retryableErrors = [
                    'Failed to fetch',
                    'NetworkError',
                    'TypeError',
                    'AbortError'
                ];

                const shouldRetry = retryableErrors.some(err =>
                    error.message.includes(err)
                );

                if (!shouldRetry) {
                    break;
                }
            }
        }
    }

    throw lastError;
};