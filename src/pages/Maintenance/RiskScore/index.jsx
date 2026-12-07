import { Box, Stack, Button, Typography } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { getDetail } from '@/slices/Maintenance/RiskScore.slice';
import PropTypes from 'prop-types';
import ContentLayout from '@/components/ContentLayout';
import TablePagination from '@/components/TablePagination';

function RiskScore(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { path } = props;
  const { detail, statusDetail } = useSelector((state) => state.riskScore);

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="list">
      {t('list')}
    </Typography>,
  ];

  useEffect(() => {
    dispatch(getDetail());
  }, []);

  return (
    <ContentLayout otherBreadCrumb={otherBreadCrumb}>
      <Stack spacing={2} marginBottom={'1rem'} marginTop={'1.5rem'}>
        {ableToUpdate && (
          <Box textAlign={'right'}>
            <Button
              variant="contained"
              sx={{ width: 120 }}
              onClick={() => navigate(`${path}/edit`)}
            >
              {t('edit')}
            </Button>
          </Box>
        )}
        <TablePagination
          keyBody="nameEn"
          dataRaw={detail ?? []}
          loading={isAnyLoading(statusDetail)}
          disabledClick={true}
          dataMaping={[
            {
              label: t('lowerBound'),
              hAlign: 'center',
              bAlign: 'center',
              width: 150,
              key: 'lowerBound',
            },
            {
              label: t('upperBound'),
              hAlign: 'center',
              bAlign: 'center',
              width: 150,
              key: 'upperBound',
            },
            {
              label: t('name'),
              hAlign: 'center',
              width: 200,
              key: 'nameEn',
            },
            {
              label: t('desc'),
              hAlign: 'center',
              width: 500,
              key: 'descEn',
            },
          ]}
        />
      </Stack>
    </ContentLayout>
  );
}
RiskScore.propTypes = {
  path: PropTypes.string,
  ableToUpdate: PropTypes.bool,
};
export default RiskScore;
