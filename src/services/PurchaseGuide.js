import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';

const baseUrl = `${API_ENDPOINTV1}service/carousel/purchase-guide`;
const PurchaseGuideService = {
  maxData,
  detail,
  update,
};

function maxData() {
  return submit('GET', baseUrl);
}
function detail(id) {
  return submit('GET', `${baseUrl}/${id}`);
}
function update(payload) {
  const { data, channel } = payload;
  return submit('POST', `${baseUrl}/${channel}`, data);
}
export default PurchaseGuideService;
