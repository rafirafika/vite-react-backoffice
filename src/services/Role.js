import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}service/roles`;
const baseUrlPermission = `${API_ENDPOINTV1}service/permissions`;
const baseUrlMenu = `${API_ENDPOINTV1}service/menus`;

const RoleService = {
  list,
  detail,
  update,
  menuRole,
  allMenu,
};

function list(data) {
  const { id = '', name = '', page = 1 } = data;
  const params = {
    size: 10,
    page,
    id: trim(id),
    name: trim(name),
  };

  return submit('GET', baseUrl, params);
}
function detail(id) {
  return submit('GET', `${baseUrl}/${id}`);
}

function update(payload) {
  const { id, menu } = payload;
  return submit('POST', `${baseUrlPermission}/${id}`, menu);
}
function menuRole(id) {
  return submit('GET', `${baseUrlPermission}/${id}`);
}

function allMenu() {
  return submit('GET', baseUrlMenu);
}
export default RoleService;
