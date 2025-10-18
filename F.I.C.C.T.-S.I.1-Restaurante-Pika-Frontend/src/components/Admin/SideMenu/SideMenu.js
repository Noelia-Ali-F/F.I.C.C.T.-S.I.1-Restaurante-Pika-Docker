import React from 'react';
import {Menu, Icon} from 'semantic-ui-react';
import { Link, useLocation } from 'react-router-dom';
import {useAuth} from '../../../hooks';
import './SideMenu.scss';

export function SideMenu(props) {
  const { children } = props;
  const {pathname} = useLocation();


  return (
    <div className='side-menu-admin'>
      <MenuLeft pathname={pathname}/>
      <div className='content'>{children}</div>
    </div>
  );
}


function MenuLeft(props){
    const {pathname} = props;
    const { auth } = useAuth();
    console.log(auth);
    return(
        <Menu fixed='left' borderless className='side' vertical>
            <Menu.Item as={Link} to={'/admin'} active={pathname === '/admin'}>
                <Icon name='dashboard'/>
                <span className="text">Dashboard</span>
            </Menu.Item>

            <Menu.Item as={Link} to={'/admin/orders'} active={pathname === '/admin/orders'}>
                <Icon name='shopping cart'/>
                <span className="text">Pedidos</span>
            </Menu.Item>

            <Menu.Item as={Link} to={'/admin/tables'} active={pathname === '/admin/tables'}>
                <Icon name='table'/>
                <span className="text">Mesas</span>
            </Menu.Item>

            <Menu.Item as={Link} to={'/admin/payments-history'} active={pathname === '/admin/payments-history'}>
                <Icon name='history'/>
                <span className="text">Historial de pagos</span>
            </Menu.Item>

            <Menu.Item as={Link} to={'/admin/categories'} active={pathname === '/admin/categories'}>
                <Icon name='folder'/>
                <span className="text">Categorias</span>
            </Menu.Item>

            <Menu.Item as={Link} to={'/admin/products'} active={pathname === '/admin/products'}>
                <Icon name='cart'/>
                <span className="text">Productos</span>
            </Menu.Item>

            <Menu.Item as={Link} to={'/admin/insumos'} active={pathname === '/admin/insumos'}>
                <Icon name='box'/>
                <span className="text">Insumos</span>
            </Menu.Item>

            <Menu.Item as={Link} to={'/admin/bitacora'} active={pathname === '/admin/bitacora'}>
                <Icon name='clipboard list'/>
                <span className="text">Bitácora</span>
            </Menu.Item>

            {auth.me?.is_staff && (
                <Menu.Item as={Link} to={'/admin/users'} active={pathname === '/admin/users'}>
                <Icon name='users'/>
                <span className="text">Usuarios</span>
            </Menu.Item>
            )}

        </Menu>


    );
}