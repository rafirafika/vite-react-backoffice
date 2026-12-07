import {
  Box,
  Table,
  Paper,
  TableRow,
  TableBody,
  TableHead,
  Typography,
  TableContainer,
} from '@mui/material';
import { StyledTableCell, StyledTableRow } from '@/components/Styled/table';
import { c_datetime, isISODateString } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Render } from '@measured/puck';
import PropTypes from 'prop-types';
import ShowRawData from './show-raw';
import isPlainObject from 'lodash/isPlainObject';
import createPuckConfig from '@/lib/create-puck-config';

function DetailObject({ detail }) {
  const { t } = useTranslation();
  const [showDetail, setShowDetail] = useState({
    status: false,
    data: null,
  });
  const module = detail.module?.toLowerCase();

  const renderBtnShowValue = (showValue, dataShow, alldata) => {
    const { key, value } = dataShow;
    if (showValue) {
      return (
        <button
          type="button"
          className="btnToDiv"
          data-testid="btnShowDataRaw"
          onClick={() => setShowDetail({ status: !showDetail.status, data: dataShow })}
        >
          <Typography color="info" variant="caption" className="italicUnder">
            {t('showValue')}
          </Typography>
        </button>
      );
    } else if (key === 'bannerContent' && module.includes('campaign')) {
      const jsonData = value ? JSON.parse(value || '{"root":[]}') : {};
      const config = createPuckConfig({
        startDate: alldata?.startDate ?? '',
        endDate: alldata?.endDate ?? '',
      });
      return (
        <Box
          sx={{
            overflow: 'auto',
            maxHeight: 'none',
          }}
        >
          <Render config={config} data={jsonData} />
        </Box>
      );
    } else {
      return value;
    }
  };
  const renderBodyTable = () => {
    if (!detail?.fields?.length) {
      return (
        <StyledTableRow key={'empty'}>
          <StyledTableCell colSpan="3" align="center">
            {t('empty')}
          </StyledTableCell>
        </StyledTableRow>
      );
    }

    return detail?.fields.map((row) => {
      let oldValue = detail.oldValue?.[row] ?? '';
      let newValue = detail.newValue?.[row] ?? '';
      const isOldISO = isISODateString(oldValue);
      const isNewISO = isISODateString(newValue);
      const showChildOldValue = Array.isArray(oldValue) || isPlainObject(oldValue);
      const showChildNewValue = Array.isArray(newValue) || isPlainObject(newValue);
      if (typeof oldValue === 'boolean') {
        oldValue = oldValue ? 'True' : 'False';
      } else if (typeof oldValue === 'string') {
        oldValue = isOldISO ? c_datetime(oldValue) : oldValue;
      }
      if (typeof newValue === 'boolean') {
        newValue = newValue ? 'True' : 'False';
      } else if (typeof newValue === 'string') {
        newValue = isNewISO ? c_datetime(newValue) : newValue;
      }
      return (
        <StyledTableRow key={row}>
          <StyledTableCell>{row}</StyledTableCell>
          <StyledTableCell>
            {renderBtnShowValue(showChildOldValue, { key: row, value: oldValue }, detail.oldValue)}
          </StyledTableCell>
          <StyledTableCell>
            {renderBtnShowValue(showChildNewValue, { key: row, value: newValue }, detail.newValue)}
          </StyledTableCell>
        </StyledTableRow>
      );
    });
  };

  return (
    <>
      <TableContainer component={Paper} variant="outlined" sx={{ mt: '1.5rem' }}>
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell width={200}>{t('field')}</StyledTableCell>
              <StyledTableCell width={400}>{t('oldValue')}</StyledTableCell>
              <StyledTableCell width={400}>{t('newValue')}</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>{renderBodyTable()}</TableBody>
        </Table>
      </TableContainer>
      {showDetail.status && (
        <ShowRawData
          data={showDetail.data}
          handleClose={() => setShowDetail({ status: false, data: null })}
        />
      )}
    </>
  );
}
DetailObject.propTypes = {
  detail: PropTypes.object,
};
export default DetailObject;
