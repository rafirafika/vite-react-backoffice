import { API_ENDPOINTV2 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';

const AuthService = {
  login,
  logout,
  getToken,
};

function login() {
  const body = {
    type: 'login',
  };
  return submit('POST', `${API_ENDPOINTV2}login/init`, body);
}
function getToken() {
  const option = {
    withCredentials: true,
  };
  return submit('GET', `${API_ENDPOINTV2}me`, {}, option, false);
}

function logout() {
  return submit('GET', `${API_ENDPOINTV2}logout`);
}
export default AuthService;
