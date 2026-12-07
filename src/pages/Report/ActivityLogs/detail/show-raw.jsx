import {
  Paper,
  Table,
  Button,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
  TableContainer,
} from '@mui/material';
import { c_datetime, isISODateString } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import Modal from '@/components/Modal';
import PropTypes from 'prop-types';
import isPlainObject from 'lodash/isPlainObject';

function ShowRawData(props) {
  const { t } = useTranslation();

  const { data, handleClose = () => {} } = props;

  const renderDataArray = () => {
    const arrayHeader = Object.keys(data?.value?.[0] ?? {});
    return (
      <TableContainer component={Paper} variant="outlined">
        <Table
          sx={(theme) => ({
            '& .MuiTableCell-root': {
              padding: '0.75rem',
            },
            '& .MuiTableCell-head': {
              fontSize: '1rem',
              fontWeight: 600,
            },
          })}
        >
          <TableHead>
            <TableRow>
              {arrayHeader.map((item) => (
                <TableCell key={item} width={150}>
                  {item}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {data?.value?.map((row, index) => {
              const arrayField = Object.keys(row ?? {});
              return (
                <TableRow
                  key={index} //NOSONAR
                >
                  {arrayField.map((field) => {
                    let nextValue = row?.[field];
                    const isISO = isISODateString(nextValue);
                    if (typeof nextValue === 'boolean') {
                      nextValue = nextValue ? 'True' : 'False';
                    } else if (typeof nextValue === 'string') {
                      nextValue = isISO ? c_datetime(nextValue) : nextValue;
                    } else {
                      nextValue = (
                        <pre style={{ whiteSpace: 'pre-wrap' }}>
                          {JSON.stringify(nextValue, null, 2)}
                        </pre>
                      );
                    }
                    return <TableCell key={field}>{nextValue}</TableCell>;
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  const renderDataObject = () => {
    const arrayHeader = Object.keys(data?.value ?? {});
    return (
      <TableContainer component={Paper} variant="outlined">
        <Table
          sx={(theme) => ({
            '& .MuiTableCell-root': {
              padding: '0.75rem',
            },
            '& .MuiTableCell-head': {
              fontSize: '1rem',
              fontWeight: 600,
            },
          })}
        >
          <TableHead>
            <TableRow>
              <TableCell width={150}>{t('field')}</TableCell>
              <TableCell width={900}>{t('value')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {arrayHeader?.map((field) => {
              let nextValue = data?.value?.[field];
              const isISO = isISODateString(nextValue);
              if (typeof nextValue === 'boolean') {
                nextValue = nextValue ? 'True' : 'False';
              } else if (typeof nextValue === 'string') {
                nextValue = isISO ? c_datetime(nextValue) : nextValue;
              } else {
                nextValue = (
                  <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(nextValue, null, 2)}</pre>
                );
              }
              return (
                <TableRow key={field}>
                  <TableCell>{field}</TableCell>
                  <TableCell>{nextValue}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };
  return (
    <Modal
      open={true}
      scroll={'paper'}
      sizeGrid={{ xs: 10, sm: 10, md: 10, lg: 8 }}
      data-testid="modal-show-raw"
    >
      <Modal.Header>{`Field ${data?.key}`}</Modal.Header>
      <Modal.Content dividers={true}>
        {(() => {
          if (Array.isArray(data?.value)) {
            return renderDataArray();
          } else if (isPlainObject(data?.value)) {
            return renderDataObject();
          }
          return (
            <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(data?.value, null, 2)}</pre>
          );
        })()}
      </Modal.Content>
      <Modal.Footer>
        <Button onClick={handleClose}>close</Button>
      </Modal.Footer>
    </Modal>
  );
}
ShowRawData.propTypes = {
  data: PropTypes.object,
  handleClose: PropTypes.func,
};
export default ShowRawData;
