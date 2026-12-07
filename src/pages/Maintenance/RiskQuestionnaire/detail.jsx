import {
  Box,
  Card,
  Stack,
  Button,
  Divider,
  Typography,
  CardContent,
  CardActions,
} from '@mui/material';
import { dataColumn, generateSectQuestion, renderQuestions } from './data-column';
import { useEffect, useLayoutEffect, useState } from 'react';
import { getDetail, resetData, deleteData } from '@/slices/Maintenance/RiskQuestion.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { DataMenu } from '@/routes/url-path';
import { confirm } from '@/components/Confirmation';
import Toast from '@/components/CogoToast';
import moment from '@/utils/moment';
import PropTypes from 'prop-types';
import Accordion from '@/components/Accordion';
import ShowDetail from '@/components/ShowDetail';
import ContentLayout from '@/components/ContentLayout';

function Detail(props) {
  const { ableToDelete, ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { detail, statusDetail, statusDelete, statusDdlSection } = useSelector(
    (state) => state.riskQuestion
  );
  const [section, setSection] = useState([]);

  const isExpired = detail.endDate ? moment(detail.endDate).isBefore(moment()) : false;

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail', 'ddlSection', 'statusDdlSection']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!id) return;

      const detail = await dispatch(getDetail(id)).unwrap();
      if (detail?.code) {
        const uniqueSections = generateSectQuestion(detail);
        setSection(uniqueSections);
      }
    };
    void exec();
  }, [id]);

  console.log('section', section);
  const onDelete = () => {
    confirm({
      message: t('confirmDelete'),
      onConfirm: async () => {
        await dispatch(deleteData(detail.code)).unwrap();
        Toast.success(t('waitingApproval'));
        void navigate(DataMenu.MNU_MNT_RISK_QUEST.path);
        dispatch(resetData('statusDelete'));
      },
    }).catch(() => {});
  };

  return (
    <ContentLayout>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <ShowDetail
            data={dataColumn(detail)}
            loading={isAnyLoading(statusDetail, statusDdlSection)}
          />
          <Box mt={'2.5rem'}>
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={600}>
                {t('configQuestion')}
              </Typography>
              <Box mt={'0.5rem'}>
                {section?.map((item) => (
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
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          {!isExpired && (
            <>
              {ableToUpdate && (
                <Button
                  variant="contained"
                  onClick={() => {
                    void navigate(`${DataMenu.MNU_MNT_RISK_QUEST.path}/edit/${detail.code}`);
                  }}
                  disabled={isAnyLoading(statusDetail)}
                >
                  {t('edit')}
                </Button>
              )}
              {ableToDelete && (
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={onDelete}
                  loading={isAnyLoading(statusDelete)}
                  disabled={isAnyLoading(statusDetail)}
                >
                  {t('remove')}
                </Button>
              )}
            </>
          )}
          <Button
            variant="contained"
            disabled={isAnyLoading(statusDetail)}
            onClick={() => {
              void navigate(DataMenu.MNU_MNT_RISK_QUEST.path);
            }}
          >
            {t('back')}
          </Button>
        </CardActions>
      </Card>
    </ContentLayout>
  );
}
Detail.propTypes = {
  ableToDelete: PropTypes.bool,
  ableToUpdate: PropTypes.bool,
};
export default Detail;
