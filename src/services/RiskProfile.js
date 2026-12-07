import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}services/risk-profiles`;
const RiskProfileService = {
  list,
  detail,
  update,
  create,
  remove,
  section,
};

function list(data) {
  const { code = '', name = '', page = 1 } = data;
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
  const { code, ...etc } = payload;
  return submit('PUT', `${baseUrl}/${code}`, etc);
}
function create(payload) {
  return submit('POST', baseUrl, payload);
}
function remove(code) {
  return submit('DELETE', `${baseUrl}/${code}`);
}

function section() {
  return submit('GET', `${baseUrl}/section`);
}
export default RiskProfileService;
