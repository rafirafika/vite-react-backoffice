import {
  dataColumn,
  dataDateBy,
  renderQuestions,
  generateSectQuestion,
} from '@/pages/Maintenance/RiskQuestionnaire/data-column';

import { Card, CardContent, Typography, Grid, Divider, Stack, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ucfirst } from '@/utils/function';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import Accordion from '@/components/Accordion';

const ApprovalRiskQuestionnaire = (props) => {
  const { detail } = props;
  const { t } = useTranslation();

  const isEdit = detail?.type === 'update';
  const isCreate = detail?.type === 'create';

  const renderCardInfo = (header, data) => {
    const labelSize = { xs: 12, sm: 3, md: isEdit ? 4 : 3, lg: isEdit ? 3 : 2 };
    const valueSize = { xs: 12, sm: 9, md: isEdit ? 8 : 9, lg: isEdit ? 9 : 10 };

    const uniqueSections = generateSectQuestion(data);

    return (
      <Card variant="outlined" sx={{ borderRadius: '4px' }} id={header}>
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {header}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent>
          <Stack spacing={3}>
            <ShowDetail data={dataColumn(data)} labelSize={labelSize} valueSize={valueSize} />
            <Box>
              <Stack spacing={2}>
                <Typography variant="h6" fontWeight={600}>
                  {t('configQuestion')}
                </Typography>
                <Box mt={'0.5rem'}>
                  {uniqueSections?.map((item) => (
                    <Accordion
                      key={item.cd}
                      header={`SECTION ${item.cd} - ${item.name?.toUpperCase()}`}
                    >
                      {renderQuestions(item)}
                    </Accordion>
                  ))}
                </Box>
              </Stack>
            </Box>
          </Stack>
        </CardContent>
        <Divider />
        <CardContent>
          <ShowDetail
            data={dataDateBy(data, true, !isCreate)}
            labelSize={labelSize}
            valueSize={valueSize}
          />
        </CardContent>
      </Card>
    );
  };

  const col = isEdit ? 6 : 12;
  return (
    <Grid container spacing={1}>
      <Grid size={{ xs: 12, sm: 12, md: col, lg: col }}>
        {renderCardInfo(
          isEdit ? t('oldData') : `Detail ${ucfirst(detail?.type)}`,
          detail?.originalData
        )}
      </Grid>
      {isEdit && (
        <Grid size={{ xs: 12, sm: 12, md: col, lg: col }}>
          {renderCardInfo(t('newData'), detail?.updatedData)}
        </Grid>
      )}
    </Grid>
  );
};
ApprovalRiskQuestionnaire.propTypes = {
  detail: PropTypes.object,
};
export default ApprovalRiskQuestionnaire;
