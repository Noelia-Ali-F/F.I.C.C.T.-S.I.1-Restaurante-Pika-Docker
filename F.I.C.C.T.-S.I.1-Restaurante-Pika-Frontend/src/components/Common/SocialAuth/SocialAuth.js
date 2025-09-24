import React, { useEffect } from 'react';
import { Button, Divider } from 'semantic-ui-react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks';
import { googleAuthApi, facebookAuthApi } from '../../../api/user';
import './SocialAuth.scss';

export function SocialAuth({ isNewsletterMode = false }) {
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    // Cargar script de Google Identity Services
    const loadGoogleScript = () => {
      if (document.getElementById('google-identity-script')) return;

      const script = document.createElement('script');
      script.id = 'google-identity-script';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      document.head.appendChild(script);
    };

    // Cargar script de Facebook SDK
    const loadFacebookScript = () => {
      if (document.getElementById('facebook-jssdk')) return;

      window.fbAsyncInit = function() {
        window.FB.init({
          appId: process.env.REACT_APP_FACEBOOK_APP_ID,
          cookie: true,
          xfbml: true,
          version: 'v18.0'
        });
      };

      const script = document.createElement('script');
      script.id = 'facebook-jssdk';
      script.src = 'https://connect.facebook.net/es_ES/sdk.js';
      script.async = true;
      document.head.appendChild(script);
    };

    loadGoogleScript();
    loadFacebookScript();
  }, []);

  const handleGoogleLogin = async (credentialResponse) => {
    try {
      if (isNewsletterMode) {
        // En modo newsletter, crear suscripción directamente
        // TODO: Implementar API específica para newsletter con Google
        toast.info('Función de newsletter con Google próximamente disponible');
        return;
      }

      const response = await googleAuthApi(credentialResponse.credential);

      login(response.access_token);

      toast.success(
        response.created
          ? '¡Cuenta creada con Google exitosamente!'
          : '¡Inicio de sesión con Google exitoso!'
      );

      navigate('/admin');
    } catch (error) {
      toast.error(error.message || 'Error en autenticación con Google');
    }
  };

  const handleFacebookLogin = async (authResponse) => {
    try {
      if (isNewsletterMode) {
        // En modo newsletter, crear suscripción directamente
        // TODO: Implementar API específica para newsletter con Facebook
        toast.info('Función de newsletter con Facebook próximamente disponible');
        return;
      }

      const response = await facebookAuthApi(authResponse.accessToken);

      login(response.access_token);

      toast.success(
        response.created
          ? '¡Cuenta creada con Facebook exitosamente!'
          : '¡Inicio de sesión con Facebook exitoso!'
      );

      navigate('/admin');
    } catch (error) {
      toast.error(error.message || 'Error en autenticación con Facebook');
    }
  };

  const handleGoogleClick = () => {
    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
        callback: handleGoogleLogin,
      });

      window.google.accounts.id.prompt();
    } else {
      toast.error('Google no está disponible. Inténtalo de nuevo.');
    }
  };

  const handleFacebookClick = () => {
    if (window.FB) {
      window.FB.login((response) => {
        if (response.authResponse) {
          handleFacebookLogin(response.authResponse);
        } else {
          toast.error('No se pudo iniciar sesión con Facebook');
        }
      }, { scope: 'email' });
    } else {
      toast.error('Facebook no está disponible. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="social-auth">
      <Divider horizontal>
        {isNewsletterMode ? 'O suscríbete con' : 'O continúa con'}
      </Divider>

      <div className="social-auth__buttons">
        <Button
          className="social-auth__google"
          fluid
          size="large"
          onClick={handleGoogleClick}
        >
          <i className="google icon" />
          {isNewsletterMode ? 'Suscribirme con Google' : 'Continuar con Google'}
        </Button>

        <Button
          className="social-auth__facebook"
          fluid
          size="large"
          onClick={handleFacebookClick}
        >
          <i className="facebook icon" />
          {isNewsletterMode ? 'Suscribirme con Facebook' : 'Continuar con Facebook'}
        </Button>
      </div>
    </div>
  );
}