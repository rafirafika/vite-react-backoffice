import { Card, CardContent, Typography, Grid, Divider } from '@mui/material';
import { dataColumn, dataDateBy, roleAccessMenu } from '@/pages/Security/RoleMng/data-column';
import { getDetail, resetData, getAllMenu } from '@/slices/Security/RoleMng.slice';
import { useEffect, useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ucfirst, isAnyLoading } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DataMenu } from '@/routes/url-path';
import Toast from '@/components/CogoToast';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';

const ApprovalRole = (props) => {
  const { detail } = props;
  const {
    detail: detailRole,
    allMenu,
    statusDetail,
    statusAllMenu,
  } = useSelector((state) => state.roleMng);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const isEdit = detail?.type === 'update';
  const isCreate = detail?.type === 'create';

  const loadData = isAnyLoading(statusDetail, statusAllMenu);

  useLayoutEffect(() => {
    dispatch(resetData(['detail', 'allMenu', 'statusDetail', 'statusAllMenu']));
  }, []);

  useEffect(() => {
    const exec = async () => {
      const idRole = detail?.originalData?.[0]?.roleId;
      await dispatch(getDetail(idRole)).unwrap();

      const allMenu = await dispatch(getAllMenu()).unwrap();
      if (!allMenu?.length) {
        Toast.error(t('menuNotFound'));
        void navigate(DataMenu.MNU_SECURITY_ROLE.path);
      }
    };

    if (!detail?.originalData?.[0]?.roleId) {
      Toast.error(t('roleNotFound'));
      void navigate(DataMenu.MNU_TASK_APPRV_MAINTENACE.path);
      return;
    }
    void exec();
  }, [detail]);

  const renderCardInfo = (header, data) => {
    const labelSize = { xs: 12, sm: 3, md: isEdit ? 4 : 3, lg: isEdit ? 4 : 2 };
    const valueSize = { xs: 12, sm: 9, md: isEdit ? 8 : 9, lg: isEdit ? 8 : 10 };

    const nextAllMenu = structuredClone(allMenu);
    const roleMenu = data;
    const roleKeyMenu = new Set(roleMenu.map((item) => item.menuId));
    for (const item of nextAllMenu) {
      let hasActiveChild = false;
      for (const chd of item.submenus) {
        if (roleKeyMenu.has(chd.id)) {
          const dataRoleKeyMenu = roleMenu.find((item) => item.menuId === chd.id);
          chd.read = dataRoleKeyMenu.read ?? false;
          chd.create = dataRoleKeyMenu.create ?? false;
          chd.delete = dataRoleKeyMenu.delete ?? false;
          chd.update = dataRoleKeyMenu.update ?? false;
          hasActiveChild = true;
        }
      }
      item.status = hasActiveChild;
    }

    let dateByInfo = data?.length > 0 ? { ...data[0] } : {};

    return (
      <Card variant="outlined" sx={{ borderRadius: '4px' }} id={header}>
        <CardContent sx={{ padding: '0.75rem 1rem' }}>
          <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
            {header}
          </Typography>
        </CardContent>
        <Divider />
        <CardContent>
          <ShowDetail data={dataColumn(detailRole)} labelSize={labelSize} valueSize={valueSize} />
          {roleAccessMenu(nextAllMenu, loadData)}
        </CardContent>
        <Divider />
        <CardContent>
          <ShowDetail
            data={dataDateBy(dateByInfo, true, !isCreate)}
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
ApprovalRole.propTypes = {
  detail: PropTypes.object,
};
export default ApprovalRole;
