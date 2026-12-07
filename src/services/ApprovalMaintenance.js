import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';

const baseUrl = `${API_ENDPOINTV1}service/approval-tasks`;

const ApprovalMaintenanceService = {
  list,
  detail,
  updateTask,
};

function list(data) {
  const { size = 10, page = 1, module = '', dateStart = '', dateEnd = '' } = data;
  const params = {
    size,
    page,
    module,
    dateStart,
    dateEnd,
  };
  return submit('GET', baseUrl, params);
}

function detail(id) {
  return submit('GET', `${baseUrl}/${id}`);
}
function updateTask(payload) {
  const { id, data } = payload;
  return submit('PUT', `${baseUrl}/${id}/status`, data);
}
export default ApprovalMaintenanceService;
