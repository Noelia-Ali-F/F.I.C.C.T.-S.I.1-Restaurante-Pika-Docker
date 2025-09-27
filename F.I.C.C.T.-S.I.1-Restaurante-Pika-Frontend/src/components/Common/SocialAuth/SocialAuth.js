import React, { useEffect } from 'react';
import { Button, Divider } from 'semantic-ui-react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks';
import { googleAuthApi, facebookAuthApi, subscribeNewsletterApi } from '../../../api/user';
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
        // Decodificar el JWT de Google para obtener email y nombre
        const payload = JSON.parse(atob(credentialResponse.credential.split('.')[1]));

        // Suscribir al newsletter con datos de Google
        const newsletterData = {
          email: payload.email,
          name: payload.name || payload.given_name || ''
        };

        const result = await subscribeNewsletterApi(newsletterData);
        toast.success('¡Te has suscrito al newsletter con Google exitosamente! 📧');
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
        // Obtener datos del usuario de Facebook
        window.FB.api('/me', { fields: 'name,email' }, async (userData) => {
          if (userData.email) {
            const newsletterData = {
              email: userData.email,
              name: userData.name || ''
            };

            try {
              const result = await subscribeNewsletterApi(newsletterData);
              toast.success('¡Te has suscrito al newsletter con Facebook exitosamente! 📧');
            } catch (error) {
              toast.error(error.message || 'Error en la suscripción con Facebook');
            }
          } else {
            toast.error('No se pudo obtener el email de Facebook');
          }
        });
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
    const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

    if (!googleClientId || googleClientId === '') {
      toast.error('Google Client ID no configurado. Contacta al administrador.');
      console.error('REACT_APP_GOOGLE_CLIENT_ID no está configurado en las variables de entorno');
      return;
    }

    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleGoogleLogin,
      });

      window.google.accounts.id.prompt();
    } else {
      toast.error('Google no está disponible. Inténtalo de nuevo.');
    }
  };

  const handleFacebookClick = () => {
    // Facebook requiere HTTPS
    if (window.location.protocol !== 'https:') {
      toast.error('Facebook requiere HTTPS. Usa https:// en lugar de http://');
      return;
    }

    const facebookAppId = process.env.REACT_APP_FACEBOOK_APP_ID;

    if (!facebookAppId || facebookAppId === '') {
      toast.error('Facebook App ID no configurado. Contacta al administrador.');
      console.error('REACT_APP_FACEBOOK_APP_ID no está configurado en las variables de entorno');
      return;
    }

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