import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';

const baseUrl = `${API_ENDPOINTV1}services/risk-score`;
const RiskScoreService = {
  detail,
  update,
};

function detail() {
  return submit('GET', baseUrl);
}

function update(payload) {
  return submit('PUT', baseUrl, payload);
}

export default RiskScoreService;
