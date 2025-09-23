import React from 'react';
import { Button, Form } from "semantic-ui-react";
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { registerApi } from '../../../api/user';
import { useNavigate } from 'react-router-dom';
import './RegisterForm.scss';

export function RegisterForm() {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: initialValues(),
    validationSchema: Yup.object(validationSchema()),

    onSubmit: async (formValue) => {
      try {
        await registerApi(formValue);
        toast.success('¡Registro exitoso! Ya puedes iniciar sesión');
        navigate('/admin/login');

      } catch (error) {
        toast.error(error.message || 'Error en el registro');
      }
    },
  });

  return (
    <Form className="register-form" onSubmit={formik.handleSubmit}>
      <Form.Input
        name="email"
        placeholder="Correo electrónico"
        value={formik.values.email}
        onChange={formik.handleChange}
        error={formik.errors.email}
        icon="mail"
        iconPosition="left"
      />
      <Form.Input
        name="password"
        type="password"
        placeholder="Contraseña"
        value={formik.values.password}
        onChange={formik.handleChange}
        error={formik.errors.password}
        icon="lock"
        iconPosition="left"
      />
      <Form.Input
        name="confirmPassword"
        type="password"
        placeholder="Confirmar contraseña"
        value={formik.values.confirmPassword}
        onChange={formik.handleChange}
        error={formik.errors.confirmPassword}
        icon="lock"
        iconPosition="left"
      />

      <Button type="submit" primary fluid size="large">
        Registrarse
      </Button>

      <div className="register-form__login-link">
        ¿Ya tienes cuenta?{' '}
        <span onClick={() => navigate('/admin/login')} className="link">
          Inicia sesión
        </span>
      </div>
    </Form>
  );
}

function initialValues() {
  return {
    email: '',
    password: '',
    confirmPassword: ''
  };
}

function validationSchema() {
  return {
    email: Yup.string()
      .email('Email inválido')
      .required('Email es requerido'),
    password: Yup.string()
      .min(6, 'La contraseña debe tener al menos 6 caracteres')
      .required('Contraseña es requerida'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Las contraseñas deben coincidir')
      .required('Confirma tu contraseña')
  };
}