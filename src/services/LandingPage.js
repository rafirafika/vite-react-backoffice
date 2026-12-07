import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';

const baseUrl = `${API_ENDPOINTV1}service/landing-pages`;
const LandingPageService = {
  detail,
  update,
};

function detail(id) {
  return submit('GET', `${baseUrl}/channel/${id}`);
}
function update(payload) {
  const { data, channel } = payload;
  return submit('POST', `${baseUrl}/${channel}`, data);
}
export default LandingPageService;
