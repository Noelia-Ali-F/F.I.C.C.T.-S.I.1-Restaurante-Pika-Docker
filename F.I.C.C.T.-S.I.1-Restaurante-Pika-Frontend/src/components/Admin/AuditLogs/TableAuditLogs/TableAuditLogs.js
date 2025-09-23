import React from 'react';
import {Icon} from 'semantic-ui-react';
import {map} from 'lodash';
import {formatDateBolivia} from '../../../../utils/dateUtils';
import './TableAuditLogs.scss';

export function TableAuditLogs(props) {
    const {auditLogs} = props;

    console.log('TableAuditLogs props:', { auditLogs });

    if (!auditLogs || auditLogs.length === 0) {
        return (
            <div style={{
                padding: '40px',
                textAlign: 'center',
                background: '#fff',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                margin: '20px'
            }}>
                <Icon name='clipboard outline' size='huge' color='grey' />
                <h3 style={{ color: '#666', marginTop: '20px' }}>
                    {auditLogs === null ? 'Cargando registros de auditoría...' : 'No hay registros de auditoría disponibles'}
                </h3>
                <p style={{ color: '#999' }}>
                    Los registros de actividad del sistema aparecerán aquí
                </p>
            </div>
        );
    }

    const getActionColor = (action) => {
        switch (action) {
            case 'LOGIN': return '#007bff';
            case 'LOGOUT': return '#6c757d';
            case 'CREATE_PRODUCT':
            case 'CREATE_ORDER':
            case 'CREATE_USER':
            case 'CREATE_CATEGORY': return '#28a745';
            case 'UPDATE_ORDER':
            case 'UPDATE_PRODUCT':
            case 'UPDATE_USER':
            case 'UPDATE_CATEGORY': return '#fd7e14';
            case 'DELETE_USER':
            case 'DELETE_PRODUCT':
            case 'DELETE_ORDER':
            case 'DELETE_CATEGORY': return '#dc3545';
            case 'VIEW_ORDERS':
            case 'VIEW_USERS':
            case 'EXPORT_REPORT': return '#17a2b8';
            default: return '#6c757d';
        }
    };

    const getActionIcon = (action) => {
        switch (action) {
            case 'LOGIN': return 'sign in';
            case 'LOGOUT': return 'sign out';
            case 'CREATE_PRODUCT':
            case 'CREATE_ORDER':
            case 'CREATE_USER':
            case 'CREATE_CATEGORY': return 'plus';
            case 'UPDATE_ORDER':
            case 'UPDATE_PRODUCT':
            case 'UPDATE_USER':
            case 'UPDATE_CATEGORY': return 'edit';
            case 'DELETE_USER':
            case 'DELETE_PRODUCT':
            case 'DELETE_ORDER':
            case 'DELETE_CATEGORY': return 'trash';
            case 'VIEW_ORDERS':
            case 'VIEW_USERS': return 'eye';
            case 'EXPORT_REPORT': return 'download';
            default: return 'info';
        }
    };

    // Removemos la función formatDate local y usamos la de utils

    const getActionDisplayName = (action) => {
        const actionNames = {
            'LOGIN': 'Inicio de Sesión',
            'LOGOUT': 'Cierre de Sesión',
            'CREATE_USER': 'Crear Usuario',
            'UPDATE_USER': 'Actualizar Usuario',
            'DELETE_USER': 'Eliminar Usuario',
            'CREATE_PRODUCT': 'Crear Producto',
            'UPDATE_PRODUCT': 'Actualizar Producto',
            'DELETE_PRODUCT': 'Eliminar Producto',
            'CREATE_ORDER': 'Crear Pedido',
            'UPDATE_ORDER': 'Actualizar Pedido',
            'DELETE_ORDER': 'Eliminar Pedido',
            'VIEW_ORDERS': 'Ver Pedidos',
            'VIEW_USERS': 'Ver Usuarios',
            'EXPORT_REPORT': 'Exportar Reporte',
            'CREATE_CATEGORY': 'Crear Categoría',
            'UPDATE_CATEGORY': 'Actualizar Categoría',
            'DELETE_CATEGORY': 'Eliminar Categoría'
        };
        return actionNames[action] || action;
    };

    return (
        <div style={{
            padding: window.innerWidth > 768 ? '10px' : '5px',
            position: 'relative',
            zIndex: 50, // Z-index menor que los filtros
            background: '#fff',
            minHeight: '400px',
            width: window.innerWidth > 1024 ? 'calc(100vw - 340px)' : // Mismo ancho que filtros
                   window.innerWidth > 768 ? 'calc(100vw - 280px)' :
                   'calc(100vw - 140px)',
            marginLeft: window.innerWidth > 1024 ? '300px' : // Mismo margen que filtros
                       window.innerWidth > 768 ? '240px' :
                       '100px',
            overflow: 'visible',
            marginRight: '40px', // Mismo margen derecho que filtros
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
                zIndex: 51 // Z-index menor que los filtros
            }}>
                <table
                    className="ui celled striped table table-audit-logs"
                    style={{
                        width: '100%',
                        minWidth: '900px',
                        display: 'table',
                        tableLayout: 'fixed',
                        visibility: 'visible',
                        opacity: 1,
                        position: 'relative',
                        zIndex: 52, // Z-index menor que los filtros
                        borderCollapse: 'collapse',
                        pointerEvents: 'auto'
                    }}
                >
                    <thead style={{ display: 'table-header-group' }}>
                        <tr style={{ display: 'table-row' }}>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '25%', minWidth: '150px' }}>Usuario</th>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '20%', minWidth: '120px', textAlign: 'center' }}>Acción</th>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '15%', minWidth: '100px', textAlign: 'center' }}>IP</th>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '25%', minWidth: '180px' }}>Fecha y Hora</th>
                            <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '15%', minWidth: '100px', textAlign: 'center' }}>Detalles</th>
                        </tr>
                    </thead>

                    <tbody style={{ display: 'table-row-group' }}>
                        {map(auditLogs, (log, index) => {
                            console.log('Rendering audit log row:', log);
                            return (
                                <tr
                                    key={log.id || index}
                                    style={{
                                        display: 'table-row',
                                        minHeight: '50px',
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
                                        minWidth: '150px',
                                        wordBreak: 'break-word'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Icon name='user circle' color='blue' />
                                            {log.usuario || log.user?.email || 'Usuario desconocido'}
                                        </div>
                                    </td>

                                    <td style={{
                                        display: 'table-cell',
                                        padding: '12px',
                                        backgroundColor: '#fff',
                                        border: '1px solid #e9ecef',
                                        width: '20%',
                                        minWidth: '120px',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '6px 12px',
                                            borderRadius: '20px',
                                            background: getActionColor(log.accion || log.action),
                                            color: '#fff',
                                            fontSize: '11px',
                                            fontWeight: '500',
                                            maxWidth: '100%',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            <Icon name={getActionIcon(log.accion || log.action)} />
                                            {getActionDisplayName(log.accion || log.action)}
                                        </div>
                                    </td>

                                    <td style={{
                                        display: 'table-cell',
                                        padding: '12px',
                                        backgroundColor: '#fff',
                                        border: '1px solid #e9ecef',
                                        width: '15%',
                                        minWidth: '100px',
                                        textAlign: 'center'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                            <Icon name='globe' color='green' />
                                            <span style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                                                {log.ip_address || 'N/A'}
                                            </span>
                                        </div>
                                    </td>

                                    <td style={{
                                        display: 'table-cell',
                                        padding: '12px',
                                        backgroundColor: '#fff',
                                        color: '#333',
                                        border: '1px solid #e9ecef',
                                        width: '25%',
                                        minWidth: '180px'
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Icon name='clock outline' color='orange' />
                                            <span style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                                                {(() => {
                                                    const rawDate = log.fecha || log.timestamp;
                                                    console.log('CALLING formatDateBolivia with:', rawDate);
                                                    const result = formatDateBolivia(rawDate);
                                                    console.log('formatDateBolivia result:', result);
                                                    return result;
                                                })()}
                                            </span>
                                        </div>
                                    </td>

                                    <td style={{
                                        display: 'table-cell',
                                        padding: '12px',
                                        backgroundColor: '#fff',
                                        border: '1px solid #e9ecef',
                                        width: '15%',
                                        minWidth: '100px',
                                        textAlign: 'center'
                                    }}>
                                        {log.details && Object.keys(log.details).length > 0 ? (
                                            <Icon
                                                name='info circle'
                                                color='blue'
                                                style={{ cursor: 'pointer' }}
                                                title={JSON.stringify(log.details, null, 2)}
                                            />
                                        ) : (
                                            <span style={{ color: '#ccc' }}>-</span>
                                        )}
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