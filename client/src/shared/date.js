import dayjs from 'dayjs';
import 'dayjs/locale/th';
import buddhistEra from 'dayjs/plugin/buddhistEra';

dayjs.extend(buddhistEra);
dayjs.locale('th');

export const DATE_FORMAT = 'D MMM BBBB';

// API ใช้ YYYY-MM-DD (ค.ศ.) หน้าจอแสดง พ.ศ.
export const fromApiDate = (value) => (value ? dayjs(value) : null);
export const toApiDate = (value) => (value ? value.format('YYYY-MM-DD') : null);
export const formatDate = (value) => dayjs(value).format(DATE_FORMAT);
