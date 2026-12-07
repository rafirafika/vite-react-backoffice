import { API_ENDPOINTV1, API_ENDPOINTV3 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}service/customers`;
const baseUrlPortfolio = `${API_ENDPOINTV1}customer-holding`;
const baseUrlProfile = `${API_ENDPOINTV1}service/customer-profile`;
const CustomerService = {
  epf,
  list,
  detail,
  unlock,
  portfolio,
  accStatus,
  riskProfile,
  checkPostalCode,
  detailEcddStatus,
  editCustomerInfo,
};

function list(data) {
  const { idNo = '', fullName = '', email = '', status = '', page = 1 } = data;
  const params = {
    size: 10,
    page,
    status,
    idNo: trim(idNo),
    email: trim(email),
    fullName: trim(fullName),
  };
  return submit('GET', baseUrl, params);
}

function detail(id) {
  const params = {
    withDetails: true,
  };
  return submit('GET', `${baseUrl}/master-id/${id}`, params);
}
function detailEcddStatus(id) {
  const params = {
    withDetails: true,
    withEcddStatus: true,
  };
  return submit('GET', `${baseUrl}/master-id/${id}`, params);
}
function portfolio(cifId) {
  return submit('GET', `${baseUrlPortfolio}/${cifId}?planId=CASH&partyCategory=S&agentCode=`);
}
function epf(cifId) {
  return submit('GET', `${baseUrlPortfolio}/${cifId}?planId=EPF&partyCategory=S&agentCode=`);
}
function riskProfile(id) {
  return submit('GET', `${baseUrlProfile}/${id}`);
}
function editCustomerInfo(payload) {
  const { data, id } = payload;
  return submit('PUT', `${baseUrl}/master-id/${id}`, data);
}

function unlock(id) {
  return submit('PUT', `${baseUrl}/master-id/${id}/unlock`);
}
function accStatus(id) {
  return submit('GET', `${API_ENDPOINTV1}account-status/${id}`);
}
function checkPostalCode(payload) {
  const { postalCode, city, state, country } = payload;
  const params = {
    city: city ?? '',
    state: state ?? '',
    country: country ?? '',
  };
  return submit('GET', `${API_ENDPOINTV3}postalCode/${postalCode}`, params);
}
export default CustomerService;
