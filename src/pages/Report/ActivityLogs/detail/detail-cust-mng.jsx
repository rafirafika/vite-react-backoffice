import {
  Box,
  Grid,
  Table,
  Stack,
  TableRow,
  TableCell,
  TableBody,
  TableHead,
  Typography,
  TableContainer,
} from '@mui/material';
import { c_datetime, isISODateString, ucfirst } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { RenderInfo } from '../detail';
import { useState } from 'react';
import PropTypes from 'prop-types';
import Accordion from '@/components/Accordion';
import ShowRawData from './show-raw';
import AppBarLayout from '@/components/AppBarLayout';
import isPlainObject from 'lodash/isPlainObject';

function DetailCustomerMng({ detail }) {
  const { t } = useTranslation();
  const [showDetail, setShowDetail] = useState({
    status: false,
    data: null,
  });

  const renderValue = (key, value) => {
    let nextValue = value;
    let showChild = Array.isArray(nextValue) || isPlainObject(nextValue);
    if (showChild && isPlainObject(nextValue)) {
      return <RenderInfo title={key} data={renderBtnShowValue({ key: key, value: nextValue })} />;
    } else if (!showChild) {
      const isISO = isISODateString(nextValue);
      if (typeof nextValue === 'boolean') {
        nextValue = nextValue ? 'True' : 'False';
      } else if (typeof nextValue === 'string') {
        nextValue = isISO ? c_datetime(nextValue) : nextValue;
      }
      return <RenderInfo title={key} data={nextValue} />;
    }
  };

  const renderBtnShowValue = (dataShow = null) => {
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
  };

  const renderContact = (data) => {
    const headerObj = Object.keys(data);
    return (
      <TableContainer sx={{ width: 'auto', maxWidth: 1000 }}>
        <Table
          sx={(theme) => ({
            '& .MuiTableCell-root': {
              padding: '0.75rem',
            },
            '& .MuiTableCell-head': {
              fontSize: '1rem',
              fontWeight: 600,
              borderBottom: `2px dotted ${theme.palette.primary.main}`,
            },
          })}
        >
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 500 }}>{t('field')}</TableCell>
              <TableCell sx={{ fontWeight: 500 }}>{t('value')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {headerObj?.map((key) => {
              return (
                <TableRow key={key}>
                  <TableCell>{key}</TableCell>
                  <TableCell>{data[key] || '-'}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  const renderType = (field) => {
    if (!detail?.[field]) {
      return (
        <Typography variant="overline" color="textSecondary">
          {t('empty')}
        </Typography>
      );
    }

    const contacts = detail[field]?.contacts ?? [];
    return (
      <Box>
        <Stack spacing={2}>
          {Object.keys(detail[field]).map((item) => renderValue(item, detail[field][item]))}
        </Stack>
        <Box mt={'1rem'}>
          {contacts.length > 0 && (
            <>
              <Typography variant="subtitle1" fontWeight={600} mb={'1rem'}>
                Contact List
              </Typography>
              <Stack gap={2}>
                {contacts?.map((item) => (
                  <AppBarLayout
                    key={item.cd}
                    header={`Contact ${ucfirst(item.contactTypeCd?.toLowerCase())}`}
                  >
                    {renderContact(item)}
                  </AppBarLayout>
                ))}
              </Stack>
            </>
          )}
        </Box>
      </Box>
    );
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
DetailCustomerMng.propTypes = {
  detail: PropTypes.object,
};
export default DetailCustomerMng;
