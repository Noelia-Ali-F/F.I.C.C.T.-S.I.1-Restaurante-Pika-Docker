import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Container, Header, Icon, Message, Button, Loader } from 'semantic-ui-react';
import { confirmNewsletterApi } from '../../api/user';

export function NewsletterConfirm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const confirmSubscription = async () => {
      const token = searchParams.get('token');

      if (!token) {
        setError('Token de confirmación no válido');
        setLoading(false);
        return;
      }

      try {
        const response = await confirmNewsletterApi(token);
        setResult(response);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    confirmSubscription();
  }, [searchParams]);

  if (loading) {
    return (
      <Container textAlign="center" style={{ marginTop: '4em' }}>
        <Loader active inline="centered" size="large">
          Confirmando tu suscripción...
        </Loader>
      </Container>
    );
  }

  return (
    <Container textAlign="center" style={{ marginTop: '4em' }}>
      {result ? (
        <div>
          <Icon name="check circle" color="green" size="huge" />
          <Header as="h1" color="green">
            ¡Suscripción Confirmada!
          </Header>
          <Message positive size="large">
            <Message.Header>¡Excelente!</Message.Header>
            <p>{result.message}</p>
            <p>
              Ahora recibirás en <strong>{result.email}</strong> nuestro
              menú del día y ofertas especiales.
            </p>
          </Message>
          <Button
            primary
            size="large"
            onClick={() => navigate('/')}
          >
            <Icon name="home" />
            Volver al Inicio
          </Button>
        </div>
      ) : (
        <div>
          <Icon name="times circle" color="red" size="huge" />
          <Header as="h1" color="red">
            Error en la Confirmación
          </Header>
          <Message negative size="large">
            <Message.Header>No pudimos confirmar tu suscripción</Message.Header>
            <p>{error}</p>
            <p>
              El enlace puede haber expirado o ser inválido.
              Intenta suscribirte nuevamente.
            </p>
          </Message>
          <Button.Group>
            <Button onClick={() => navigate('/register')}>
              <Icon name="mail" />
              Suscribirme Nuevamente
            </Button>
            <Button primary onClick={() => navigate('/')}>
              <Icon name="home" />
              Volver al Inicio
            </Button>
          </Button.Group>
        </div>
      )}
    </Container>
  );
}