import { Stack, Button, ButtonGroup, Typography } from '@mui/material';
import { getMobileMaxImg, getWebMaxImg } from '@/slices/Maintenance/SysConfig.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { isAnyLoading } from '@/utils/function';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import Loader from '@/components/Loader';
import PropTypes from 'prop-types';
import ContentLayout from '@/components/ContentLayout';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import TablePagination from '@/components/TablePagination';

function LandingPage(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { path } = props;
  const { statusGetWebMaxImg, statusGetMobileMaxImg, webMaxImg, mobileMaxImg } = useSelector(
    (state) => state.sysConfig
  );

  const otherBreadCrumb = [
    <Typography variant="subtitle1" key="list">
      {t('list')}
    </Typography>,
  ];

  useEffect(() => {
    dispatch(getWebMaxImg());
    dispatch(getMobileMaxImg());
  }, []);

  const data = [
    {
      name: 'web',
      content: isAnyLoading(statusGetWebMaxImg) ? <Loader /> : (webMaxImg?.value ?? 0),
    },
    {
      name: 'mobile',
      content: isAnyLoading(statusGetMobileMaxImg) ? <Loader /> : (mobileMaxImg?.value ?? 0),
    },
  ];

  const renderAction = (row) => {
    return (
      <ButtonGroup variant="text" size="small">
        {ableToUpdate && (
          <Button
            onClick={(e) => {
              e.stopPropagation();
              void navigate(`${path}/edit/${row.name}`);
            }}
          >
            <EditSquareIcon sx={{ fontSize: '1.25rem' }} />
          </Button>
        )}
      </ButtonGroup>
    );
  };
  return (
    <ContentLayout otherBreadCrumb={otherBreadCrumb}>
      <Stack spacing={2} marginBottom={'1rem'} marginTop={'1.5rem'}>
        <TablePagination
          keyBody="name"
          dataRaw={data ?? []}
          onClick={(row) => navigate(`${path}/show/${row.name}`)}
          dataMaping={[
            {
              label: t('channel'),
              hAlign: 'center',
              bAlign: 'center',
              width: 200,
              key: 'name',
              child: (row) => row.name?.toUpperCase(),
            },
            {
              label: t('maxImg'),
              hAlign: 'center',
              bAlign: 'center',
              width: 200,
              key: 'content',
            },
            ...(ableToUpdate
              ? [
                  {
                    label: t('action'),
                    key: 'action',
                    width: 150,
                    hAlign: 'center',
                    bAlign: 'center',
                    child: (row) => renderAction(row),
                  },
                ]
              : []),
          ]}
        />
      </Stack>
    </ContentLayout>
  );
}
LandingPage.propTypes = {
  path: PropTypes.string,
  ableToUpdate: PropTypes.bool,
};
export default LandingPage;
