import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}service/campaign`;
const CampaignService = {
  list,
  detail,
  update,
  create,
  remove,
  productCategoryList,
};

function list(data) {
  const { search = '', id = '', page = 1, startDate = '', endDate = '' } = data;
  const params = {
    size: 10,
    page,
    endDate,
    startDate,
    id: trim(id),
    search: trim(search),
  };
  return submit('GET', baseUrl, params);
}

function productCategoryList() {
  return submit('GET', `${API_ENDPOINTV1}product-category`);
}

function detail(id) {
  return submit('GET', `${baseUrl}/${id}`);
}

function update(payload) {
  const { data, id } = payload;
  return submit('PUT', `${baseUrl}/${id}`, data);
}

function create(payload) {
  const { data } = payload;
  return submit('POST', `${baseUrl}`, data);
}

function remove(id) {
  return submit('DELETE', `${baseUrl}/${id}`);
}

export default CampaignService;
