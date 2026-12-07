import {
  Box,
  Card,
  Grid,
  Paper,
  Stack,
  Button,
  Divider,
  Tooltip,
  Typography,
  CardContent,
  CardActions,
} from '@mui/material';
import {
  getWebMaxImg,
  getWhiteDomain,
  getMobileMaxImg,
} from '@/slices/Maintenance/SysConfig.slice';
import { useEffect, useLayoutEffect, useState } from 'react';
import { isAnyLoading, isValidDomain } from '@/utils/function';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { getDetail, resetData } from '@/slices/Marketing/LandingPage.slice';
import { useTranslation } from 'react-i18next';
import { DataMenu } from '@/routes/url-path';
import ViewImage from '@/components/ModalViewLogo';
import PropTypes from 'prop-types';
import ShowDetail from '@/components/ShowDetail';
import ContentLayout from '@/components/ContentLayout';
import imgRestricted from '@/assets/images/domain-restricted.png';

function Detail(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const [openImg, setOpenImg] = useState(null);
  const { detail, statusDetail, statusDelete } = useSelector((state) => state.landingPage);
  const {
    webMaxImg,
    whiteDomain,
    mobileMaxImg,
    statusGetWebMaxImg,
    statusGetWhiteDomain,
    statusGetMobileMaxImg,
  } = useSelector((state) => state.sysConfig);
  const maxImg = id === 'mobile' ? mobileMaxImg?.value : webMaxImg?.value;
  const onLoadData = isAnyLoading(
    statusDetail,
    statusGetWebMaxImg,
    statusGetWhiteDomain,
    statusGetMobileMaxImg
  );

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail']));
  }, []);

  useEffect(() => {
    if (!id) return;
    dispatch(getWhiteDomain());
    const action = id === 'web' ? getWebMaxImg() : getMobileMaxImg();
    dispatch(action);
    dispatch(getDetail(id));
  }, [id]);

  const renderImageList = () => {
    return (
      <Grid container spacing={1} pt={2}>
        {detail?.map((item) => {
          const isValid = isValidDomain(item.imageUrl, whiteDomain);
          const validImage = isValid ? item.imageUrl : imgRestricted;
          const styleInvalid = {
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
          };
          return (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }} key={item.id} data-testid="info-wrapper">
              <Paper
                elevation={0}
                square={false}
                variant="outlined"
                sx={{ padding: '1.5rem', background: '#f8fafc', height: '100%' }}
              >
                <Stack spacing={2} sx={{ height: '100%' }}>
                  <Tooltip arrow title={t('clickViewImg')}>
                    <button
                      type="button"
                      disabled={!isValid}
                      className="btnToDiv wraperBgImage"
                      onClick={() => setOpenImg(item.imageUrl)}
                      style={{
                        backgroundImage: `url(${validImage})`,
                        ...(isValid ? {} : styleInvalid),
                      }}
                    />
                  </Tooltip>

                  <Box className="wordBreakAll">
                    <Typography variant="overline" color="textSecondary" lineHeight={0}>
                      {t('imgUrl')}
                    </Typography>
                    <Typography variant="subtitle2">{item.imageUrl}</Typography>
                  </Box>
                  <Box className="wordBreakAll">
                    <Typography variant="overline" color="textSecondary" lineHeight={0}>
                      {t('urlLandPage')}
                    </Typography>
                    <Typography variant="subtitle2">{item.articleUrl}</Typography>
                  </Box>
                  <Box className="wordBreakAll">
                    <Typography variant="overline" color="textSecondary" lineHeight={0}>
                      {t('indexNo')}
                    </Typography>
                    <Typography variant="subtitle2">{item.index}</Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    );
  };

  const generateData = () => {
    return [
      { label: t('channel'), value: id?.toUpperCase() },
      { label: t('maxImg'), value: maxImg },
    ];
  };

  return (
    <ContentLayout>
      <Card variant="outlined">
        <CardContent sx={{ padding: '1.5rem' }}>
          <ShowDetail data={generateData()} loading={onLoadData} />
          <br />
          {renderImageList()}
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'end', padding: '1rem !important' }}>
          {ableToUpdate && (
            <Button
              variant="contained"
              onClick={() => {
                void navigate(`${DataMenu.MNU_MKT_LANDPAGE.path}/edit/${id}`);
              }}
              disabled={isAnyLoading(statusDetail, statusDelete)}
            >
              {t('edit')}
            </Button>
          )}
          <Button
            variant="contained"
            disabled={isAnyLoading(statusDetail, statusDelete)}
            onClick={() => {
              void navigate(DataMenu.MNU_MKT_LANDPAGE.path);
            }}
          >
            {t('back')}
          </Button>
        </CardActions>
      </Card>
      <ViewImage openImg={openImg} onClose={() => setOpenImg(null)} />
    </ContentLayout>
  );
}
Detail.propTypes = {
  ableToUpdate: PropTypes.bool,
};
export default Detail;
