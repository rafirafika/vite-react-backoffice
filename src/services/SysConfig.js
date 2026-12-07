import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}service/sys-config`;
const SysConfigService = {
  list,
  detail,
  update,
  webMaxImg,
  whiteDomain,
  mobileMaxImg,
};

function list(data) {
  const { code = '', value = '', page = 1 } = data;
  const params = {
    size: 10,
    page,
    code: trim(code),
    value: trim(value),
  };
  return submit('GET', baseUrl, params);
}
function detail(id) {
  return submit('GET', `${baseUrl}/${id}`);
}

function update(payload) {
  const { data, id } = payload;
  return submit('PUT', `${baseUrl}/${id}`, data);
}

function webMaxImg() {
  return submit('GET', `${baseUrl}/web_max_image`);
}

function mobileMaxImg() {
  return submit('GET', `${baseUrl}/mobile_max_image`);
}
function whiteDomain() {
  return submit('GET', `${baseUrl}/asset_domain_whitelist`);
}
export default SysConfigService;
