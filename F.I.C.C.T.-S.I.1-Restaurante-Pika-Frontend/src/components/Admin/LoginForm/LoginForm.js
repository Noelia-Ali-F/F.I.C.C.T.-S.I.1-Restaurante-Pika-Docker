import React, { useState } from 'react';
import { Button, Form, Message, Modal, Input } from "semantic-ui-react";
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {toast} from 'react-toastify';
import {loginApi, forgotPasswordApi} from '../../../api/user';
import {useAuth} from '../../../hooks';
import { useNavigate } from 'react-router-dom';

import './LoginForm.scss';

export function LoginForm() {
  const {login} = useAuth();
  const navigate = useNavigate();
  const [lockoutInfo, setLockoutInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const formik = useFormik({
    initialValues: initialValues(),
    validationSchema: Yup.object(validationSchema()),

    onSubmit: async (formValue) => {
      setIsLoading(true);
      setLockoutInfo(null);

      try {
        const response = await loginApi(formValue)
        const {access} = response;
        await login(access);
        toast.success('¡Bienvenido al panel PIKA!');
        navigate('/admin');

      } catch (error) {
        if (error.isLocked) {
          // Cuenta bloqueada
          setLockoutInfo({
            isLocked: true,
            message: error.message,
            lockedUntil: error.lockedUntil
          });
          toast.error(error.message);
        } else if (error.attemptsRemaining !== undefined) {
          // Intentos fallidos con contador
          setLockoutInfo({
            isLocked: false,
            attemptsRemaining: error.attemptsRemaining,
            message: error.message
          });

          if (error.attemptsRemaining === 0) {
            toast.error(error.message);
          } else {
            toast.warning(error.message);
          }
        } else {
          // Error genérico
          toast.error(error.message);
        }
      } finally {
        setIsLoading(false);
      }

    },
  });

  const handleForgotPassword = async () => {
    if (!forgotEmail) {
      toast.error('Por favor ingresa tu email');
      return;
    }

    setIsResetting(true);
    try {
      await forgotPasswordApi(forgotEmail);
      toast.success('Se ha enviado un email con las instrucciones para restablecer tu contraseña');
      setShowForgotModal(false);
      setForgotEmail('');
    } catch (error) {
      toast.error(error.message || 'Error al enviar el email');
    } finally {
      setIsResetting(false);
    }
  };


  return (
    <Form className="login-form-admin" onSubmit={formik.handleSubmit}>
      {lockoutInfo && (
        <Message
          negative={lockoutInfo.isLocked}
          warning={!lockoutInfo.isLocked && lockoutInfo.attemptsRemaining <= 2}
          info={!lockoutInfo.isLocked && lockoutInfo.attemptsRemaining > 2}
        >
          <Message.Header>
            {lockoutInfo.isLocked ? '🔒 Cuenta Bloqueada' : '⚠️ Credenciales Incorrectas'}
          </Message.Header>
          <p>{lockoutInfo.message}</p>
          {!lockoutInfo.isLocked && lockoutInfo.attemptsRemaining > 0 && (
            <p>
              <strong>Intentos restantes: {lockoutInfo.attemptsRemaining}</strong>
            </p>
          )}
          {lockoutInfo.isLocked && (
            <p>
              <small>Por seguridad, la cuenta se ha bloqueado temporalmente. Inténtalo más tarde.</small>
            </p>
          )}
        </Message>
      )}

      <Form.Input
        name="email"
        placeholder="Correo electrónico"
        value={formik.values.email}
        onChange={formik.handleChange}
        error={formik.errors.email}
        disabled={lockoutInfo?.isLocked || isLoading}
      />
      <Form.Input
        name="password"
        type="password"
        placeholder="Contraseña"
        value={formik.values.password}
        onChange={formik.handleChange}
        error={formik.errors.password}
        disabled={lockoutInfo?.isLocked || isLoading}
      />
      <Button
        type="submit"
        content={isLoading ? "Verificando..." : "Iniciar sesión"}
        primary
        fluid
        loading={isLoading}
        disabled={lockoutInfo?.isLocked || isLoading}
      />

      <div style={{ textAlign: 'center', marginTop: '15px' }}>
        <Button
          type="button"
          content="¿Olvidaste tu contraseña?"
          basic
          size="small"
          onClick={() => {
            setShowForgotModal(true);
            setForgotEmail(formik.values.email);
          }}
          disabled={isLoading}
        />
      </div>

      {/* Modal para recuperar contraseña */}
      <Modal
        open={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        size="tiny"
      >
        <Modal.Header>🔑 Recuperar Contraseña</Modal.Header>
        <Modal.Content>
          <p>Ingresa tu email para recibir las instrucciones de restablecimiento:</p>
          <Input
            fluid
            placeholder="tu-email@ejemplo.com"
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            disabled={isResetting}
            type="email"
          />
        </Modal.Content>
        <Modal.Actions>
          <Button
            onClick={() => setShowForgotModal(false)}
            disabled={isResetting}
          >
            Cancelar
          </Button>
          <Button
            primary
            onClick={handleForgotPassword}
            loading={isResetting}
            disabled={isResetting || !forgotEmail}
          >
            Enviar Email
          </Button>
        </Modal.Actions>
      </Modal>
    </Form>
  );
}

function initialValues() {
  return {
    email: '',
    password: ''
  };
}

function validationSchema() {
  return {
    email: Yup.string().email(true).required(true),
    password: Yup.string().required(true)
  };
}

