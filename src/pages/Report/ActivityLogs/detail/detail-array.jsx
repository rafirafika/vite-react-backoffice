import {
  Grid,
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
import PropTypes from 'prop-types';
import Accordion from '@/components/Accordion';
import ShowRawData from './show-raw';
import isPlainObject from 'lodash/isPlainObject';

function DetailArray({ detail }) {
  const { t } = useTranslation();
  const [showDetail, setShowDetail] = useState({
    status: false,
    data: null,
  });

  const renderBodyTable = (row) => {
    return detail?.fields.map((field) => {
      let nextValue = row?.[field];
      const isISO = isISODateString(nextValue);
      const showChild = Array.isArray(nextValue) || isPlainObject(nextValue);
      if (typeof nextValue === 'boolean') {
        nextValue = nextValue ? 'True' : 'False';
      } else if (typeof nextValue === 'string') {
        nextValue = isISO ? c_datetime(nextValue) : nextValue;
      }

      return (
        <StyledTableRow key={field}>
          <StyledTableCell>{field}</StyledTableCell>
          <StyledTableCell>
            {renderBtnShowValue(showChild, { key: field, value: nextValue })}
          </StyledTableCell>
        </StyledTableRow>
      );
    });
  };

  const renderType = (field) => {
    if (!detail?.[field]?.length) {
      return (
        <Typography variant="overline" color="textSecondary">
          {t('empty')}
        </Typography>
      );
    }
    return detail?.[field]?.map((row, index) => (
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ mt: '1.5rem' }}
        key={`${field}-Data-${index}`}
      >
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell width={200}>{t('field')}</StyledTableCell>
              <StyledTableCell>{t('value')}</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>{renderBodyTable(row)}</TableBody>
        </Table>
      </TableContainer>
    ));
  };

  const renderBtnShowValue = (showValue, dataShow = null) => {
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
    }
    return dataShow?.value;
  };

  return (
    <>
      <Grid container spacing={1} mt={'1.5rem'}>
        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
          <Accordion header={t('oldData').toUpperCase()}>{renderType('oldValue')}</Accordion>
        </Grid>
        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
          <Accordion header={t('newData').toUpperCase()}>{renderType('newValue')}</Accordion>
        </Grid>
      </Grid>
      {showDetail.status && (
        <ShowRawData
          data={showDetail.data}
          handleClose={() => setShowDetail({ status: false, data: null })}
        />
      )}
    </>
  );
}
DetailArray.propTypes = {
  detail: PropTypes.object,
};
export default DetailArray;
