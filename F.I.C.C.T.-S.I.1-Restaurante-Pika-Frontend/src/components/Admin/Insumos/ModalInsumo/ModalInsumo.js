import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Message, Grid, Segment, Header, Divider } from 'semantic-ui-react';
import { toast } from 'react-toastify';

export function ModalInsumo(props) {
    const { show, onClose, onSave, insumo = null, loading = false } = props;
    
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        cantidad: '',
        precio: '',
        categoria: '',
        marca: '',
        stock_minimo: '',
        stock_maximo: '',
        proveedor: '',
        contacto_proveedor: '',
        telefono_proveedor: '',
        email_proveedor: '',
        precio_compra: '',
        precio_venta: '',
        margen_ganancia: '',
        descuento: '',
        unidad_medida: 'unidad',
        peso: '',
        volumen: '',
        dimensiones: '',
        calidad: '',
        origen: '',
        certificaciones: '',
        iva: '',
        impuesto_adicional: '',
        observaciones: '',
        tags: '',
        activo: true,
        disponible: true,
        requiere_refrigeracion: false,
        es_perecedero: false,
        imagen: '',
        documento_adjunto: '',
        enlace_externo: ''
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (insumo) {
            setFormData({
                nombre: insumo.nombre || '',
                descripcion: insumo.descripcion || '',
                cantidad: insumo.cantidad || '',
                precio: insumo.precio || '',
                categoria: insumo.categoria || '',
                marca: insumo.marca || '',
                stock_minimo: insumo.stock_minimo || '',
                stock_maximo: insumo.stock_maximo || '',
                proveedor: insumo.proveedor || '',
                contacto_proveedor: insumo.contacto_proveedor || '',
                telefono_proveedor: insumo.telefono_proveedor || '',
                email_proveedor: insumo.email_proveedor || '',
                precio_compra: insumo.precio_compra || '',
                precio_venta: insumo.precio_venta || '',
                margen_ganancia: insumo.margen_ganancia || '',
                descuento: insumo.descuento || '',
                unidad_medida: insumo.unidad_medida || 'unidad',
                peso: insumo.peso || '',
                volumen: insumo.volumen || '',
                dimensiones: insumo.dimensiones || '',
                calidad: insumo.calidad || '',
                origen: insumo.origen || '',
                certificaciones: insumo.certificaciones || '',
                iva: insumo.iva || '',
                impuesto_adicional: insumo.impuesto_adicional || '',
                observaciones: insumo.observaciones || '',
                tags: insumo.tags || '',
                activo: insumo.activo !== undefined ? insumo.activo : true,
                disponible: insumo.disponible !== undefined ? insumo.disponible : true,
                requiere_refrigeracion: insumo.requiere_refrigeracion || false,
                es_perecedero: insumo.es_perecedero || false,
                imagen: insumo.imagen || '',
                documento_adjunto: insumo.documento_adjunto || '',
                enlace_externo: insumo.enlace_externo || ''
            });
        } else {
            // Reset form for new insumo
            setFormData({
                nombre: '',
                descripcion: '',
                cantidad: '',
                precio: '',
                categoria: '',
                marca: '',
                stock_minimo: '',
                stock_maximo: '',
                proveedor: '',
                contacto_proveedor: '',
                telefono_proveedor: '',
                email_proveedor: '',
                precio_compra: '',
                precio_venta: '',
                margen_ganancia: '',
                descuento: '',
                unidad_medida: 'unidad',
                peso: '',
                volumen: '',
                dimensiones: '',
                calidad: '',
                origen: '',
                certificaciones: '',
                iva: '',
                impuesto_adicional: '',
                observaciones: '',
                tags: '',
                activo: true,
                disponible: true,
                requiere_refrigeracion: false,
                es_perecedero: false,
                imagen: '',
                documento_adjunto: '',
                enlace_externo: ''
            });
        }
        setErrors({});
    }, [insumo, show]);

    const handleInputChange = (e, { name, value, checked, type }) => {
        if (type === 'checkbox') {
            setFormData(prev => ({
                ...prev,
                [name]: checked
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
        
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: null
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.nombre.trim()) {
            newErrors.nombre = 'El nombre es requerido';
        }

        if (!formData.cantidad || formData.cantidad <= 0) {
            newErrors.cantidad = 'La cantidad debe ser mayor a 0';
        }

        if (!formData.precio || formData.precio <= 0) {
            newErrors.precio = 'El precio debe ser mayor a 0';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm()) {
            onSave(formData);
        } else {
            toast.error('Por favor corrige los errores en el formulario');
        }
    };

    const unidadMedidaOptions = [
        { key: 'unidad', text: 'Unidad', value: 'unidad' },
        { key: 'kg', text: 'Kilogramo (kg)', value: 'kg' },
        { key: 'g', text: 'Gramo (g)', value: 'g' },
        { key: 'L', text: 'Litro (L)', value: 'L' },
        { key: 'ml', text: 'Mililitro (ml)', value: 'ml' },
        { key: 'm', text: 'Metro (m)', value: 'm' },
        { key: 'cm', text: 'Centímetro (cm)', value: 'cm' },
        { key: 'm2', text: 'Metro cuadrado (m²)', value: 'm2' },
        { key: 'm3', text: 'Metro cúbico (m³)', value: 'm3' },
        { key: 'caja', text: 'Caja', value: 'caja' },
        { key: 'bolsa', text: 'Bolsa', value: 'bolsa' },
        { key: 'paquete', text: 'Paquete', value: 'paquete' }
    ];

    return (
        <Modal
            open={show}
            onClose={onClose}
            size='large'
            closeIcon
        >
            <Modal.Header>
                {insumo ? 'Editar Insumo' : 'Nuevo Insumo'}
            </Modal.Header>
            
            <Modal.Content scrolling>
                <Form>
                    {/* Información Básica */}
                    <Segment>
                        <Header as='h4' color='blue'>Información Básica</Header>
                        <Grid>
                            <Grid.Row>
                                <Grid.Column width={8}>
                                    <Form.Input
                                        label='Nombre *'
                                        name='nombre'
                                        value={formData.nombre}
                                        onChange={handleInputChange}
                                        error={errors.nombre}
                                        placeholder='Nombre del insumo'
                                    />
                                </Grid.Column>
                                <Grid.Column width={8}>
                                    <Form.Input
                                        label='Categoría'
                                        name='categoria'
                                        value={formData.categoria}
                                        onChange={handleInputChange}
                                        placeholder='Categoría del insumo'
                                    />
                                </Grid.Column>
                            </Grid.Row>
                            <Grid.Row>
                                <Grid.Column width={16}>
                                    <Form.TextArea
                                        label='Descripción'
                                        name='descripcion'
                                        value={formData.descripcion}
                                        onChange={handleInputChange}
                                        placeholder='Descripción detallada del insumo'
                                        rows={3}
                                    />
                                </Grid.Column>
                            </Grid.Row>
                            <Grid.Row>
                                <Grid.Column width={8}>
                                    <Form.Input
                                        label='Marca'
                                        name='marca'
                                        value={formData.marca}
                                        onChange={handleInputChange}
                                        placeholder='Marca'
                                    />
                                </Grid.Column>
                                <Grid.Column width={8}>
                                    <Form.Select
                                        label='Unidad de Medida'
                                        name='unidad_medida'
                                        value={formData.unidad_medida}
                                        onChange={handleInputChange}
                                        options={unidadMedidaOptions}
                                    />
                                </Grid.Column>
                            </Grid.Row>
                        </Grid>
                    </Segment>

                    {/* Inventario */}
                    <Segment>
                        <Header as='h4' color='green'>Inventario</Header>
                        <Grid>
                            <Grid.Row>
                                <Grid.Column width={4}>
                                    <Form.Input
                                        label='Cantidad *'
                                        name='cantidad'
                                        type='number'
                                        step='0.01'
                                        value={formData.cantidad}
                                        onChange={handleInputChange}
                                        error={errors.cantidad}
                                        placeholder='0.00'
                                    />
                                </Grid.Column>
                                <Grid.Column width={4}>
                                    <Form.Input
                                        label='Precio *'
                                        name='precio'
                                        type='number'
                                        step='0.01'
                                        value={formData.precio}
                                        onChange={handleInputChange}
                                        error={errors.precio}
                                        placeholder='0.00'
                                    />
                                </Grid.Column>
                                <Grid.Column width={4}>
                                    <Form.Input
                                        label='Stock Mínimo'
                                        name='stock_minimo'
                                        type='number'
                                        step='0.01'
                                        value={formData.stock_minimo}
                                        onChange={handleInputChange}
                                        placeholder='0.00'
                                    />
                                </Grid.Column>
                                <Grid.Column width={4}>
                                    <Form.Input
                                        label='Stock Máximo'
                                        name='stock_maximo'
                                        type='number'
                                        step='0.01'
                                        value={formData.stock_maximo}
                                        onChange={handleInputChange}
                                        placeholder='0.00'
                                    />
                                </Grid.Column>
                            </Grid.Row>
                        </Grid>
                    </Segment>

                    {/* Proveedor */}
                    <Segment>
                        <Header as='h4' color='orange'>Información del Proveedor</Header>
                        <Grid>
                            <Grid.Row>
                                <Grid.Column width={8}>
                                    <Form.Input
                                        label='Proveedor'
                                        name='proveedor'
                                        value={formData.proveedor}
                                        onChange={handleInputChange}
                                        placeholder='Nombre del proveedor'
                                    />
                                </Grid.Column>
                                <Grid.Column width={8}>
                                    <Form.Input
                                        label='Contacto'
                                        name='contacto_proveedor'
                                        value={formData.contacto_proveedor}
                                        onChange={handleInputChange}
                                        placeholder='Persona de contacto'
                                    />
                                </Grid.Column>
                            </Grid.Row>
                            <Grid.Row>
                                <Grid.Column width={6}>
                                    <Form.Input
                                        label='Teléfono'
                                        name='telefono_proveedor'
                                        value={formData.telefono_proveedor}
                                        onChange={handleInputChange}
                                        placeholder='Teléfono del proveedor'
                                    />
                                </Grid.Column>
                                <Grid.Column width={10}>
                                    <Form.Input
                                        label='Email'
                                        name='email_proveedor'
                                        type='email'
                                        value={formData.email_proveedor}
                                        onChange={handleInputChange}
                                        placeholder='Email del proveedor'
                                    />
                                </Grid.Column>
                            </Grid.Row>
                        </Grid>
                    </Segment>

                    {/* Estado */}
                    <Segment>
                        <Header as='h4' color='purple'>Estado</Header>
                        <Grid>
                            <Grid.Row>
                                <Grid.Column width={4}>
                                    <Form.Checkbox
                                        label='Activo'
                                        name='activo'
                                        checked={formData.activo}
                                        onChange={handleInputChange}
                                    />
                                </Grid.Column>
                                <Grid.Column width={4}>
                                    <Form.Checkbox
                                        label='Disponible'
                                        name='disponible'
                                        checked={formData.disponible}
                                        onChange={handleInputChange}
                                    />
                                </Grid.Column>
                                <Grid.Column width={4}>
                                    <Form.Checkbox
                                        label='Requiere Refrigeración'
                                        name='requiere_refrigeracion'
                                        checked={formData.requiere_refrigeracion}
                                        onChange={handleInputChange}
                                    />
                                </Grid.Column>
                                <Grid.Column width={4}>
                                    <Form.Checkbox
                                        label='Es Perecedero'
                                        name='es_perecedero'
                                        checked={formData.es_perecedero}
                                        onChange={handleInputChange}
                                    />
                                </Grid.Column>
                            </Grid.Row>
                        </Grid>
                    </Segment>

                    {/* Observaciones */}
                    <Segment>
                        <Header as='h4' color='teal'>Observaciones</Header>
                        <Grid>
                            <Grid.Row>
                                <Grid.Column width={16}>
                                    <Form.TextArea
                                        label='Observaciones'
                                        name='observaciones'
                                        value={formData.observaciones}
                                        onChange={handleInputChange}
                                        placeholder='Observaciones generales'
                                        rows={3}
                                    />
                                </Grid.Column>
                            </Grid.Row>
                        </Grid>
                    </Segment>
                </Form>
            </Modal.Content>
            
            <Modal.Actions>
                <Button onClick={onClose} disabled={loading}>
                    Cancelar
                </Button>
                <Button 
                    color='blue' 
                    onClick={handleSubmit}
                    loading={loading}
                >
                    {insumo ? 'Actualizar' : 'Crear'}
                </Button>
            </Modal.Actions>
        </Modal>
    );
}
