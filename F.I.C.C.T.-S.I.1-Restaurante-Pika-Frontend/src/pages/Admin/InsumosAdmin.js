import React, { useState, useEffect } from 'react';
import { Loader, Icon, Pagination, Dropdown, Input, Button, Confirm } from 'semantic-ui-react';
import { HeaderPage, TableInsumos, ModalInsumo } from '../../components/Admin';
import { useInsumos } from '../../hooks';
import { toast } from 'react-toastify';

export function InsumosAdmin() {
  // Estados para filtros
  const [searchFilter, setSearchFilter] = useState('');
  const [categoriaFilter, setCategoriaFilter] = useState('');
  const [proveedorFilter, setProveedorFilter] = useState('');
  const [refetch, setRefetch] = useState(false);
  
  // Estados para modal
  const [showModal, setShowModal] = useState(false);
  const [editingInsumo, setEditingInsumo] = useState(null);
  
  // Estados para confirmación de eliminación
  const [showConfirm, setShowConfirm] = useState(false);
  const [insumoToDelete, setInsumoToDelete] = useState(null);

  // Hook personalizado para insumos
  const {
    loading,
    insumos,
    totalPages,
    currentPage,
    totalInsumos,
    backendConnected,
    getInsumos,
    createInsumo,
    updateInsumo,
    deleteInsumo,
    getCategorias,
    getProveedores,
    setCurrentPage
  } = useInsumos();

  // Estados para opciones de filtros
  const [categorias, setCategorias] = useState([]);
  const [proveedores, setProveedores] = useState([]);

  useEffect(() => {
    console.log('InsumosAdmin useEffect triggered, refetch:', refetch);
    loadInsumos();
    loadFilterOptions();
  }, [refetch, currentPage]);

  const loadInsumos = async () => {
    const params = {
      page: currentPage,
      page_size: 20
    };

    if (searchFilter) params.search = searchFilter;
    if (categoriaFilter) params.categoria = categoriaFilter;
    if (proveedorFilter) params.proveedor = proveedorFilter;

    await getInsumos(params);
  };

  const loadFilterOptions = async () => {
    try {
      const [categoriasData, proveedoresData] = await Promise.all([
        getCategorias(),
        getProveedores()
      ]);
      
      setCategorias(categoriasData.map(cat => ({ key: cat, text: cat, value: cat })));
      setProveedores(proveedoresData.map(prov => ({ key: prov, text: prov, value: prov })));
    } catch (error) {
      console.warn('Error loading filter options:', error);
      // Usar datos mock para filtros
      setCategorias([
        { key: 'Vegetales', text: 'Vegetales', value: 'Vegetales' },
        { key: 'Aceites', text: 'Aceites', value: 'Aceites' },
        { key: 'Condimentos', text: 'Condimentos', value: 'Condimentos' },
        { key: 'Carnes', text: 'Carnes', value: 'Carnes' },
        { key: 'Granos', text: 'Granos', value: 'Granos' }
      ]);
      setProveedores([
        { key: 'Distribuidora Verde', text: 'Distribuidora Verde', value: 'Distribuidora Verde' },
        { key: 'Aceites del Sur', text: 'Aceites del Sur', value: 'Aceites del Sur' },
        { key: 'Salinas del Norte', text: 'Salinas del Norte', value: 'Salinas del Norte' },
        { key: 'Granja San José', text: 'Granja San José', value: 'Granja San José' },
        { key: 'Distribuidora Oriental', text: 'Distribuidora Oriental', value: 'Distribuidora Oriental' }
      ]);
    }
  };

  const onRefetch = () => setRefetch((prev) => !prev);

  const handleSearch = () => {
    setCurrentPage(1); // Reset to first page when searching
    onRefetch();
  };

  const clearFilters = () => {
    setSearchFilter('');
    setCategoriaFilter('');
    setProveedorFilter('');
    setCurrentPage(1);
    onRefetch();
  };

  const handlePageChange = (e, { activePage }) => {
    setCurrentPage(activePage);
  };

  const handleAddInsumo = () => {
    setEditingInsumo(null);
    setShowModal(true);
  };

  const handleEditInsumo = (insumo) => {
    setEditingInsumo(insumo);
    setShowModal(true);
  };

  const handleDeleteInsumo = (insumo) => {
    setInsumoToDelete(insumo);
    setShowConfirm(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteInsumo(insumoToDelete.id);
      toast.success('Insumo eliminado exitosamente');
      onRefetch();
    } catch (error) {
      toast.error('Error al eliminar insumo: ' + error.message);
    } finally {
      setShowConfirm(false);
      setInsumoToDelete(null);
    }
  };

  const handleSaveInsumo = async (formData) => {
    try {
      // Limpiar datos antes de enviar
      const cleanData = {};
      
      // Campos requeridos
      cleanData.nombre = formData.nombre?.trim() || '';
      cleanData.cantidad = parseFloat(formData.cantidad) || 0;
      cleanData.precio = parseFloat(formData.precio) || 0;
      
      // Campos opcionales - solo incluir si tienen valor
      if (formData.descripcion?.trim()) cleanData.descripcion = formData.descripcion.trim();
      if (formData.categoria?.trim()) cleanData.categoria = formData.categoria.trim();
      if (formData.marca?.trim()) cleanData.marca = formData.marca.trim();
      if (formData.stock_minimo) cleanData.stock_minimo = parseFloat(formData.stock_minimo) || 0;
      if (formData.stock_maximo) cleanData.stock_maximo = parseFloat(formData.stock_maximo) || 0;
      if (formData.proveedor?.trim()) cleanData.proveedor = formData.proveedor.trim();
      if (formData.contacto_proveedor?.trim()) cleanData.contacto_proveedor = formData.contacto_proveedor.trim();
      if (formData.telefono_proveedor?.trim()) cleanData.telefono_proveedor = formData.telefono_proveedor.trim();
      if (formData.email_proveedor?.trim()) cleanData.email_proveedor = formData.email_proveedor.trim();
      if (formData.precio_compra) cleanData.precio_compra = parseFloat(formData.precio_compra) || 0;
      if (formData.precio_venta) cleanData.precio_venta = parseFloat(formData.precio_venta) || 0;
      if (formData.margen_ganancia) cleanData.margen_ganancia = parseFloat(formData.margen_ganancia) || 0;
      if (formData.descuento) cleanData.descuento = parseFloat(formData.descuento) || 0;
      if (formData.unidad_medida?.trim()) cleanData.unidad_medida = formData.unidad_medida.trim();
      if (formData.peso) cleanData.peso = parseFloat(formData.peso) || 0;
      if (formData.volumen) cleanData.volumen = parseFloat(formData.volumen) || 0;
      if (formData.dimensiones?.trim()) cleanData.dimensiones = formData.dimensiones.trim();
      if (formData.calidad?.trim()) cleanData.calidad = formData.calidad.trim();
      if (formData.origen?.trim()) cleanData.origen = formData.origen.trim();
      if (formData.certificaciones?.trim()) cleanData.certificaciones = formData.certificaciones.trim();
      if (formData.iva) cleanData.iva = parseFloat(formData.iva) || 0;
      if (formData.impuesto_adicional) cleanData.impuesto_adicional = parseFloat(formData.impuesto_adicional) || 0;
      if (formData.observaciones?.trim()) cleanData.observaciones = formData.observaciones.trim();
      if (formData.tags?.trim()) cleanData.tags = formData.tags.trim();
      if (formData.imagen?.trim()) cleanData.imagen = formData.imagen.trim();
      if (formData.documento_adjunto?.trim()) cleanData.documento_adjunto = formData.documento_adjunto.trim();
      if (formData.enlace_externo?.trim()) cleanData.enlace_externo = formData.enlace_externo.trim();
      
      // Campos booleanos
      cleanData.activo = Boolean(formData.activo);
      cleanData.disponible = Boolean(formData.disponible);
      cleanData.requiere_refrigeracion = Boolean(formData.requiere_refrigeracion);
      cleanData.es_perecedero = Boolean(formData.es_perecedero);
      
      // Campos de fecha - solo incluir si tienen valor
      if (formData.fecha_vencimiento) cleanData.fecha_vencimiento = formData.fecha_vencimiento;
      if (formData.fecha_ultima_compra) cleanData.fecha_ultima_compra = formData.fecha_ultima_compra;
      if (formData.fecha_ultima_venta) cleanData.fecha_ultima_venta = formData.fecha_ultima_venta;

      console.log('Datos limpios a enviar:', cleanData);

      if (editingInsumo) {
        await updateInsumo(editingInsumo.id, cleanData);
        toast.success('Insumo actualizado exitosamente');
      } else {
        await createInsumo(cleanData);
        toast.success('Insumo creado exitosamente');
      }
      setShowModal(false);
      setEditingInsumo(null);
      onRefetch();
    } catch (error) {
      console.error('Error detallado:', error);
      toast.error('Error al guardar insumo: ' + error.message);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingInsumo(null);
  };

  return (
    <>
      <HeaderPage
        title="Gestión de Insumos"
        btnTitle="Agregar Insumo"
        btnClick={handleAddInsumo}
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
        zIndex: 1000,
        width: window.innerWidth > 1024 ? 'calc(100vw - 340px)' :
               window.innerWidth > 768 ? 'calc(100vw - 280px)' :
               'calc(100vw - 140px)',
        marginLeft: window.innerWidth > 1024 ? '300px' :
                   window.innerWidth > 768 ? '240px' :
                   '100px',
        marginRight: '40px'
      }}>
        <Input
          placeholder="Buscar por nombre..."
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          style={{ minWidth: '200px', fontSize: '14px' }}
          icon='search'
          size='small'
        />

        <Dropdown
          placeholder="Filtrar por categoría..."
          selection
          options={[
            { key: '', text: '📋 Todas las categorías', value: '' },
            ...categorias
          ]}
          value={categoriaFilter}
          onChange={(e, { value }) => setCategoriaFilter(value)}
          style={{
            minWidth: '180px',
            fontSize: '14px',
            position: 'relative',
            zIndex: 1001
          }}
          size='small'
          direction='auto'
          upward={false}
        />

        <Dropdown
          placeholder="Filtrar por proveedor..."
          selection
          options={[
            { key: '', text: '🏢 Todos los proveedores', value: '' },
            ...proveedores
          ]}
          value={proveedorFilter}
          onChange={(e, { value }) => setProveedorFilter(value)}
          style={{
            minWidth: '180px',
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
          Total de insumos: {totalInsumos || 0}
          {!backendConnected && ' (datos de prueba)'}
        </span>
        {(searchFilter || categoriaFilter || proveedorFilter) && (
          <span style={{ color: '#28a745' }}>
            (filtrado)
          </span>
        )}
      </div>

      {loading ? (
        <Loader active inline="centered">
          Cargando insumos...
        </Loader>
      ) : (
        <>
          <TableInsumos 
            insumos={insumos} 
            onEdit={handleEditInsumo}
            onDelete={handleDeleteInsumo}
          />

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

      {/* Modal para crear/editar insumo */}
      <ModalInsumo
        show={showModal}
        onClose={handleCloseModal}
        onSave={handleSaveInsumo}
        insumo={editingInsumo}
        loading={loading}
      />

      {/* Confirmación de eliminación */}
      <Confirm
        open={showConfirm}
        onCancel={() => {
          setShowConfirm(false);
          setInsumoToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        content={`¿Estás seguro de que deseas eliminar el insumo "${insumoToDelete?.nombre}"?`}
        header='Confirmar eliminación'
        confirmButton='Eliminar'
        cancelButton='Cancelar'
        size='small'
      />
    </>
  );
}
