import {
  Box,
  Card,
  Stack,
  Table,
  Button,
  Divider,
  TableRow,
  TableHead,
  TableBody,
  CardContent,
  CardActions,
  TableContainer,
} from '@mui/material';
import {
  resetData,
  getDetail,
  updateData,
  getAllMenu,
  getRoleMenu,
} from '@/slices/Security/RoleMng.slice';
import { isAnyLoading, checkEmpty, messagesCheckEmpty } from '@/utils/function';
import { useEffect, useState, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TableCellV2 } from '@/components/Styled/table';
import { CollapseRow } from './component';
import { DataMenu } from '@/routes/url-path';
import Input from '@/components/Input/input';
import Toast from '@/components/CogoToast';
import Loader from '@/components/Loader';
import FormRow from '@/components/FormRow';
import isEqual from 'lodash/isEqual';
import PropTypes from 'prop-types';
import PageLoader from '@/components/PageLoader';
import AppBarLayout from '@/components/AppBarLayout';
import ContentLayout from '@/components/ContentLayout';
import InputAlphaNum from '@/components/Input/input-alphanum';

function CreateEdit(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const { t } = useTranslation();
  const { statusDetail, statusSubmit, statusAllMenu, statusRoleMenu } = useSelector(
    (state) => state.roleMng
  );
  const [oldForm, setOldForm] = useState({});
  const [form, setForm] = useState({
    id: '',
    name: '',
  });
  const [error, setError] = useState({
    id: '',
    name: '',
  });
  const [userMenu, setUserMenu] = useState([]);
  const [oldUserMenu, setOldUserMenu] = useState([]);

  const isFormEqual = isEqual(oldForm, form) && isEqual(oldUserMenu, userMenu);
  const loadData = isAnyLoading(statusDetail, statusAllMenu, statusRoleMenu);

  useLayoutEffect(() => {
    dispatch(
      resetData([
        'detail',
        'allMenu',
        'roleMenu',
        'respSubmit',
        'statusDetail',
        'statusSubmit',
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
      const nextAllMenu = addStatus(allMenu);
      const detail = await dispatch(getDetail(id)).unwrap();
      if (detail?.id) {
        const temp = {
          id: detail.id ?? '',
          name: detail.name ?? '',
        };
        setOldForm({ ...temp });
        setForm({ ...temp });

        const roleMenu = await dispatch(getRoleMenu(detail.id)).unwrap();
        const roleKeyMenu = new Set(roleMenu.map((item) => item.menuId));
        for (const item of nextAllMenu) {
          let hasActiveChild = false;
          for (const chd of item.submenus) {
            if (roleKeyMenu.has(chd.id)) {
              const dataRoleKeyMenu = roleMenu.find((item) => item.menuId === chd.id);
              chd.read = dataRoleKeyMenu.read ?? false;
              chd.create = dataRoleKeyMenu.create ?? false;
              chd.update = dataRoleKeyMenu.update ?? false;
              chd.delete = dataRoleKeyMenu.delete ?? false;
              hasActiveChild = true;
            }
          }
          item.status = hasActiveChild;
        }
      }
      setUserMenu(structuredClone(nextAllMenu));
      setOldUserMenu(structuredClone(nextAllMenu));
    };

    void exec();
  }, [id]);

  const addStatus = (data) => {
    return data.map((parent) => ({
      ...parent,
      status: false,
      submenus: parent.submenus.map((chd) => ({
        ...chd,
        status: false,
      })),
    }));
  };
  const onChange = (e) => {
    const { name, value } = e;
    setForm((prevState) => ({
      ...prevState,
      [name]: value,
    }));

    setError((prevState) => (name in prevState ? { ...prevState, [name]: '' } : prevState));
  };

  const handleCheckParent = (item, checked) => {
    item.status = checked;
    item.submenus = (item.submenus ?? []).map((sub) => ({
      ...sub,
      read: checked,
      create: checked,
      update: checked,
      delete: checked,
    }));
  };

  const handleCheckChild = (item, value, checked, isViewOnly) => {
    for (const chd of item.submenus) {
      if (chd.id === value) {
        chd.read = checked;
        chd.create = isViewOnly ? false : checked;
        chd.update = isViewOnly ? false : checked;
        chd.delete = isViewOnly ? false : checked;
        item.status = item.submenus.some(
          (item) => item.read || item.create || item.update || item.delete
        );
      }
    }
  };
  const onCheckRole = (e) => {
    const { name, value, checked } = e;
    const nextUserMenu = structuredClone(userMenu);

    for (const item of nextUserMenu) {
      if (name === 'parent') {
        if (item.id === value) {
          handleCheckParent(item, checked);
        }
      } else {
        const isViewOnly = name === 'childViewOnly';
        handleCheckChild(item, value, checked, isViewOnly);
      }
    }

    setUserMenu(nextUserMenu);
  };
  const onSubmit = async () => {
    const isValid = checkEmpty(error, form);
    const hasAnyTrue = userMenu.some(
      (parent) => parent.status || parent.submenus.some((chd) => chd.status)
    );
    if (!isValid || !hasAnyTrue) {
      if (!isValid) setError({ ...messagesCheckEmpty(error, form) });
      if (!hasAnyTrue) Toast.error('The Role must have at least 1 menu ');
      return;
    }
    const dataToSend = {
      id: form.id,
      menu: userMenu.flatMap((parent) =>
        parent.submenus
          .filter((chd) => chd.read || chd.create || chd.update || chd.delete)
          .map((itm) => ({
            menuId: itm.id,
            read: itm.read,
            create: itm.create,
            update: itm.update,
            delete: itm.delete,
          }))
      ),
    };
    console.log('dataToSend', dataToSend);
    await dispatch(updateData(dataToSend)).unwrap();
    Toast.success(t('waitingApproval'));
    void navigate(DataMenu.MNU_SECURITY_ROLE.path);
  };

  const renderBody = () => {
    if (loadData || !userMenu?.length) {
      return [
        <TableRow key={'empty'}>
          <TableCellV2 colSpan="3" align="center">
            {loadData ? <Loader /> : t('empty')}
          </TableCellV2>
        </TableRow>,
      ];
    }

    return userMenu.map((row) => <CollapseRow key={row.id} row={row} onCheck={onCheckRole} />);
  };

  return (
    <>
      <PageLoader open={isAnyLoading(statusSubmit)} loadingText={t('savingInProgress')} />
      <ContentLayout>
        <Card variant="outlined">
          <CardContent sx={{ padding: '1.5rem' }}>
            <Stack spacing={2}>
              <FormRow title={t('code') + '*'} alignItems="center">
                <InputAlphaNum
                  name="id"
                  maxLength={40}
                  value={form.id}
                  disabled={true}
                  error={error.id}
                  onChange={onChange}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
              <FormRow
                title={t('name') + '*'}
                alignItems="center"
                inputSize={{ xs: 12, md: 10, lg: 6 }}
              >
                <Input
                  name="name"
                  disabled={true}
                  maxLength={100}
                  value={form.name}
                  error={error.name}
                  onChange={onChange}
                  loading={isAnyLoading(statusDetail)}
                />
              </FormRow>
            </Stack>
            <Box mt={'1.5rem'}>
              <AppBarLayout header={t('accessRightMenu')}>
                <TableContainer>
                  <Table
                    sx={(theme) => ({
                      '& .MuiTableCell-head': {
                        borderBottom: `2px dotted ${theme.palette.primary.main}`,
                      },
                    })}
                  >
                    <TableHead>
                      <TableRow>
                        <TableCellV2 width={50} />
                        <TableCellV2>{t('listMenu')}</TableCellV2>
                        <TableCellV2 width={200} align="center">
                          {t('access')}
                        </TableCellV2>
                      </TableRow>
                    </TableHead>
                    <TableBody>{renderBody()}</TableBody>
                  </Table>
                </TableContainer>
              </AppBarLayout>
            </Box>
          </CardContent>
          <Divider />
          <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
            {ableToUpdate && (
              <Button
                variant="contained"
                onClick={onSubmit}
                loading={isAnyLoading(statusSubmit)}
                disabled={isAnyLoading(statusDetail) || isFormEqual}
              >
                {t('update')}
              </Button>
            )}
            <Button
              variant="contained"
              disabled={isAnyLoading(statusSubmit)}
              onClick={() => {
                void navigate(DataMenu.MNU_SECURITY_ROLE.path);
              }}
            >
              {t('back')}
            </Button>
          </CardActions>
        </Card>
      </ContentLayout>
    </>
  );
}
CreateEdit.propTypes = {
  ableToUpdate: PropTypes.bool,
};
export default CreateEdit;
