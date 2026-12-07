import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrl = `${API_ENDPOINTV1}service/ecdd-approval`;
const EcddApprovalService = {
  list,
  detail,
  listDoc,
  deleteDoc,
  uploadDoc,
  updateTask,
  downloadDoc,
};

function list(data) {
  const { size = 10, page = 1, fullName = '', idNo = '', submitDate = '' } = data;
  const params = {
    size: size,
    page,
    submitDate,
    idNo: trim(idNo),
    fullName: trim(fullName),
  };
  return submit('GET', baseUrl, params);
}

function detail(id) {
  return submit('GET', `${baseUrl}/${id}`);
}
function listDoc(id) {
  return submit('GET', `${baseUrl}/${id}/files`);
}
function uploadDoc(payload) {
  const { ecddId, file } = payload;
  const formData = new FormData();
  formData.append('ecddFile', file);

  return submit('POST_NON_JSON', `${baseUrl}/${ecddId}/files`, formData);
}
function downloadDoc(payload) {
  const { ecddId, docId } = payload;
  return submit('GET', `${baseUrl}/${ecddId}/files/${docId}`);
}
function deleteDoc(payload) {
  const { ecddId, docId } = payload;
  return submit('DELETE', `${baseUrl}/${ecddId}/files/${docId}`);
}
function updateTask(payload) {
  const { ecddId, data } = payload;
  return submit('PUT', `${baseUrl}/${ecddId}`, data);
}
export default EcddApprovalService;
