export const statusTrx = [
  { value: '1', label: 'Processing' },
  { value: '2', label: 'Pending Payment' },
  { value: '3', label: 'Payment Received' },
  { value: '5', label: 'Completed' },
  { value: '6', label: 'Submition Failed' },
  { value: '9,21,31,91,92,93', label: 'Failed' },
  { value: '94,95', label: 'Canceled' },
];
export const typeTrx = [
  { value: 'Buy', label: 'Purchase' },
  { value: 'Distribution', label: 'Distribution' },
  { value: 'CoolOff', label: 'CoolingOff' },
  { value: 'Sell', label: 'Redeem' },
  { value: 'Switch', label: 'Switch' },
];

export const getStatusTrx = (status) => {
  switch (status) {
    case '1':
      return 'Processing';
    case '2':
      return 'Pending Payment';
    case '3':
      return 'Payment Received';
    case '5':
      return 'Completed';
    case '6':
      return 'Submition Failed';
    case '9':
    case '21':
    case '31':
    case '91':
    case '92':
    case '93':
      return 'Failed';
    case '94':
    case '95':
      return 'Canceled';
    default:
      return status ?? null;
  }
};

export const getStatusRefund = (status) => {
  switch (status) {
    case '1':
      return 'Created';
    case '2':
      return 'Success';
    case '6':
      return 'Failed';
    default:
      return status ?? null;
  }
};
