import { API_ENDPOINTV1, API_ENDPOINTV3 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}service/lov`;
const baseUrlV3 = `${API_ENDPOINTV3}lov`;
const baseHostMap = `${API_ENDPOINTV1}host-mappings`;

const LovService = {
  list,
  detail,
  create,
  update,
  remove,
  listLovV1,
  listLovV3,
  detailParent,
  ddl_parent,
  ddl_category,
  listLovHostMap,
  detail_category,
};
function ddl_category() {
  return submit('GET', `${baseUrl}/lov_categories?size=-1`);
}
function detail_category(data) {
  return submit('GET', `${baseUrl}/lov_categories/${data}`);
}
function ddl_parent(module) {
  return submit('GET', `${baseUrl}/${module}/parents?size=-1`);
}
function list(data) {
  const { parameter, code = '', name = '', page = 1 } = data;
  const params = {
    size: 10,
    page,
    code: trim(code),
    name: trim(name),
  };

  return submit('GET', `${baseUrl}/${parameter}`, params);
}
function detail(data) {
  const { parameter, id } = data;
  return submit('GET', `${baseUrl}/${parameter}/${id}`);
}
function detailParent(id) {
  return submit('GET', `${baseUrl}/${id}/id`);
}

function create(payload) {
  const { data, codeParam } = payload;
  return submit('POST', `${baseUrl}/${codeParam}`, data);
}

function update(payload) {
  const { data, codeParam } = payload;
  const { code, ...form } = data;
  return submit('PUT', `${baseUrl}/${codeParam}/${code}`, form);
}

function remove(data) {
  const { parameter, code } = data;
  return submit('DELETE', `${baseUrl}/${parameter}/${code}`);
}

function listLovV1(payload) {
  const { module, parameter } = payload;
  return submit('GET', `${baseUrl}/${module}`, parameter);
}

function listLovV3(payload) {
  const { module, parameter } = payload;
  return submit('GET', `${baseUrlV3}/${module}`, parameter);
}

function listLovHostMap(payload) {
  const { host = 21, moduleName } = payload;
  return submit('GET', `${baseHostMap}?host=${host}&moduleName=${moduleName}`);
}
export default LovService;
