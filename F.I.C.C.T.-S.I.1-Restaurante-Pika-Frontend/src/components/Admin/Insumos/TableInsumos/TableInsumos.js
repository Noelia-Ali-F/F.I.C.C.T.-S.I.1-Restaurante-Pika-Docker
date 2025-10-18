import React from 'react';
import {Icon, Button, Label} from 'semantic-ui-react';
import {map} from 'lodash';
import {formatDateBolivia} from '../../../../utils/dateUtils';
import './TableInsumos.scss';

export function TableInsumos(props) {
    const {insumos, onEdit, onDelete} = props;

    console.log('TableInsumos props:', { insumos });

    if (!insumos || insumos.length === 0) {
        return (
            <div style={{
                padding: '40px',
                textAlign: 'center',
                background: '#fff',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                margin: '20px'
            }}>
                <Icon name='box' size='huge' color='grey' />
                <h3 style={{ color: '#666', marginTop: '20px' }}>
                    {insumos === null ? 'Cargando insumos...' : 'No hay insumos disponibles'}
                </h3>
                <p style={{ color: '#999' }}>
                    Los insumos registrados aparecerán aquí
                </p>
            </div>
        );
    }

    const getStockColor = (insumo) => {
        if (insumo.stock_bajo) return 'red';
        if (insumo.cantidad <= insumo.stock_maximo * 0.3) return 'orange';
        return 'green';
    };

    const getStockIcon = (insumo) => {
        if (insumo.stock_bajo) return 'exclamation triangle';
        if (insumo.cantidad <= insumo.stock_maximo * 0.3) return 'warning';
        return 'check circle';
    };

    const formatPrecio = (precio) => {
        return new Intl.NumberFormat('es-BO', {
            style: 'currency',
            currency: 'BOB'
        }).format(precio);
    };

    const formatCantidad = (cantidad, unidad) => {
        return `${cantidad} ${unidad}`;
    };

    return (
        <div style={{
            padding: window.innerWidth > 768 ? '10px' : '5px',
            position: 'relative',
            zIndex: 50,
            background: '#fff',
            minHeight: '400px',
            width: window.innerWidth > 1024 ? 'calc(100vw - 340px)' :
                   window.innerWidth > 768 ? 'calc(100vw - 280px)' :
                   'calc(100vw - 140px)',
            marginLeft: window.innerWidth > 1024 ? '300px' :
                       window.innerWidth > 768 ? '240px' :
                       '100px',
            overflow: 'visible',
            marginRight: '40px',
            marginTop: '0px',
            pointerEvents: 'auto'
        }}>
            <div style={{
                overflowX: 'auto',
                overflowY: 'visible',
                width: '100%',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                borderRadius: '8px',
                background: '#fff',
                position: 'relative',
                zIndex: 51
            }}>
                <table
                    className="ui celled striped table table-insumos"
                    style={{
                        width: '100%',
                        minWidth: '1000px',
                        display: 'table',
                        tableLayout: 'fixed',
                        visibility: 'visible',
                        opacity: 1,
                        position: 'relative',
                        zIndex: 52,
                        borderCollapse: 'collapse',
                        pointerEvents: 'auto'
                    }}
                >
                    <thead style={{ display: 'table-header-group' }}>
                        <tr style={{ display: 'table-row' }}>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '25%', minWidth: '200px' }}>Nombre</th>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '20%', minWidth: '150px' }}>Descripción</th>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '15%', minWidth: '120px', textAlign: 'center' }}>Cantidad</th>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '15%', minWidth: '120px', textAlign: 'center' }}>Precio</th>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '25%', minWidth: '200px', textAlign: 'center' }}>Acciones</th>
                        </tr>
                    </thead>

                    <tbody style={{ display: 'table-row-group' }}>
                        {map(insumos, (insumo, index) => {
                            console.log('Rendering insumo row:', insumo);
                            return (
                                <tr
                                    key={insumo.id || index}
                                    style={{
                                        display: 'table-row',
                                        minHeight: '60px',
                                        borderBottom: '1px solid #e9ecef',
                                        visibility: 'visible'
                                    }}
                                >
                                    <td style={{
                                        display: 'table-cell',
                                        padding: '12px',
                                        backgroundColor: '#fff',
                                        color: '#333',
                                        border: '1px solid #e9ecef',
                                        width: '25%',
                                        minWidth: '200px',
                                        wordBreak: 'break-word'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Icon name='box' color='blue' />
                                            <div>
                                                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                                                    {insumo.nombre}
                                                </div>
                                                <div style={{ fontSize: '12px', color: '#666' }}>
                                                    {insumo.categoria && (
                                                        <Label size='mini' color='blue'>
                                                            {insumo.categoria}
                                                        </Label>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    <td style={{
                                        display: 'table-cell',
                                        padding: '12px',
                                        backgroundColor: '#fff',
                                        border: '1px solid #e9ecef',
                                        width: '20%',
                                        minWidth: '150px',
                                        wordBreak: 'break-word'
                                    }}>
                                        <div style={{ fontSize: '13px', color: '#555' }}>
                                            {insumo.descripcion || 'Sin descripción'}
                                        </div>
                                    </td>

                                    <td style={{
                                        display: 'table-cell',
                                        padding: '12px',
                                        backgroundColor: '#fff',
                                        border: '1px solid #e9ecef',
                                        width: '15%',
                                        minWidth: '120px',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                            <Icon 
                                                name={getStockIcon(insumo)} 
                                                color={getStockColor(insumo)}
                                                size='small'
                                            />
                                            <div>
                                                <div style={{ fontWeight: 'bold', fontSize: '13px' }}>
                                                    {formatCantidad(insumo.cantidad, insumo.unidad_medida)}
                                                </div>
                                                {insumo.stock_bajo && (
                                                    <Label size='mini' color='red'>
                                                        Stock bajo
                                                    </Label>
                                                )}
                                            </div>
                                        </div>
                                    </td>

                                    <td style={{
                                        display: 'table-cell',
                                        padding: '12px',
                                        backgroundColor: '#fff',
                                        border: '1px solid #e9ecef',
                                        width: '15%',
                                        minWidth: '120px',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#28a745' }}>
                                            {formatPrecio(insumo.precio)}
                                        </div>
                                        {insumo.valor_total && (
                                            <div style={{ fontSize: '11px', color: '#666' }}>
                                                Total: {formatPrecio(insumo.valor_total)}
                                            </div>
                                        )}
                                    </td>

                                    <td style={{
                                        display: 'table-cell',
                                        padding: '12px',
                                        backgroundColor: '#fff',
                                        border: '1px solid #e9ecef',
                                        width: '25%',
                                        minWidth: '200px',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                            <Button
                                                icon='edit'
                                                color='blue'
                                                size='mini'
                                                onClick={() => onEdit(insumo)}
                                                title='Editar insumo'
                                            />
                                            <Button
                                                icon='trash'
                                                color='red'
                                                size='mini'
                                                onClick={() => onDelete(insumo)}
                                                title='Eliminar insumo'
                                            />
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

