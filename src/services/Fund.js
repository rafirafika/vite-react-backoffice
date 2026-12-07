import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrlPlan = `${API_ENDPOINTV1}service/plans`;
const baseUrl = `${API_ENDPOINTV1}service/funds`;
const FundService = {
  list,
  detail,
  create,
  update,
  remove,
  ddlPlan,
  ddlFund,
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
function detail(code) {
  return submit('GET', `${baseUrl}/fund-code/${code}`);
}

function create(data) {
  return submit('POST', baseUrl, data);
}

function update(payload) {
  return submit('PUT', `${baseUrl}/${payload.code}`, payload);
}

function remove(code) {
  return submit('DELETE', `${baseUrl}/${code}`);
}

function ddlPlan() {
  const params = {
    size: -1,
    simple: true,
  };

  return submit('GET', baseUrlPlan, params);
}
function ddlFund(payload) {
  const params = {
    size: -1,
    ...payload,
  };

  return submit('GET', baseUrl, params);
}
export default FundService;
