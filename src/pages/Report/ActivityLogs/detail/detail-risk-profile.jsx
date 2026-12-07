import {
  renderQuestions,
  generateSectQuestion,
} from '@/pages/Maintenance/RiskQuestionnaire/data-column';
import { Box, Grid, Stack, Typography } from '@mui/material';
import { c_datetime, isISODateString } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { RenderInfo } from '../detail';
import PropTypes from 'prop-types';
import Accordion from '@/components/Accordion';
import AppBarLayout from '@/components/AppBarLayout';
import isPlainObject from 'lodash/isPlainObject';

function DetailRiskProfile({ detail }) {
  const { t } = useTranslation();
  const isEdit = detail?.action === 'Edit';

  const renderStringBoolean = (key, value) => {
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

  const renderType = (field) => {
    if (!detail?.[field]) {
      return (
        <Typography variant="overline" color="textSecondary">
          {t('empty')}
        </Typography>
      );
    }

    const uniqueSections = generateSectQuestion(detail[field]);

    return (
      <Box>
        <Stack spacing={2}>
          {Object.keys(detail[field]).map((item) => renderStringBoolean(item, detail[field][item]))}
        </Stack>
        <Box mt={'1rem'}>
          {uniqueSections.length > 0 && (
            <>
              <Typography variant="subtitle1" fontWeight={600} mb={'1rem'}>
                {t('questionList')}
              </Typography>
              {uniqueSections?.map((item) => (
                <AppBarLayout
                  key={item.cd}
                  header={`SECTION ${item.cd} - ${item.name?.toUpperCase()}`}
                >
                  {renderQuestions(item)}
                </AppBarLayout>
              ))}
            </>
          )}
        </Box>
      </Box>
    );
  };

  return (
    <Grid container spacing={1} mt={'1.5rem'}>
      {isEdit && (
        <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6 }}>
          <Accordion header={t('oldData').toUpperCase()}>{renderType('oldValue')}</Accordion>
        </Grid>
      )}
      <Grid size={{ xs: 12, sm: 12, md: isEdit ? 6 : 12, lg: isEdit ? 6 : 12 }}>
        <Accordion
          header={
            isEdit ? t('newData').toUpperCase() : `${t('detail')} ${detail?.action}`.toUpperCase()
          }
        >
          {renderType('newValue')}
        </Accordion>
      </Grid>
    </Grid>
  );
}
DetailRiskProfile.propTypes = {
  detail: PropTypes.object,
};
export default DetailRiskProfile;
