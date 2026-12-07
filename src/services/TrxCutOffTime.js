import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';

const baseUrl = `${API_ENDPOINTV1}service/transaction-cut-off`;
const TrxCutOffTimeService = {
  list,
  detail,
  update,
};

function list(data) {
  const { transactionType = '', page = 1 } = data;
  const params = {
    size: 10,
    page,
    transactionType,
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

export default TrxCutOffTimeService;
