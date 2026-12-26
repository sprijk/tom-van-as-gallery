// composables/useAdmin.js
// Signing in on the admin pages. The server keeps the session and checks it on every request; this only knows
// what the server said.
export const useAdmin = () => {
  const isAuthenticated = useState('adminSignedIn', () => false);
  const loginError = ref('');
  const isLoggingIn = ref(false);
  const { showSuccess, showError, showInfo } = useToast();

  const checkSession = async () => {
    try {
      isAuthenticated.value = (await $fetch('/api/admin/session')).signedIn;
    } catch (error) {
      console.error('Session check failed:', error);
      isAuthenticated.value = false;
    }
    return isAuthenticated.value;
  };

  const login = async (password) => {
    isLoggingIn.value = true;
    loginError.value = '';
    try {
      const { success } = await $fetch('/api/admin/login', { method: 'POST', body: { password } });
      isAuthenticated.value = success;
      if (success) {
        showSuccess('Je bent succesvol ingelogd als administrator.', 'Ingelogd');
      } else {
        loginError.value = 'Incorrect wachtwoord';
        showError('Het ingevoerde wachtwoord is incorrect.', 'Aanmelding mislukt');
      }
    } catch (error) {
      console.error('Login error:', error);
      loginError.value =
        error?.statusCode === 429
          ? 'Te veel pogingen. Probeer het over een kwartier opnieuw.'
          : 'Er ging iets mis bij het inloggen. Probeer het opnieuw.';
      showError(loginError.value, 'Aanmelding mislukt');
    } finally {
      isLoggingIn.value = false;
    }
    return isAuthenticated.value;
  };

  const logout = async () => {
    try {
      await $fetch('/api/admin/logout', { method: 'POST' });
      isAuthenticated.value = false;
      showInfo('Je bent uitgelogd.', 'Uitgelogd');
    } catch (error) {
      console.error('Logout error:', error);
      showError('Uitloggen is niet gelukt. Probeer het opnieuw.', 'Uitloggen mislukt');
    }
  };

  return { isAuthenticated, loginError, isLoggingIn, checkSession, login, logout };
};
