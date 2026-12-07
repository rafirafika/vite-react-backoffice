import { ucfirst, isAnyError, isAnyLoading, isAnySuccess, c_datetime } from '@/utils/function';
import { renderLoading, renderNoTaskList } from './component';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Stack, Typography, Link } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DataMenu } from '@/routes/url-path';
import { getList } from '@/slices/MyTask/ApprovalMaintenance.slice';
import TablePagination from '@/components/TablePagination';

const MaintenanceTask = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { list, statusList } = useSelector((state) => state.approvalMaintenance);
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
          {t('approvalMaintenance')}
        </Typography>
        {sortedData?.length > 0 && (
          <Link href={DataMenu.MNU_TASK_APPRV_MAINTENACE.path} variant="body2" color="info">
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
            onClick={(row) => navigate(`${DataMenu.MNU_TASK_APPRV_MAINTENACE.path}/show/${row.id}`)}
            dataMaping={[
              {
                label: t('dateTime'),
                width: 250,
                key: 'createdDate',
                child: (row) => c_datetime(row.createdDate),
              },
              {
                label: t('module'),
                width: 600,
                key: 'moduleDesc',
              },
              {
                label: t('type'),
                width: 150,
                key: 'type',
                child: (row) => ucfirst(row?.type),
              },
            ]}
          />
        );
      })()}
    </Stack>
  );
};

export default MaintenanceTask;
