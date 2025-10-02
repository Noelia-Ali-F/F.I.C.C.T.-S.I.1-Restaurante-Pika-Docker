import React from 'react';
import {Table, Button, Icon} from 'semantic-ui-react';
import {map} from 'lodash';
import './TableUsers.scss';

export function TableUsers(props) {
    const {users, updateUser, onDeleteUser, onResetPassword} = props;

    console.log('TableUsers props:', { users, updateUser, onDeleteUser });
    console.log('users array details:', users?.map(u => ({ id: u.id, username: u.username, email: u.email })));

    if (!users || users.length === 0) {
        return (
            <Table className='table-users-admin'>
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell>Username</Table.HeaderCell>
                        <Table.HeaderCell>Email</Table.HeaderCell>
                        <Table.HeaderCell>Nombre</Table.HeaderCell>
                        <Table.HeaderCell>Apellido</Table.HeaderCell>
                        <Table.HeaderCell>Activo</Table.HeaderCell>
                        <Table.HeaderCell>Staff</Table.HeaderCell>
                        <Table.HeaderCell></Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.Cell colSpan="7" textAlign="center">
                            {users === null ? 'Cargando usuarios...' : 'No hay usuarios disponibles'}
                        </Table.Cell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );
    }

    return (
        <div style={{
            padding: window.innerWidth > 768 ? '20px' : '10px',
            position: 'relative',
            zIndex: 100, // Increased z-index to be above other elements
            background: '#fff',
            minHeight: '500px',
            width: window.innerWidth > 1024 ? 'calc(100vw - 300px)' : // Slightly less width
                   window.innerWidth > 768 ? 'calc(100vw - 240px)' :
                   'calc(100vw - 100px)',
            marginLeft: window.innerWidth > 1024 ? '280px' :
                       window.innerWidth > 768 ? '220px' :
                       '80px',
            overflow: 'visible', // Changed from 'auto' to 'visible'
            marginRight: '20px', // Add some right margin
            pointerEvents: 'auto' // Ensure pointer events work
        }}>
            <div style={{
                overflowX: 'auto',
                overflowY: 'visible',
                width: '100%',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                borderRadius: '8px',
                background: '#fff',
                position: 'relative',
                zIndex: 101 // Even higher z-index for the table container
            }}>
                <table
                    className="ui celled striped table table-users-admin"
                    style={{
                        width: '100%',
                        minWidth: '800px', // Minimum width for proper column display
                        display: 'table',
                        tableLayout: 'fixed', // Fixed layout for better control
                        visibility: 'visible',
                        opacity: 1,
                        position: 'relative',
                        zIndex: 102, // Highest z-index for the table
                        borderCollapse: 'collapse',
                        pointerEvents: 'auto' // Ensure table can receive clicks
                    }}
                >
                <thead style={{ display: 'table-header-group' }}>
                    <tr style={{ display: 'table-row' }}>
                        <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '12%', minWidth: '100px' }}>Username</th>
                        <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '20%', minWidth: '150px' }}>Email</th>
                        <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '15%', minWidth: '100px' }}>Nombre</th>
                        <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '15%', minWidth: '100px' }}>Apellido</th>
                        <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '10%', minWidth: '80px', textAlign: 'center' }}>Activo</th>
                        <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '10%', minWidth: '80px', textAlign: 'center' }}>Staff</th>
                        <th style={{ display: 'table-cell', padding: '12px', background: '#f8f9fa', color: '#333', width: '25%', minWidth: '180px', textAlign: 'center' }}>Acciones</th>
                    </tr>
                </thead>

                <tbody style={{ display: 'table-row-group' }}>
                    {map(users, (user, index) => {
                        console.log('Rendering user row:', user);
                        return (
                            <tr
                                key={user.id || index}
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
                                    width: '12%',
                                    minWidth: '100px',
                                    wordBreak: 'break-word'
                                }}>
                                    {user.username || 'Sin username'}
                                </td>
                                <td style={{
                                    display: 'table-cell',
                                    padding: '12px',
                                    backgroundColor: '#fff',
                                    color: '#333',
                                    border: '1px solid #e9ecef',
                                    width: '20%',
                                    minWidth: '150px',
                                    wordBreak: 'break-word'
                                }}>
                                    {user.email || 'Sin email'}
                                </td>
                                <td style={{
                                    display: 'table-cell',
                                    padding: '12px',
                                    backgroundColor: '#fff',
                                    color: '#333',
                                    border: '1px solid #e9ecef',
                                    width: '15%',
                                    minWidth: '100px',
                                    wordBreak: 'break-word'
                                }}>
                                    {user.first_name || 'Sin nombre'}
                                </td>
                                <td style={{
                                    display: 'table-cell',
                                    padding: '12px',
                                    backgroundColor: '#fff',
                                    color: '#333',
                                    border: '1px solid #e9ecef',
                                    width: '15%',
                                    minWidth: '100px',
                                    wordBreak: 'break-word'
                                }}>
                                    {user.last_name || 'Sin apellido'}
                                </td>
                                <td style={{
                                    display: 'table-cell',
                                    padding: '12px',
                                    backgroundColor: '#fff',
                                    textAlign: 'center',
                                    border: '1px solid #e9ecef',
                                    width: '10%',
                                    minWidth: '80px'
                                }}>
                                    {user.is_active ? (
                                        <Icon name='check' color='green' />
                                    ) : (
                                        <Icon name='close' color='red' />
                                    )}
                                </td>
                                <td style={{
                                    display: 'table-cell',
                                    padding: '12px',
                                    backgroundColor: '#fff',
                                    textAlign: 'center',
                                    border: '1px solid #e9ecef',
                                    width: '10%',
                                    minWidth: '80px'
                                }}>
                                    {user.is_staff ? (
                                        <Icon name='check' color='green' />
                                    ) : (
                                        <Icon name='close' color='red' />
                                    )}
                                </td>
                                <td style={{
                                    display: 'table-cell',
                                    padding: '12px',
                                    backgroundColor: '#fff',
                                    border: '1px solid #e9ecef',
                                    width: '25%',
                                    minWidth: '180px',
                                    position: 'relative',
                                    zIndex: 103
                                }}>
                                    {/* Verificar si es el usuario administrador del sistema */}
                                    {user.username === 'admin' && user.email === 'admin@restaurantepika.com' ? (
                                        <div style={{
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            padding: '8px',
                                            color: '#666',
                                            fontSize: '12px',
                                            fontStyle: 'italic'
                                        }}>
                                            <Icon name='lock' /> Usuario protegido
                                        </div>
                                    ) : (
                                        <div style={{
                                            display: 'flex',
                                            gap: '6px',
                                            justifyContent: 'center',
                                            position: 'relative',
                                            zIndex: 103,
                                            padding: '4px',
                                            flexWrap: 'wrap' // Allow wrapping on smaller screens
                                        }}>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    console.log('Edit button clicked for user:', user);
                                                    updateUser(user);
                                                }}
                                                style={{
                                                    padding: '6px 10px',
                                                    border: 'none',
                                                    background: '#007bff',
                                                    color: '#fff',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '11px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '3px',
                                                    position: 'relative',
                                                    zIndex: 104,
                                                    pointerEvents: 'auto',
                                                    minWidth: '60px',
                                                    justifyContent: 'center'
                                                }}
                                            >
                                                <Icon name='pencil' /> Editar
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    console.log('Reset password button clicked for user:', user);
                                                    onResetPassword && onResetPassword(user);
                                                }}
                                                style={{
                                                    padding: '6px 10px',
                                                    border: 'none',
                                                    background: '#ffc107',
                                                    color: '#000',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '11px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '3px',
                                                    position: 'relative',
                                                    zIndex: 104,
                                                    pointerEvents: 'auto',
                                                    minWidth: '65px',
                                                    justifyContent: 'center'
                                                }}
                                            >
                                                <Icon name='key' /> Reset
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    console.log('Delete button clicked for user:', user);
                                                    onDeleteUser(user);
                                                }}
                                                style={{
                                                    padding: '6px 10px',
                                                    border: '2px solid transparent',
                                                    background: '#dc3545',
                                                    color: '#fff',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '11px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '3px',
                                                    position: 'relative',
                                                    zIndex: 9999,
                                                    pointerEvents: 'auto',
                                                    minWidth: '60px',
                                                    justifyContent: 'center',
                                                    outline: 'none',
                                                    userSelect: 'none'
                                                }}
                                                onFocus={(e) => e.target.style.border = '2px solid #fff'}
                                                onBlur={(e) => e.target.style.border = '2px solid transparent'}
                                            >
                                                <Icon name='trash' /> Borrar
                                            </button>
                                        </div>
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

function Actions(props){
    const {user, updateUser, onDeleteUser} = props;
    return (
        <Table.Cell textAlign='right'>
            <Button icon onClick={() => updateUser(user)}>
                <Icon name='pencil' />
            </Button>
            <Button icon negative onClick={() => onDeleteUser(user)}>
                <Icon name='close' />
            </Button>
        </Table.Cell>
    );
}