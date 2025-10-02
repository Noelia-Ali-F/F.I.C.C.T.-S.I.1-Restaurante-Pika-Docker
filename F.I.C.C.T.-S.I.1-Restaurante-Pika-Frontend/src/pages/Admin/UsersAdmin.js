import React, {useState, useEffect} from 'react';
import {Loader, Button, Icon, Message} from 'semantic-ui-react';
import {HeaderPage, TableUsers, AddEditUserForm} from '../../components/Admin';
import {ModalBasic} from '../../components/Common';
import {useUser} from '../../hooks';
import {forgotPasswordApi} from '../../api/user';
import {toast} from 'react-toastify';

export function UsersAdmin() {
  const [showModal, setShowModal] = useState(false);
  const [titleModal, setTitleModal] = useState(null);
  const [contentModal, setContentModal] = useState(null);
  const [refetch, setRefetch] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [userToReset, setUserToReset] = useState(null);
  const [isResetting, setIsResetting] = useState(false);
  const {loading, users, getUsers, deleteUser} = useUser();

  useEffect(() => {
    console.log('UsersAdmin useEffect triggered, refetch:', refetch);
    getUsers();
  }, [refetch]);

  console.log('UsersAdmin render - loading:', loading, 'users:', users);

  const openCloseModal = () => setShowModal((prev) => !prev);
  const onRefetch = () => setRefetch((prev) => !prev);

  const addUser = () => {
    setTitleModal('Nuevo usuario');
    setContentModal(<AddEditUserForm onClose={openCloseModal} onRefetch={async () => await getUsers()}/>);
    openCloseModal();

  };

  const updateUser = (data) => {
    setTitleModal('Actualizar usuario');
    setContentModal(<AddEditUserForm onClose={openCloseModal} onRefetch={async () => await getUsers()} user={data}/>);
    openCloseModal();

  };

  const onDeleteUser = (data) => {
    console.log('onDeleteUser called with data:', data);
    setUserToDelete(data);
    setShowDeleteModal(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      console.log('Attempting to delete user with ID:', userToDelete.id);
      await deleteUser(userToDelete.id);
      console.log('User deleted successfully');
      setShowDeleteModal(false);
      setUserToDelete(null);
      // Forzar recarga inmediata de usuarios
      await getUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Error al eliminar el usuario: ' + error.message);
    }
  };

  const cancelDeleteUser = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const onResetPassword = (user) => {
    console.log('onResetPassword called with user:', user);
    setUserToReset(user);
    setShowResetModal(true);
  };

  const confirmResetPassword = async () => {
    if (!userToReset) return;

    setIsResetting(true);
    try {
      console.log('Attempting to reset password for user:', userToReset.email);
      await forgotPasswordApi(userToReset.email);
      toast.success(`Se ha enviado un email de restablecimiento a ${userToReset.email}`);
      setShowResetModal(false);
      setUserToReset(null);
    } catch (error) {
      console.error('Error resetting password:', error);
      toast.error('Error al enviar email de restablecimiento: ' + error.message);
    } finally {
      setIsResetting(false);
    }
  };

  const cancelResetPassword = () => {
    setShowResetModal(false);
    setUserToReset(null);
  };

  return (
    <>
      <HeaderPage 
        title="Usuarios" 
        btnTitle="Nuevo usuario" 
        btnClick={addUser}
      />

      {loading ? (
        <Loader active inline="centered">
          Cargando...
        </Loader>
      ) : (
        <TableUsers users={users} updateUser={updateUser} onDeleteUser={onDeleteUser} onResetPassword={onResetPassword}/>
      )}
      <ModalBasic
        show={showModal}
        onClose={openCloseModal}
        title={titleModal}
        children={contentModal}
      />

      {/* Modal de confirmación para eliminar */}
      <ModalBasic
        show={showDeleteModal}
        onClose={cancelDeleteUser}
        title="Confirmar eliminación"
        children={
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <p style={{ fontSize: '16px', marginBottom: '20px' }}>
              ¿Estás seguro de que deseas eliminar el usuario <strong>{userToDelete?.email}</strong>?
            </p>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '30px' }}>
              Esta acción no se puede deshacer.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                onClick={cancelDeleteUser}
                style={{
                  padding: '10px 20px',
                  border: '1px solid #ccc',
                  background: '#fff',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Cancelar
              </button>
              <button
                onClick={confirmDeleteUser}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  background: '#dc3545',
                  color: '#fff',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Eliminar
              </button>
            </div>
          </div>
        }
      />

      {/* Modal de confirmación para restablecer contraseña */}
      <ModalBasic
        show={showResetModal}
        onClose={cancelResetPassword}
        title="🔑 Restablecer Contraseña"
        children={
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Message info>
              <Message.Header>¿Enviar email de restablecimiento?</Message.Header>
              <p>Se enviará un email con una contraseña temporal a:</p>
              <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#2185d0' }}>
                {userToReset?.email}
              </p>
            </Message>

            <Message warning>
              <Message.Header>⚠️ Información importante:</Message.Header>
              <Message.List>
                <Message.Item>La contraseña temporal expira en 30 minutos</Message.Item>
                <Message.Item>Solo puede usarse una vez</Message.Item>
                <Message.Item>Se eliminarán los bloqueos de login existentes</Message.Item>
              </Message.List>
            </Message>

            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '25px' }}>
              <Button
                onClick={cancelResetPassword}
                disabled={isResetting}
                basic
              >
                <Icon name='cancel' />
                Cancelar
              </Button>
              <Button
                primary
                onClick={confirmResetPassword}
                loading={isResetting}
                disabled={isResetting}
              >
                <Icon name='mail' />
                Enviar Email
              </Button>
            </div>
          </div>
        }
      />
    </>
  );
}
