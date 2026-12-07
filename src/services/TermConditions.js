import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}service/term-and-conditions`;
const TermConditionsService = {
  list,
  detail,
  create,
  update,
  remove,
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
export default TermConditionsService;
