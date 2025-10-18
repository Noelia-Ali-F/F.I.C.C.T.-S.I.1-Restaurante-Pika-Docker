import {BASE_API} from '../utils/constants';

export async function getInsumosApi(token, params = {}) {
  try {
    // Construir query parameters
    const queryParams = new URLSearchParams();
    if (params.search) queryParams.append('search', params.search);
    if (params.categoria) queryParams.append('categoria', params.categoria);
    if (params.proveedor) queryParams.append('proveedor', params.proveedor);
    if (params.activo !== undefined) queryParams.append('activo', params.activo);
    if (params.disponible !== undefined) queryParams.append('disponible', params.disponible);
    if (params.stock_bajo !== undefined) queryParams.append('stock_bajo', params.stock_bajo);
    if (params.proximo_vencimiento !== undefined) queryParams.append('proximo_vencimiento', params.proximo_vencimiento);
    if (params.ordering) queryParams.append('ordering', params.ordering);
    if (params.page) queryParams.append('page', params.page);
    if (params.page_size) queryParams.append('page_size', params.page_size);

    const url = `${BASE_API}/api/insumos/${queryParams.toString() ? '?' + queryParams.toString() : ''}`;

    const requestParams = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    console.log('getInsumosApi URL:', url);
    console.log('getInsumosApi params:', requestParams);

    const response = await fetch(url, requestParams);

    console.log('getInsumosApi response status:', response.status);

    if (!response.ok) {
        console.error('getInsumosApi error:', response.status, response.statusText);
        throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('getInsumosApi result:', result);
    return result;
  } catch (error) {
    console.error('getInsumosApi catch error:', error);
    throw error;
  }
}

export async function getInsumoApi(token, id) {
  try {
    const url = `${BASE_API}/api/insumos/${id}/`;

    const requestParams = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const response = await fetch(url, requestParams);

    if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('getInsumoApi error:', error);
    throw error;
  }
}

export async function createInsumoApi(token, data) {
  try {
    const url = `${BASE_API}/api/insumos/`;

    const requestParams = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    };

    const response = await fetch(url, requestParams);

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('createInsumoApi error:', error);
    throw error;
  }
}

export async function updateInsumoApi(token, id, data) {
  try {
    const url = `${BASE_API}/api/insumos/${id}/`;

    const requestParams = {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    };

    const response = await fetch(url, requestParams);

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('updateInsumoApi error:', error);
    throw error;
  }
}

export async function deleteInsumoApi(token, id) {
  try {
    const url = `${BASE_API}/api/insumos/${id}/`;

    const requestParams = {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const response = await fetch(url, requestParams);

    if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    return true;
  } catch (error) {
    console.error('deleteInsumoApi error:', error);
    throw error;
  }
}

export async function getInsumosEstadisticasApi(token) {
  try {
    const url = `${BASE_API}/api/insumos/estadisticas/`;

    const requestParams = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const response = await fetch(url, requestParams);

    if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('getInsumosEstadisticasApi error:', error);
    throw error;
  }
}

export async function getInsumosCategoriasApi(token) {
  try {
    const url = `${BASE_API}/api/insumos/categorias/`;

    const requestParams = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const response = await fetch(url, requestParams);

    if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('getInsumosCategoriasApi error:', error);
    throw error;
  }
}

export async function getInsumosProveedoresApi(token) {
  try {
    const url = `${BASE_API}/api/insumos/proveedores/`;

    const requestParams = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const response = await fetch(url, requestParams);

    if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('getInsumosProveedoresApi error:', error);
    throw error;
  }
}

