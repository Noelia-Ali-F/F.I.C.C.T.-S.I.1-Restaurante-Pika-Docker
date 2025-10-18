import {useState} from 'react';
import {
    getInsumosApi, 
    getInsumoApi, 
    createInsumoApi, 
    updateInsumoApi, 
    deleteInsumoApi,
    getInsumosEstadisticasApi,
    getInsumosCategoriasApi,
    getInsumosProveedoresApi
} from '../api/insumos';
import {useAuth} from '.';

export function useInsumos() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [insumos, setInsumos] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalInsumos, setTotalInsumos] = useState(0);
    const [backendConnected, setBackendConnected] = useState(true);
    const {auth} = useAuth();

    const getInsumos = async (params = {}) => {
        try {
            console.log('useInsumos getInsumos called with params:', params);
            setLoading(true);
            setError(null);

            // Intentar obtener datos del backend
            try {
                const response = await getInsumosApi(auth.token, params);

                // Si la respuesta es paginada (tiene 'results')
                if (response.results) {
                    setInsumos(response.results);
                    setTotalInsumos(response.count || response.results.length);

                    // Calcular páginas si hay paginación
                    const pageSize = params.page_size || 20;
                    setTotalPages(Math.ceil(response.count / pageSize));
                    setCurrentPage(params.page || 1);
                } else {
                    // Si la respuesta es un array directo
                    setInsumos(response);
                    setTotalInsumos(response.length);
                    setTotalPages(1);
                    setCurrentPage(1);
                }

                setLoading(false);
                setBackendConnected(true);
                console.log('useInsumos data loaded successfully from backend');
                return;
            } catch (backendError) {
                console.warn('Backend no disponible, usando datos de prueba:', backendError);

                // Datos de fallback cuando el backend no está disponible
                const mockData = [
                    {
                        id: 1,
                        nombre: 'Tomate Fresco',
                        descripcion: 'Tomates frescos para ensaladas y salsas',
                        cantidad: 50.00,
                        precio: 2.50,
                        categoria: 'Vegetales',
                        proveedor: 'Distribuidora Verde',
                        activo: true,
                        disponible: true,
                        unidad_medida: 'kg',
                        stock_minimo: 10.00,
                        stock_maximo: 100.00,
                        valor_total: 125.00,
                        stock_bajo: false,
                        proximo_vencimiento: false,
                        fecha_creacion: new Date().toISOString(),
                        fecha_modificacion: new Date().toISOString()
                    },
                    {
                        id: 2,
                        nombre: 'Aceite de Oliva Extra Virgen',
                        descripcion: 'Aceite de oliva de primera calidad',
                        cantidad: 5.00,
                        precio: 15.00,
                        categoria: 'Aceites',
                        proveedor: 'Aceites del Sur',
                        activo: true,
                        disponible: true,
                        unidad_medida: 'L',
                        stock_minimo: 2.00,
                        stock_maximo: 20.00,
                        valor_total: 75.00,
                        stock_bajo: false,
                        proximo_vencimiento: false,
                        fecha_creacion: new Date().toISOString(),
                        fecha_modificacion: new Date().toISOString()
                    },
                    {
                        id: 3,
                        nombre: 'Sal Marina',
                        descripcion: 'Sal marina natural sin refinar',
                        cantidad: 2.00,
                        precio: 8.00,
                        categoria: 'Condimentos',
                        proveedor: 'Salinas del Norte',
                        activo: true,
                        disponible: true,
                        unidad_medida: 'kg',
                        stock_minimo: 5.00,
                        stock_maximo: 50.00,
                        valor_total: 16.00,
                        stock_bajo: true,
                        proximo_vencimiento: false,
                        fecha_creacion: new Date().toISOString(),
                        fecha_modificacion: new Date().toISOString()
                    },
                    {
                        id: 4,
                        nombre: 'Pollo Entero',
                        descripcion: 'Pollo fresco de granja',
                        cantidad: 8.00,
                        precio: 12.00,
                        categoria: 'Carnes',
                        proveedor: 'Granja San José',
                        activo: true,
                        disponible: true,
                        unidad_medida: 'kg',
                        stock_minimo: 5.00,
                        stock_maximo: 30.00,
                        valor_total: 96.00,
                        stock_bajo: false,
                        proximo_vencimiento: true,
                        fecha_creacion: new Date().toISOString(),
                        fecha_modificacion: new Date().toISOString()
                    },
                    {
                        id: 5,
                        nombre: 'Arroz Basmati',
                        descripcion: 'Arroz aromático de grano largo',
                        cantidad: 25.00,
                        precio: 4.50,
                        categoria: 'Granos',
                        proveedor: 'Distribuidora Oriental',
                        activo: true,
                        disponible: true,
                        unidad_medida: 'kg',
                        stock_minimo: 10.00,
                        stock_maximo: 100.00,
                        valor_total: 112.50,
                        stock_bajo: false,
                        proximo_vencimiento: false,
                        fecha_creacion: new Date().toISOString(),
                        fecha_modificacion: new Date().toISOString()
                    }
                ];

                // Filtrar datos mock si hay filtros aplicados
                let filteredData = mockData;
                if (params.search) {
                    filteredData = filteredData.filter(insumo =>
                        insumo.nombre.toLowerCase().includes(params.search.toLowerCase()) ||
                        insumo.descripcion.toLowerCase().includes(params.search.toLowerCase())
                    );
                }
                if (params.categoria) {
                    filteredData = filteredData.filter(insumo => insumo.categoria === params.categoria);
                }
                if (params.proveedor) {
                    filteredData = filteredData.filter(insumo => insumo.proveedor === params.proveedor);
                }
                if (params.activo !== undefined) {
                    filteredData = filteredData.filter(insumo => insumo.activo === params.activo);
                }
                if (params.stock_bajo !== undefined && params.stock_bajo) {
                    filteredData = filteredData.filter(insumo => insumo.stock_bajo);
                }
                if (params.proximo_vencimiento !== undefined && params.proximo_vencimiento) {
                    filteredData = filteredData.filter(insumo => insumo.proximo_vencimiento);
                }

                setInsumos(filteredData);
                setTotalInsumos(filteredData.length);
                setTotalPages(1);
                setCurrentPage(1);
                setLoading(false);
                setBackendConnected(false);

                console.log('useInsumos using mock data');
            }

        } catch (error) {
            console.error('useInsumos getInsumos critical error:', error);
            setLoading(false);
            setError(error);
            setInsumos([]);
        }
    };

    const getInsumo = async (id) => {
        try {
            setLoading(true);
            const result = await getInsumoApi(auth.token, id);
            setLoading(false);
            return result;
        } catch (error) {
            setLoading(false);
            setError(error);
            throw error;
        }
    };

    const createInsumo = async (data) => {
        try {
            setLoading(true);
            const result = await createInsumoApi(auth.token, data);
            setLoading(false);
            return result;
        } catch (error) {
            setLoading(false);
            setError(error);
            throw error;
        }
    };

    const updateInsumo = async (id, data) => {
        try {
            setLoading(true);
            const result = await updateInsumoApi(auth.token, id, data);
            setLoading(false);
            return result;
        } catch (error) {
            setLoading(false);
            setError(error);
            throw error;
        }
    };

    const deleteInsumo = async (id) => {
        try {
            setLoading(true);
            const result = await deleteInsumoApi(auth.token, id);
            setLoading(false);
            return result;
        } catch (error) {
            setLoading(false);
            setError(error);
            throw error;
        }
    };

    const getEstadisticas = async () => {
        try {
            setLoading(true);
            const result = await getInsumosEstadisticasApi(auth.token);
            setLoading(false);
            return result;
        } catch (error) {
            setLoading(false);
            setError(error);
            throw error;
        }
    };

    const getCategorias = async () => {
        try {
            setLoading(true);
            const result = await getInsumosCategoriasApi(auth.token);
            setLoading(false);
            return result;
        } catch (error) {
            setLoading(false);
            setError(error);
            throw error;
        }
    };

    const getProveedores = async () => {
        try {
            setLoading(true);
            const result = await getInsumosProveedoresApi(auth.token);
            setLoading(false);
            return result;
        } catch (error) {
            setLoading(false);
            setError(error);
            throw error;
        }
    };

    const refreshInsumos = () => {
        getInsumos({ page: currentPage });
    };

    return {
        loading,
        error,
        insumos,
        totalPages,
        currentPage,
        totalInsumos,
        backendConnected,
        getInsumos,
        getInsumo,
        createInsumo,
        updateInsumo,
        deleteInsumo,
        getEstadisticas,
        getCategorias,
        getProveedores,
        refreshInsumos,
        setCurrentPage,
    };
}

