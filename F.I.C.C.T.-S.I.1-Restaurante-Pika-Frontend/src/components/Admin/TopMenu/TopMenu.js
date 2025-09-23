import React from 'react';
import {Icon, Menu, Dropdown} from 'semantic-ui-react';
import { useAuth } from '../../../hooks';
import './topMenu.scss';

export function TopMenu() {
    const {auth, logout} = useAuth();

    const renderName = () => {
        if (auth.me?.first_name && auth.me?.last_name) {
            return `${auth.me.first_name} ${auth.me.last_name}`;
        }
        return auth.me?.email;
    }

  return (
    <Menu fixed='top' className='top-menu-admin'>
        <Menu.Item className='top-menu-admin__logo'>
            <div className="logo-section">
                <div className="logo-icon">P</div>
                <div className="logo-text">
                    <div className="brand-name">PIKA</div>
                    <div className="brand-subtitle">Admin Panel</div>
                </div>
            </div>
        </Menu.Item>

        <Menu.Menu position='right'>
            <Menu.Item className="welcome-message">
                <Icon name='user circle' />
                Hola, {renderName()}
            </Menu.Item>
            <Dropdown
                item
                trigger={<Icon name='setting' size='large' />}
                className="settings-dropdown"
                style={{ zIndex: 2000 }}
            >
                <Dropdown.Menu>
                    <Dropdown.Item>
                        <Icon name='user circle' />
                        Mi Perfil
                    </Dropdown.Item>
                    <Dropdown.Item>
                        <Icon name='setting' />
                        Configuración
                    </Dropdown.Item>
                    <Dropdown.Divider />
                    <Dropdown.Item onClick={logout}>
                        <Icon name='sign-out' />
                        Cerrar sesión
                    </Dropdown.Item>
                </Dropdown.Menu>
            </Dropdown>
        </Menu.Menu>
    </Menu>
  );
}
