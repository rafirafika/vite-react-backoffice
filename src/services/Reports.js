import { API_ENDPOINTV1 } from '@/utils/constant.js';
import { submit } from '@/utils/request.js';
import { trim } from '@/utils/function';
import moment from '@/utils/moment';
const baseUrl = `${API_ENDPOINTV1}reports`;

const ReportsService = {
  generate,
};

function generate(option) {
  const newParams = structuredClone(option.data);

  newParams.dateStart = newParams.dateStart
    ? moment(newParams.dateStart).startOf('day').toISOString()
    : '';
  newParams.dateEnd = newParams.dateEnd ? moment(newParams.dateEnd).endOf('day').toISOString() : '';
  if (newParams?.status) {
    newParams.status = newParams?.status?.toLowerCase() === 'all' ? '' : newParams.status;
  }
  if (newParams?.identityNumber) {
    newParams.identityNumber = trim(newParams.identityNumber);
  }
  console.log('newParams', newParams);
  if (option.module === 'customer-referee') {
    return submit('POST', `${baseUrl}/${option.module}`, newParams);
  } else {
    return submit('GET', `${baseUrl}/${option.module}`, newParams);
  }
}
export default ReportsService;
