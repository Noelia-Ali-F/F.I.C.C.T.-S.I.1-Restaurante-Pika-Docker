import React, {useState, useEffect} from 'react';
import {Loader} from 'semantic-ui-react';
import {HeaderPage, TableUsers, AddEditUserForm} from '../../components/Admin';
import {ModalBasic} from '../../components/Common';
import {useUser} from '../../hooks';

export function UsersAdmin() {
  const [showModal, setShowModal] = useState(false);
  const [titleModal, setTitleModal] = useState(null);
  const [contentModal, setContentModal] = useState(null);
  const [refetch, setRefetch] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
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
    setContentModal(<AddEditUserForm onClose={openCloseModal} onRefetch={onRefetch}/>);
    openCloseModal();
    
  };

  const updateUser = (data) => {
    setTitleModal('Actualizar usuario');
    setContentModal(<AddEditUserForm onClose={openCloseModal} onRefetch={onRefetch} user={data}/>);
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
      onRefetch();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Error al eliminar el usuario: ' + error.message);
    }
  };

  const cancelDeleteUser = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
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
        <TableUsers users={users} updateUser={updateUser} onDeleteUser={onDeleteUser}/>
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
    </>
  );
}
