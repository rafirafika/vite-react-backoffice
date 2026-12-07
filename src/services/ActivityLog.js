import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}service/activity-logs`;
const ActivityLogService = {
  list,
  detail,
};

function list(data) {
  const { page = 1, module = '', actionBy = '', dateStart = '', dateEnd = '' } = data;
  const params = {
    size: 10,
    page,
    module,
    dateEnd,
    dateStart,
    actionBy: trim(actionBy),
  };
  return submit('GET', baseUrl, params);
}

function detail(id) {
  return submit('GET', `${baseUrl}/${id}`);
}

export default ActivityLogService;
