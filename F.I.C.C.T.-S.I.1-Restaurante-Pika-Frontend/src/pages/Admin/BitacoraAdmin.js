import React, { useState, useEffect } from 'react';
import { Loader, Icon, Pagination, Dropdown, Input, Button } from 'semantic-ui-react';
import { HeaderPage, TableAuditLogs } from '../../components/Admin';
import { useAuditLog } from '../../hooks';

export function BitacoraAdmin() {
  // Estados para filtros
  const [userFilter, setUserFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [refetch, setRefetch] = useState(false);

  // Hook personalizado para audit logs
  const {
    loading,
    auditLogs,
    totalPages,
    currentPage,
    totalLogs,
    backendConnected,
    getAuditLogs,
    exportLogs,
    setCurrentPage
  } = useAuditLog();

  useEffect(() => {
    console.log('BitacoraAdmin useEffect triggered, refetch:', refetch);
    loadLogs();
  }, [refetch, currentPage]);

  const loadLogs = async () => {
    const params = {
      page: currentPage,
      page_size: 20
    };

    if (userFilter) params.user = userFilter;
    if (actionFilter) params.action = actionFilter;

    await getAuditLogs(params);
  };

  const onRefetch = () => setRefetch((prev) => !prev);

  const handleExportLogs = async () => {
    try {
      const params = {};

      if (userFilter) params.user = userFilter;
      if (actionFilter) params.action = actionFilter;

      await exportLogs(params);
      console.log('Bitácora exportada exitosamente en PDF');
    } catch (error) {
      console.error('Error al exportar bitácora:', error);
      alert('Error al exportar la bitácora: ' + error.message);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1); // Reset to first page when searching
    onRefetch();
  };

  const clearFilters = () => {
    setUserFilter('');
    setActionFilter('');
    setCurrentPage(1);
    onRefetch();
  };

  const handlePageChange = (e, { activePage }) => {
    setCurrentPage(activePage);
  };

  // Opciones para el dropdown de acciones - Organizadas por categoría
  const actionOptions = [
    { key: '', text: '📋 Todas las acciones', value: '' },

    // Separador visual
    { key: 'sep1', text: '─── Autenticación ───', value: '', disabled: true },
    { key: 'LOGIN', text: '🔐 Inicio de Sesión', value: 'LOGIN' },
    { key: 'LOGOUT', text: '🚪 Cierre de Sesión', value: 'LOGOUT' },

    // Separador visual
    { key: 'sep2', text: '─── Gestión de Usuarios ───', value: '', disabled: true },
    { key: 'CREATE_USER', text: '👤 Crear Usuario', value: 'CREATE_USER' },
    { key: 'UPDATE_USER', text: '✏️ Actualizar Usuario', value: 'UPDATE_USER' },
    { key: 'DELETE_USER', text: '🗑️ Eliminar Usuario', value: 'DELETE_USER' },

    // Separador visual
    { key: 'sep3', text: '─── Gestión de Productos ───', value: '', disabled: true },
    { key: 'CREATE_PRODUCT', text: '🍽️ Crear Producto', value: 'CREATE_PRODUCT' },
    { key: 'UPDATE_PRODUCT', text: '📝 Actualizar Producto', value: 'UPDATE_PRODUCT' },
    { key: 'DELETE_PRODUCT', text: '❌ Eliminar Producto', value: 'DELETE_PRODUCT' },

    // Separador visual
    { key: 'sep4', text: '─── Gestión de Pedidos ───', value: '', disabled: true },
    { key: 'CREATE_ORDER', text: '📦 Crear Pedido', value: 'CREATE_ORDER' },
    { key: 'UPDATE_ORDER', text: '🔄 Actualizar Pedido', value: 'UPDATE_ORDER' },
    { key: 'DELETE_ORDER', text: '🚫 Eliminar Pedido', value: 'DELETE_ORDER' },
    { key: 'VIEW_ORDERS', text: '👁️ Ver Pedidos', value: 'VIEW_ORDERS' },

    // Separador visual
    { key: 'sep5', text: '─── Categorías ───', value: '', disabled: true },
    { key: 'CREATE_CATEGORY', text: '📁 Crear Categoría', value: 'CREATE_CATEGORY' },
    { key: 'UPDATE_CATEGORY', text: '📂 Actualizar Categoría', value: 'UPDATE_CATEGORY' },
    { key: 'DELETE_CATEGORY', text: '🗂️ Eliminar Categoría', value: 'DELETE_CATEGORY' },

    // Separador visual
    { key: 'sep6', text: '─── Reportes ───', value: '', disabled: true },
    { key: 'EXPORT_REPORT', text: '📊 Exportar Reporte', value: 'EXPORT_REPORT' },
  ];

  return (
    <>
      <HeaderPage
        title="Bitácora del Sistema"
        btnTitle="Exportar PDF"
        btnClick={handleExportLogs}
      />

      {/* Filtros */}
      <div style={{
        padding: '15px',
        background: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        margin: '10px 20px',
        display: 'flex',
        gap: '15px',
        alignItems: 'center',
        flexWrap: 'wrap',
        position: 'relative',
        zIndex: 1000, // Alto z-index para estar sobre la tabla
        width: window.innerWidth > 1024 ? 'calc(100vw - 340px)' : // Más espacio del menú lateral
               window.innerWidth > 768 ? 'calc(100vw - 280px)' :
               'calc(100vw - 140px)',
        marginLeft: window.innerWidth > 1024 ? '300px' : // Alejado del menú lateral
                   window.innerWidth > 768 ? '240px' :
                   '100px',
        marginRight: '40px'
      }}>
        <Input
          placeholder="Filtrar por usuario (email)..."
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value)}
          style={{ minWidth: '180px', fontSize: '14px' }}
          icon='user'
          size='small'
        />

        <Dropdown
          placeholder="Filtrar por acción..."
          selection
          options={actionOptions}
          value={actionFilter}
          onChange={(e, { value }) => setActionFilter(value)}
          style={{
            minWidth: '200px',
            fontSize: '14px',
            position: 'relative',
            zIndex: 1001
          }}
          size='small'
          direction='auto'
          upward={false}
        />

        <Button
          primary
          icon='search'
          content='Buscar'
          onClick={handleSearch}
          size='small'
        />

        <Button
          icon='eraser'
          content='Limpiar'
          onClick={clearFilters}
          size='small'
        />
      </div>

      {/* Estado del backend */}
      {!backendConnected && (
        <div style={{
          padding: '10px 15px',
          background: '#fff3cd',
          borderRadius: '8px',
          border: '1px solid #ffc107',
          margin: '5px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          width: window.innerWidth > 1024 ? 'calc(100vw - 340px)' :
                 window.innerWidth > 768 ? 'calc(100vw - 280px)' :
                 'calc(100vw - 140px)',
          marginLeft: window.innerWidth > 1024 ? '300px' :
                     window.innerWidth > 768 ? '240px' :
                     '100px',
          marginRight: '40px'
        }}>
          <Icon name='warning sign' color='orange' />
          <div>
            <strong>Modo sin conexión:</strong> Mostrando datos de ejemplo.
            El backend no está disponible en <code>http://127.0.0.1:8000</code>
          </div>
        </div>
      )}

      {/* Información */}
      <div style={{
        marginBottom: '10px',
        color: '#666',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginLeft: window.innerWidth > 1024 ? '300px' :
                   window.innerWidth > 768 ? '240px' :
                   '100px',
      }}>
        <Icon
          name={backendConnected ? 'database' : 'file alternate outline'}
          color={backendConnected ? 'green' : 'orange'}
        />
        <span>
          Total de registros: {totalLogs || 0}
          {!backendConnected && ' (datos de prueba)'}
        </span>
        {(userFilter || actionFilter) && (
          <span style={{ color: '#28a745' }}>
            (filtrado)
          </span>
        )}
      </div>

      {loading ? (
        <Loader active inline="centered">
          Cargando bitácora...
        </Loader>
      ) : (
        <>
          <TableAuditLogs auditLogs={auditLogs} />

          {totalPages > 1 && (
            <div style={{
              textAlign: 'center',
              marginTop: '15px',
              padding: '15px',
              background: '#fff',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              margin: '15px 20px 20px 20px'
            }}>
              <Pagination
                activePage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                ellipsisItem={{ content: <Icon name='ellipsis horizontal' />, icon: true }}
                firstItem={{ content: <Icon name='angle double left' />, icon: true }}
                lastItem={{ content: <Icon name='angle double right' />, icon: true }}
                prevItem={{ content: <Icon name='angle left' />, icon: true }}
                nextItem={{ content: <Icon name='angle right' />, icon: true }}
              />
            </div>
          )}
        </>
      )}
    </>
  );
}