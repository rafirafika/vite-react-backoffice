import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';

const baseUrl = `${API_ENDPOINTV1}service/notifications`;
const NotificationService = {
  list,
  detail,
  update,
};

function list(data) {
  const { page = 1, code = '', name = '' } = data;
  const params = {
    size: 10,
    page,
    code: trim(code),
    name: trim(name),
  };
  return submit('GET', baseUrl, params);
}
function detail(id) {
  return submit('GET', `${baseUrl}/${id}`);
}

function update(payload) {
  return submit('PUT', `${baseUrl}`, payload);
}
export default NotificationService;
