import moment from 'moment-timezone';
export const DEFAULT_TIMEZONE = 'Asia/Kuala_Lumpur';
moment.tz.setDefault(DEFAULT_TIMEZONE);
export default moment; //NOSONAR
