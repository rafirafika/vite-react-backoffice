import { c_datetime, isAnyLoading, isAnySuccess, isAnyError } from '@/utils/function';
import { renderLoading, renderNoTaskList } from './component';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Stack, Typography, Link } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DataMenu } from '@/routes/url-path';
import { getList } from '@/slices/MyTask/DueDiligence.slice';
import TablePagination from '@/components/TablePagination';

const DueDiligenceTask = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { list, statusList } = useSelector((state) => state.dueDiligence);
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    dispatch(getList({ size: 5 }));
    const interval = setInterval(() => {
      dispatch(getList({ size: 5 }));
      setRefresh(true);
    }, [10000]);

    return () => {
      setRefresh(false);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (isAnySuccess(statusList) || isAnyError(statusList)) {
      setRefresh(false);
    }
  }, [statusList]);

  const sortedData = useMemo(() => {
    if (!list?.data?.length) return [];
    return list?.data;
  }, [list]);

  return (
    <Stack gap={'0.5rem'}>
      <Stack direction={'row'} gap={'1rem'} justifyContent={'space-between'} alignItems={'center'}>
        <Typography variant="subtitle1" color="primary" fontWeight={600}>
          {t('dueDiligenceApproval')}
        </Typography>
        {sortedData?.length > 0 && (
          <Link href={DataMenu.MNU_TASK_DUE_DILIGENCE.path} variant="body2" color="info">
            {t('goToApprovalList')}
          </Link>
        )}
      </Stack>
      {(() => {
        if (isAnyLoading(statusList) && !refresh && !sortedData?.length) {
          return renderLoading();
        } else if (!sortedData?.length && (refresh || !isAnyLoading(statusList))) {
          return renderNoTaskList();
        }
        return (
          <TablePagination
            keyBody="id"
            dataRaw={sortedData ?? []}
            onClick={(row) =>
              navigate(`${DataMenu.MNU_TASK_DUE_DILIGENCE.path}/show/${row.masterId}`)
            }
            dataMaping={[
              {
                label: t('submitDate'),
                width: 170,
                key: 'ecddSubmitDate',
                child: (row) => c_datetime(row.ecddSubmitDate),
              },
              {
                label: t('identityNo'),
                width: 200,
                key: 'idNo',
              },
              {
                label: t('customerName'),
                width: 250,
                key: 'name',
              },
              {
                label: t('email'),
                width: 250,
                key: 'email',
              },
              {
                label: t('mobileNo'),
                width: 150,
                key: 'mobileNo',
              },
            ]}
          />
        );
      })()}
    </Stack>
  );
};

export default DueDiligenceTask;
