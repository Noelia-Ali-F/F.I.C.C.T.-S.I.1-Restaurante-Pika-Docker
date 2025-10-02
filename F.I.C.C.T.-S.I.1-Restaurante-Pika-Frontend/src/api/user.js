import {BASE_API, fetchWithTimeout, fetchWithRetry, fetchWithCache, clearCache, isChromeMobile, getMobileBrowserInfo} from '../utils/constants';

export async function registerApi(formValue) {
  try {
    const url = `${BASE_API}/api/users/`;
    const params = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formValue.email.split('@')[0], // Use email prefix as username
          email: formValue.email,
          password: formValue.password,
          is_active: true,
          is_staff: false
        }),
    };
    // Usar cache inteligente para optimizar rendimiento por plataforma
    const response = await fetchWithCache(url, params);

    if (response.status !== 201) {
        const error = await response.json();
        throw new Error(error.email?.[0] || error.username?.[0] || 'Error en el registro');
    }
    const result = await response.json();
    return result;

  } catch (error) {
    throw error;
  }
}

export async function loginApi(formValue) {
  try {
    const url = `${BASE_API}/api/auth/login/`;
    const params = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formValue),
    };
    // Usar cache inteligente para optimizar rendimiento por plataforma
    const response = await fetchWithCache(url, params);

    if (response.status === 423) {
        // Cuenta bloqueada
        const errorData = await response.json();
        const error = new Error(errorData.error);
        error.isLocked = true;
        error.attemptsRemaining = errorData.attempts_remaining || 0;
        error.lockedUntil = errorData.locked_until;
        throw error;
    }

    if (response.status === 401) {
        // Credenciales incorrectas con contador de intentos
        const errorData = await response.json();
        const error = new Error(errorData.error);
        error.attemptsRemaining = errorData.attempts_remaining;
        throw error;
    }

    if (response.status !== 200) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Usuario o contraseña incorrectos');
    }

    const result = await response.json();
    return result;

  } catch (error) {
    throw error;
  }
}

export async function getMeApi(token) {
  try {
    const url = `${BASE_API}/api/auth/me/`;
    const params = {
        
        headers: {
            
            Authorization: `Bearer ${token}`,
        },
    };
    // Usar cache inteligente para optimizar rendimiento por plataforma
    const response = await fetchWithCache(url, params);

    
    const result = await response.json();
    return result;

  } catch (error) {
    throw error;
  }
}

export async function getUsersApi(token) {
  try {
    // Agregar timestamp para evitar caché del navegador
    const timestamp = new Date().getTime();
    const url = `${BASE_API}/api/users/?_t=${timestamp}`;
    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
        },
    };
    // NO usar cache para obtener usuarios (necesitamos datos frescos después de modificaciones)
    const response = await fetchWithTimeout(url, params);

    console.log('getUsersApi response status:', response.status);

    if (!response.ok) {
        console.error('getUsersApi error:', response.status, response.statusText);
        throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('getUsersApi result:', result);
    return result;
  } catch (error) {
    console.error('getUsersApi catch error:', error);
    throw error;
  }
}

export async function addUserApi(data, token){
  try {
    const url = `${BASE_API}/api/users/`;
    const params = {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
      body: JSON.stringify(data),
    };
    // NO usar cache para operaciones POST
    const response = await fetchWithTimeout(url, params);
    const result = await response.json();

    // Invalidar el cache de usuarios después de agregar
    clearCache('/api/users');
    console.log('✅ Cache de usuarios invalidado después de agregar');

    return result;
  } catch (error) {
    throw error;
  }
}

export async function updateUserApi(id, data, token){
  try {
    const url = `${BASE_API}/api/users/${id}/`;
    const params = {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
      body: JSON.stringify(data),
    };
    // NO usar cache para operaciones PATCH
    const response = await fetchWithTimeout(url, params);
    const result = await response.json();

    // Invalidar el cache de usuarios después de actualizar
    clearCache('/api/users');
    console.log('✅ Cache de usuarios invalidado después de actualizar');

    return result;
  } catch (error) {
    throw error;
  }
}

export async function deleteUserApi(id, token){
  try {
    console.log('deleteUserApi called with ID:', id, 'Token:', token ? 'Present' : 'Missing');

    const url = `${BASE_API}/api/users/${id}/`;
    const params = {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
    };

    console.log('DELETE request URL:', url);
    console.log('DELETE request params:', params);

    // NO usar cache para operaciones DELETE
    const response = await fetchWithTimeout(url, params);

    console.log('DELETE response status:', response.status);
    console.log('DELETE response ok:', response.ok);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DELETE error response:', errorText);
      throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
    }

    // Check if there's a response body (some DELETE requests return empty)
    const contentType = response.headers.get('content-type');
    let result = null;

    if (contentType && contentType.includes('application/json')) {
      result = await response.json();
    } else {
      result = { success: true, message: 'User deleted successfully' };
    }

    // Invalidar el cache de usuarios después de eliminar
    clearCache('/api/users');
    console.log('✅ Cache de usuarios invalidado después de eliminar');

    console.log('DELETE result:', result);
    return result;
  } catch (error) {
    console.error('deleteUserApi catch error:', error);
    throw error;
  }
}

// Social Authentication APIs
export async function googleAuthApi(accessToken) {
  try {
    const url = `${BASE_API}/api/auth/google/`;
    const params = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        access_token: accessToken
      }),
    };

    // Usar cache inteligente para optimizar rendimiento por plataforma
    const response = await fetchWithCache(url, params);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Error en autenticación con Google');
    }

    return result;
  } catch (error) {
    throw error;
  }
}

export async function facebookAuthApi(accessToken) {
  try {
    const url = `${BASE_API}/api/auth/facebook/`;
    const params = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        access_token: accessToken
      }),
    };

    // Usar cache inteligente para optimizar rendimiento por plataforma
    const response = await fetchWithCache(url, params);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Error en autenticación con Facebook');
    }

    return result;
  } catch (error) {
    throw error;
  }
}

// Newsletter APIs
export async function subscribeNewsletterApi(formValue) {
  try {
    const url = `${BASE_API}/api/newsletter/subscribe/`;
    const params = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formValue),
    };

    // Usar cache inteligente para optimizar rendimiento por plataforma
    const response = await fetchWithCache(url, params);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || result.email?.[0] || 'Error en la suscripción');
    }

    return result;
  } catch (error) {
    throw error;
  }
}

export async function confirmNewsletterApi(token) {
  try {
    const url = `${BASE_API}/api/newsletter/confirm/?token=${token}`;
    const params = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    // Usar cache inteligente para optimizar rendimiento por plataforma
    const response = await fetchWithCache(url, params);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Error en la confirmación');
    }

    return result;
  } catch (error) {
    throw error;
  }
}

// Password Reset APIs
export async function forgotPasswordApi(email) {
  try {
    const url = `${BASE_API}/api/auth/forgot-password/`;
    const params = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
      body: JSON.stringify({ email }),
    };

    // NO usar cache para solicitudes de password reset
    const response = await fetchWithTimeout(url, params);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Error al solicitar restablecimiento');
    }

    return result;
  } catch (error) {
    throw error;
  }
}

export async function validateResetTokenApi(token) {
  try {
    const url = `${BASE_API}/api/auth/validate-reset-token/?token=${token}`;
    const params = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
    };

    // NO usar cache para validación de tokens
    const response = await fetchWithTimeout(url, params);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Token inválido');
    }

    return result;
  } catch (error) {
    throw error;
  }
}

export async function resetPasswordApi(token, temporaryPassword, newPassword, confirmPassword) {
  try {
    const url = `${BASE_API}/api/auth/reset-password/`;
    const params = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
      },
      body: JSON.stringify({
        token,
        temporary_password: temporaryPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      }),
    };

    // NO usar cache para reset de passwords
    const response = await fetchWithTimeout(url, params);
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Error al restablecer contraseña');
    }

    return result;
  } catch (error) {
    throw error;
  }
}