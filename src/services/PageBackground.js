import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}service/page-backgrounds`;
const PageBackgroundService = {
  list,
  detail,
  create,
  update,
  remove,
};

function list(data) {
  const { name = '', page = 1, publishDateFrom = '', publishDateTo = '' } = data;
  const params = {
    size: 10,
    page,
    publishDateTo,
    publishDateFrom,
    name: trim(name),
  };

  return submit('GET', baseUrl, params);
}
function detail(id) {
  return submit('GET', `${baseUrl}/${id}`);
}

function create(payload) {
  return submit('POST', baseUrl, payload);
}

function update(payload) {
  const { id, ...data } = payload;
  return submit('PUT', `${baseUrl}/${id}`, data);
}
function remove(id) {
  return submit('DELETE', `${baseUrl}/${id}`);
}
export default PageBackgroundService;
