import {useState} from 'react';
import {getAuditLogsApi, exportAuditLogsApi} from '../api/auditLog';
import {getCurrentDateTimeBolivia} from '../utils/dateUtils';
import {generateAuditLogsPDF} from '../utils/pdfExport';
import {useAuth} from '.';

export function useAuditLog() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [auditLogs, setAuditLogs] = useState(null);
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalLogs, setTotalLogs] = useState(0);
    const [backendConnected, setBackendConnected] = useState(true);
    const {auth} = useAuth();

    const getAuditLogs = async (params = {}) => {
        try {
            console.log('useAuditLog getAuditLogs called with params:', params);
            setLoading(true);
            setError(null);

            // Intentar obtener datos del backend
            try {
                const response = await getAuditLogsApi(auth.token, params);

                // Si la respuesta es paginada (tiene 'results')
                if (response.results) {
                    // Ordenar por fecha más reciente primero
                    const sortedResults = [...response.results].sort((a, b) => {
                        const dateA = new Date(a.fecha || a.timestamp);
                        const dateB = new Date(b.fecha || b.timestamp);
                        return dateB.getTime() - dateA.getTime(); // Descendente (más reciente primero)
                    });

                    setAuditLogs(sortedResults);
                    setTotalLogs(response.count || response.results.length);

                    // Calcular páginas si hay paginación
                    const pageSize = params.page_size || 20;
                    setTotalPages(Math.ceil(response.count / pageSize));
                    setCurrentPage(params.page || 1);
                } else {
                    // Si la respuesta es un array directo, también ordenar
                    const sortedResponse = [...response].sort((a, b) => {
                        const dateA = new Date(a.fecha || a.timestamp);
                        const dateB = new Date(b.fecha || b.timestamp);
                        return dateB.getTime() - dateA.getTime(); // Descendente (más reciente primero)
                    });

                    setAuditLogs(sortedResponse);
                    setTotalLogs(response.length);
                    setTotalPages(1);
                    setCurrentPage(1);
                }

                setLoading(false);
                setBackendConnected(true);
                console.log('useAuditLog data loaded successfully from backend');
                return;
            } catch (backendError) {
                console.warn('Backend no disponible, usando datos de prueba:', backendError);

                // Datos de fallback cuando el backend no está disponible
                // Fechas en UTC que se mostrarán correctamente en hora de Bolivia (UTC-4)
                // Ordenados del más reciente al más antiguo
                const mockData = [
                    {
                        id: 1,
                        usuario: 'admin@pika.com',
                        accion: 'LOGIN',
                        fecha: new Date().toISOString(), // Hora actual en UTC - MÁS RECIENTE
                        ip_address: '192.168.1.100',
                        details: { method: 'POST', path: '/api/auth/login/', status_code: 200 }
                    },
                    {
                        id: 2,
                        usuario: 'chef@pika.com',
                        accion: 'CREATE_PRODUCT',
                        fecha: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutos atrás
                        ip_address: '192.168.1.101',
                        details: { method: 'POST', path: '/api/products/', status_code: 201 }
                    },
                    {
                        id: 3,
                        usuario: 'waiter@pika.com',
                        accion: 'CREATE_ORDER',
                        fecha: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutos atrás
                        ip_address: '192.168.1.102',
                        details: { method: 'POST', path: '/api/orders/', status_code: 201 }
                    },
                    {
                        id: 4,
                        usuario: 'admin@pika.com',
                        accion: 'UPDATE_USER',
                        fecha: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hora atrás
                        ip_address: '192.168.1.100',
                        details: { method: 'PATCH', path: '/api/users/3/', status_code: 200 }
                    },
                    {
                        id: 5,
                        usuario: 'chef@pika.com',
                        accion: 'UPDATE_ORDER',
                        fecha: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 horas atrás
                        ip_address: '192.168.1.101',
                        details: { method: 'PATCH', path: '/api/orders/5/', status_code: 200 }
                    },
                    {
                        id: 6,
                        usuario: 'admin@pika.com',
                        accion: 'DELETE_USER',
                        fecha: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 horas atrás
                        ip_address: '192.168.1.100',
                        details: { method: 'DELETE', path: '/api/users/8/', status_code: 204 }
                    },
                    {
                        id: 7,
                        usuario: 'waiter@pika.com',
                        accion: 'VIEW_ORDERS',
                        fecha: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 horas atrás
                        ip_address: '192.168.1.102',
                        details: { method: 'GET', path: '/api/orders/', status_code: 200 }
                    },
                    {
                        id: 8,
                        usuario: 'admin@pika.com',
                        accion: 'LOGOUT',
                        fecha: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 horas atrás - MÁS ANTIGUO
                        ip_address: '192.168.1.100',
                        details: { method: 'POST', path: '/api/auth/logout/', status_code: 200 }
                    }
                ];

                // Filtrar datos mock si hay filtros aplicados
                let filteredData = mockData;
                if (params.user) {
                    filteredData = filteredData.filter(log =>
                        log.usuario.toLowerCase().includes(params.user.toLowerCase())
                    );
                }
                if (params.action) {
                    filteredData = filteredData.filter(log => log.accion === params.action);
                }

                setAuditLogs(filteredData);
                setTotalLogs(filteredData.length);
                setTotalPages(1);
                setCurrentPage(1);
                setLoading(false);
                setBackendConnected(false);

                console.log('useAuditLog using mock data');
            }

        } catch (error) {
            console.error('useAuditLog getAuditLogs critical error:', error);
            setLoading(false);
            setError(error);
            setAuditLogs([]);
        }
    };

    const exportLogs = async (params = {}) => {
        try {
            console.log('useAuditLog exportLogs called with params:', params);
            setLoading(true);

            // Generar PDF directamente usando los datos actuales
            const filters = {};
            if (params.user) filters.user = params.user;
            if (params.action) filters.action = params.action;

            await generateAuditLogsPDF(auditLogs || [], filters);

            setLoading(false);
            console.log('PDF export completed successfully');
        } catch (error) {
            console.error('useAuditLog exportLogs PDF error:', error);
            setLoading(false);
            setError(error);
            throw error;
        }
    };

    const refreshLogs = () => {
        getAuditLogs({ page: currentPage });
    };

    return {
        loading,
        error,
        auditLogs,
        totalPages,
        currentPage,
        totalLogs,
        backendConnected,
        getAuditLogs,
        exportLogs,
        refreshLogs,
        setCurrentPage,
    };
}