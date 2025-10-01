import React, { useState } from 'react';
import { Button, Form, Message } from "semantic-ui-react";
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {toast} from 'react-toastify';
import {loginApi} from '../../../api/user';
import {useAuth} from '../../../hooks';
import { useNavigate } from 'react-router-dom';

import './LoginForm.scss';

export function LoginForm() {
  const {login} = useAuth();
  const navigate = useNavigate();
  const [lockoutInfo, setLockoutInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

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

