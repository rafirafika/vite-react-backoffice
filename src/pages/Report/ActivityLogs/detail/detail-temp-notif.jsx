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
import { isISODateString, ucfirst, c_datetime } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { RenderInfo } from '../detail';
import isPlainObject from 'lodash/isPlainObject';

import PropTypes from 'prop-types';
import Accordion from '@/components/Accordion';
import AppBarLayout from '@/components/AppBarLayout';

function DetailTempNotification({ detail }) {
  const { t } = useTranslation();

  const renderValue = (key, value) => {
    let nextValue = value;
    const isISO = isISODateString(nextValue);
    const showChild = Array.isArray(nextValue) || isPlainObject(nextValue);
    if (typeof nextValue === 'boolean') {
      nextValue = nextValue ? 'True' : 'False';
    } else if (typeof nextValue === 'string') {
      nextValue = isISO ? c_datetime(nextValue) : nextValue;
    }
    return !showChild && <RenderInfo title={key} data={nextValue} />;
  };

  const renderTemplate = (data) => {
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
              <TableCell>{t('field')}</TableCell>
              <TableCell>{t('value')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {headerObj?.map((key) => {
              let value = data[key] || '-';
              const isISO = isISODateString(value);
              if (key === 'template') {
                value = (
                  <div
                    className="wrap-text drawHtmlFromString"
                    dangerouslySetInnerHTML={{ __html: data[key] || '-' }}
                  />
                );
              } else if (typeof value === 'boolean') {
                value = value ? 'True' : 'False';
              } else if (typeof value === 'string') {
                value = isISO ? c_datetime(value) : value;
              }
              return (
                <TableRow key={key}>
                  <TableCell>{key}</TableCell>
                  <TableCell>{value}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  const getLang = (lang) => {
    if (lang === 'en') return 'English';
    else if (lang === 'my') return 'Malay';
    else return lang;
  };
  const renderType = (field) => {
    if (!detail?.[field]) {
      return (
        <Typography variant="overline" color="textSecondary">
          {t('empty')}
        </Typography>
      );
    }

    const templates = detail[field]?.templates ?? [];
    return (
      <Box>
        <Stack spacing={2}>
          {Object.keys(detail[field]).map((item) => renderValue(item, detail[field][item]))}
        </Stack>
        <Box mt={'1rem'}>
          {templates.length > 0 && (
            <>
              <Typography variant="subtitle1" fontWeight={600} mb={'1rem'}>
                Template List
              </Typography>
              <Stack gap={2}>
                {templates?.map((item) => (
                  <AppBarLayout
                    key={item.cd}
                    header={`Template ${ucfirst(item.type)} In ${getLang(item.lang)}`}
                  >
                    {renderTemplate(item)}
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
    <Grid container spacing={1} mt={'1.5rem'}>
      <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
        <Accordion header={t('oldData').toUpperCase()}>{renderType('oldValue')}</Accordion>
      </Grid>
      <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
        <Accordion header={t('newData').toUpperCase()}>{renderType('newValue')}</Accordion>
      </Grid>
    </Grid>
  );
}
DetailTempNotification.propTypes = {
  detail: PropTypes.object,
};
export default DetailTempNotification;
