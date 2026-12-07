import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
const baseUrlTrxHistory = `${API_ENDPOINTV1}service/transactions-history`;
const TransactionService = {
  trxSummary,
  listHistory,
  detailHistory,
};

function listHistory(data) {
  const {
    page = 1,
    type = '',
    idNo = '',
    fund = '',
    status = '',
    trxRefNo = '',
    fullName = '',
    createdDate = '',
  } = data;
  const params = {
    size: 10,
    page,
    type,
    fund,
    status,
    createdDate,
    idNo: trim(idNo),
    trxRefNo: trim(trxRefNo),
    fullName: trim(fullName),
  };

  return submit('POST', baseUrlTrxHistory, params);
}
function detailHistory(trxRefNo) {
  return submit('GET', `${baseUrlTrxHistory}/${trxRefNo}?withLogs=true`);
}

function trxSummary() {
  return submit('GET', `${API_ENDPOINTV1}service/dashboard-count`);
}
export default TransactionService;
