import { Card, Button, Divider, CardContent, CardActions } from '@mui/material';
import { getDetail, resetData, getAllMenu, getRoleMenu } from '@/slices/Security/RoleMng.slice';
import { useEffect, useLayoutEffect, useState } from 'react';
import { dataColumn, roleAccessMenu } from './data-column';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { DataMenu } from '@/routes/url-path';
import Toast from '@/components/CogoToast';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import ContentLayout from '@/components/ContentLayout';

function Detail(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const { detail, statusDetail, statusAllMenu, statusRoleMenu } = useSelector(
    (state) => state.roleMng
  );
  const [userMenu, setUserMenu] = useState([]);
  const loadData = isAnyLoading(statusDetail, statusAllMenu, statusRoleMenu);

  useLayoutEffect(() => {
    dispatch(
      resetData([
        'detail',
        'allMenu',
        'roleMenu',
        'statusDetail',
        'statusAllMenu',
        'statusRoleMenu',
      ])
    );
  }, []);

  useEffect(() => {
    const exec = async () => {
      if (!id) {
        void navigate(DataMenu.MNU_SECURITY_ROLE.path);
        return;
      }
      const allMenu = await dispatch(getAllMenu()).unwrap();
      if (!allMenu?.length) {
        Toast.error(t('menuNotFound'));
        void navigate(DataMenu.MNU_SECURITY_ROLE.path);
        return;
      }
      const nextAllMenu = structuredClone(allMenu);
      const detail = await dispatch(getDetail(id)).unwrap();
      if (detail?.id) {
        const roleMenu = await dispatch(getRoleMenu(detail.id)).unwrap();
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
      }
      setUserMenu(nextAllMenu);
    };

    void exec();
  }, [id]);

  return (
    <ContentLayout>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <ShowDetail data={dataColumn(detail)} loading={loadData} />
          {roleAccessMenu(userMenu, loadData)}
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          {ableToUpdate && (
            <Button
              variant="contained"
              onClick={() => {
                void navigate(`${DataMenu.MNU_SECURITY_ROLE.path}/edit/${detail.id}`);
              }}
              disabled={loadData}
            >
              {t('edit')}
            </Button>
          )}
          <Button
            variant="contained"
            disabled={loadData}
            onClick={() => {
              void navigate(DataMenu.MNU_SECURITY_ROLE.path);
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
  ableToUpdate: PropTypes.bool,
};
export default Detail;
