import React from 'react';
import { Button, Form, Header, Icon, Message } from "semantic-ui-react";
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { subscribeNewsletterApi } from '../../../api/user';
import { useNavigate } from 'react-router-dom';
import { SocialAuth } from '../../Common';
import './RegisterForm.scss';

export function RegisterForm() {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: initialValues(),
    validationSchema: Yup.object(validationSchema()),

    onSubmit: async (formValue) => {
      try {
        const result = await subscribeNewsletterApi(formValue);
        toast.success(result.message || '¡Te hemos enviado un email de confirmación!');

        // Limpiar formulario
        formik.resetForm();

      } catch (error) {
        toast.error(error.message || 'Error en la suscripción');
      }
    },
  });

  return (
    <div className="register-form">
      <div className="register-form__header">
        <Header as="h2" textAlign="center" color="orange">
          <Icon name="food" />
          Suscríbete a nuestro Newsletter
        </Header>
        <Message info>
          <Message.Header>¡Recibe nuestro menú del día!</Message.Header>
          <p>
            Suscríbete para recibir diariamente nuestro menú especial,
            ofertas exclusivas y promociones directamente en tu email.
          </p>
        </Message>
      </div>

      {/* Autenticación Social */}
      <SocialAuth isNewsletterMode={true} />

      <Form onSubmit={formik.handleSubmit}>
        <Form.Input
          name="name"
          placeholder="Tu nombre (opcional)"
          value={formik.values.name}
          onChange={formik.handleChange}
          error={formik.errors.name}
          icon="user"
          iconPosition="left"
        />
        <Form.Input
          name="email"
          placeholder="Tu correo electrónico"
          value={formik.values.email}
          onChange={formik.handleChange}
          error={formik.errors.email}
          icon="mail"
          iconPosition="left"
        />

        <Button
          type="submit"
          primary
          fluid
          size="large"
          loading={formik.isSubmitting}
          disabled={formik.isSubmitting}
        >
          <Icon name="mail outline" />
          Newsletter - Solo Clientes
        </Button>

        <div className="register-form__info">
          <Message size="tiny">
            <Icon name="shield" />
            Tu email está seguro con nosotros. No enviamos spam y puedes
            cancelar tu suscripción en cualquier momento.
          </Message>
        </div>

        <div className="register-form__login-link">
          ¿Eres empleado del restaurante?{' '}
          <span onClick={() => navigate('/admin/login')} className="link">
            🔐 Acceso Personal
          </span>
        </div>
      </Form>
    </div>
  );
}

function initialValues() {
  return {
    name: '',
    email: ''
  };
}

function validationSchema() {
  return {
    name: Yup.string()
      .max(100, 'El nombre no puede exceder 100 caracteres'),
    email: Yup.string()
      .email('Email inválido')
      .required('Email es requerido')
  };
}