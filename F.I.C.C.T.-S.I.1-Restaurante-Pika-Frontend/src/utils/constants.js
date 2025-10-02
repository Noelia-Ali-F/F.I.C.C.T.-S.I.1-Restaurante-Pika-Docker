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

// Función helper para fetch optimizada por plataforma
export const fetchWithTimeout = async (url, options = {}) => {
    const browserInfo = getMobileBrowserInfo();
    const controller = new AbortController();

    // Timeouts optimizados por plataforma
    let timeout;
    if (browserInfo.browser === 'chrome' && browserInfo.isMobile) {
        timeout = 45000; // Chrome móvil: 45 segundos
    } else if (browserInfo.isMobile) {
        timeout = 20000; // Otros móviles: 20 segundos
    } else {
        timeout = 8000;  // Desktop: 8 segundos (rápido)
    }

    const timeoutId = setTimeout(() => controller.abort(), timeout);

    // Headers base optimizados
    let headers = {
        'Accept': 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        ...options.headers,
    };

    // Configuración específica por plataforma
    let fetchOptions = {
        ...options,
        signal: controller.signal,
        headers,
        mode: 'cors',
        redirect: 'follow',
    };

    // Configuración específica para móviles
    if (browserInfo.isMobile) {
        headers = {
            ...headers,
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
        };

        // Configuración específica para Chrome móvil
        if (browserInfo.browser === 'chrome') {
            headers = {
                ...headers,
                'X-Requested-With': 'XMLHttpRequest',
                'Origin': window.location.origin,
                'Sec-Fetch-Mode': 'cors',
                'Sec-Fetch-Site': 'cross-site',
                'Sec-Fetch-Dest': 'empty',
            };
            fetchOptions.credentials = 'omit';
        }
    } else {
        // Configuración optimizada para desktop
        headers = {
            ...headers,
            'Cache-Control': 'max-age=60', // Cache de 1 minuto en desktop
        };
        fetchOptions.credentials = 'same-origin';
    }

    fetchOptions.headers = headers;

    console.log(`🌍 ${browserInfo.browser} ${browserInfo.isMobile ? 'móvil' : 'desktop'} - Timeout: ${timeout}ms`);

    try {
        const response = await fetch(url, fetchOptions);
        clearTimeout(timeoutId);
        return response;
    } catch (error) {
        clearTimeout(timeoutId);
        console.error(`❌ Error en ${browserInfo.browser}:`, error.message);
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

// Cache simple para requests GET en desktop
const requestCache = new Map();

// Función para limpiar el cache (útil después de operaciones de modificación)
export const clearCache = (urlPattern = null) => {
    if (urlPattern) {
        // Limpiar solo URLs que coincidan con el patrón
        for (const [key] of requestCache) {
            if (key.includes(urlPattern)) {
                requestCache.delete(key);
                console.log(`🗑️ Cache invalidado para: ${key}`);
            }
        }
    } else {
        // Limpiar todo el cache
        requestCache.clear();
        console.log('🗑️ Todo el cache ha sido limpiado');
    }
};

// Función de fetch con cache inteligente
export const fetchWithCache = async (url, options = {}) => {
    const browserInfo = getMobileBrowserInfo();
    const method = options.method || 'GET';

    // Solo cachear GET requests en desktop
    if (method === 'GET' && !browserInfo.isMobile) {
        const cacheKey = `${url}_${JSON.stringify(options.headers || {})}`;
        const cached = requestCache.get(cacheKey);

        // Verificar si el cache es válido (30 segundos para desktop)
        if (cached && (Date.now() - cached.timestamp) < 30000) {
            console.log(`💾 Cache hit para: ${url}`);
            return cached.response.clone();
        }

        try {
            const response = await fetchWithTimeout(url, options);

            // Solo cachear respuestas exitosas
            if (response.ok) {
                requestCache.set(cacheKey, {
                    response: response.clone(),
                    timestamp: Date.now()
                });

                // Limpiar cache viejo (mantener solo últimos 50 requests)
                if (requestCache.size > 50) {
                    const oldestKey = requestCache.keys().next().value;
                    requestCache.delete(oldestKey);
                }
            }

            return response;
        } catch (error) {
            throw error;
        }
    }

    // Para móviles o requests no GET, usar fetch normal
    return browserInfo.browser === 'chrome' && browserInfo.isMobile ?
        await fetchWithRetry(url, options, 3) :
        await fetchWithTimeout(url, options);
};