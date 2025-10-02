import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Container, Segment, Form, Button, Message, Header, Icon, Divider, Progress } from 'semantic-ui-react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { validateResetTokenApi, resetPasswordApi } from '../../../api/user';

import './ResetPassword.scss';

export function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [tokenInfo, setTokenInfo] = useState(null);
  const [isValidating, setIsValidating] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1: validating, 2: form, 3: success

  const formik = useFormik({
    initialValues: {
      temporaryPassword: '',
      newPassword: '',
      confirmPassword: ''
    },
    validationSchema: Yup.object({
      temporaryPassword: Yup.string()
        .required('La contraseña temporal es requerida'),
      newPassword: Yup.string()
        .min(8, 'La contraseña debe tener al menos 8 caracteres')
        .required('La nueva contraseña es requerida'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('newPassword'), null], 'Las contraseñas deben coincidir')
        .required('Confirma la nueva contraseña')
    }),
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        await resetPasswordApi(
          token,
          values.temporaryPassword,
          values.newPassword,
          values.confirmPassword
        );

        setStep(3);
        toast.success('¡Contraseña restablecida exitosamente!');

        // Redirigir al login después de 3 segundos
        setTimeout(() => {
          window.location.href = 'http://35.225.250.79:3000/admin/login';
        }, 3000);

      } catch (error) {
        toast.error(error.message);
      } finally {
        setIsSubmitting(false);
      }
    }
  });

  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        toast.error('Token de restablecimiento no válido');
        navigate('/admin/login');
        return;
      }

      try {
        const result = await validateResetTokenApi(token);
        setTokenInfo(result);
        setStep(2);
      } catch (error) {
        toast.error('Token expirado o inválido');
        navigate('/admin/login');
      } finally {
        setIsValidating(false);
      }
    };

    validateToken();
  }, [token, navigate]);

  if (isValidating || step === 1) {
    return (
      <Container>
        <div style={{ textAlign: 'center', paddingTop: '100px' }}>
          <Segment loading style={{ minHeight: '200px' }}>
            <Header as="h2">
              <Icon name="key" />
              Validando token de restablecimiento...
            </Header>
          </Segment>
        </div>
      </Container>
    );
  }

  if (step === 3) {
    return (
      <Container>
        <div style={{ textAlign: 'center', paddingTop: '100px' }}>
          <Segment>
            <Header as="h2" color="green">
              <Icon name="check circle" />
              ¡Contraseña Restablecida!
            </Header>
            <p>Tu contraseña ha sido cambiada exitosamente.</p>
            <p>Serás redirigido al login en unos segundos...</p>
            <Progress percent={100} color="green" />
            <Button
              primary
              onClick={() => window.location.href = 'http://35.225.250.79:3000/admin/login'}
              style={{ marginTop: '20px' }}
            >
              Ir al Login Ahora
            </Button>
          </Segment>
        </div>
      </Container>
    );
  }

  return (
    <Container className="reset-password-container">
      <div className="reset-password-wrapper">
        <Segment raised className="reset-password-form">
          <Header as="h2" textAlign="center" color="blue">
            <Icon name="lock" />
            Restablecer Contraseña
          </Header>

          <Divider />

          <Message info>
            <Message.Header>Instrucciones:</Message.Header>
            <Message.List>
              <Message.Item>1. Ingresa la contraseña temporal que recibiste por email</Message.Item>
              <Message.Item>2. Establece tu nueva contraseña (mínimo 8 caracteres)</Message.Item>
              <Message.Item>3. Confirma tu nueva contraseña</Message.Item>
            </Message.List>
          </Message>

          <Message attached="top" color="teal">
            <Icon name="mail" />
            Restableciendo contraseña para: <strong>{tokenInfo?.email}</strong>
          </Message>

          <Form className="attached fluid segment" onSubmit={formik.handleSubmit}>
            <Form.Input
              fluid
              icon="key"
              iconPosition="left"
              placeholder="Contraseña temporal del email"
              name="temporaryPassword"
              type="password"
              value={formik.values.temporaryPassword}
              onChange={formik.handleChange}
              error={formik.touched.temporaryPassword && formik.errors.temporaryPassword}
              disabled={isSubmitting}
            />

            <Divider horizontal>Nueva Contraseña</Divider>

            <Form.Input
              fluid
              icon="lock"
              iconPosition="left"
              placeholder="Nueva contraseña (mínimo 8 caracteres)"
              name="newPassword"
              type="password"
              value={formik.values.newPassword}
              onChange={formik.handleChange}
              error={formik.touched.newPassword && formik.errors.newPassword}
              disabled={isSubmitting}
            />

            <Form.Input
              fluid
              icon="lock"
              iconPosition="left"
              placeholder="Confirmar nueva contraseña"
              name="confirmPassword"
              type="password"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              error={formik.touched.confirmPassword && formik.errors.confirmPassword}
              disabled={isSubmitting}
            />

            <Button
              primary
              fluid
              size="large"
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              <Icon name="check" />
              Restablecer Contraseña
            </Button>
          </Form>

          <Message attached="bottom" warning>
            <Icon name="warning" />
            La contraseña temporal expira en 30 minutos y solo puede usarse una vez.
          </Message>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <Button
              basic
              onClick={() => navigate('/admin/login')}
              disabled={isSubmitting}
            >
              Volver al Login
            </Button>
          </div>
        </Segment>
      </div>
    </Container>
  );
}