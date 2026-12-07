import {
  Box,
  Card,
  Grid,
  Paper,
  Stack,
  Modal,
  Button,
  Divider,
  Tooltip,
  Typography,
  CardContent,
  CardActions,
} from '@mui/material';
import { useEffect, useLayoutEffect, useState } from 'react';
import { isAnyLoading, ucfirst, isValidDomain } from '@/utils/function';
import { getDetail, resetData, getMaxData } from '@/slices/Marketing/PurchaseGuide.slice';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getWhiteDomain } from '@/slices/Maintenance/SysConfig.slice';
import { DataMenu } from '@/routes/url-path';
import { MOBILE } from './index';
import Toast from '@/components/CogoToast';
import PropTypes from 'prop-types';
import playVideo from '@/assets/images/play.png';
import ShowDetail from '@/components/ShowDetail';
import ReactPlayer from 'react-player';
import ContentLayout from '@/components/ContentLayout';
import imgRestricted from '@/assets/images/domain-restricted.png';

export const VIDEOTYPE = 'video';

function Detail(props) {
  const { ableToUpdate } = props;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const [openData, setOpenData] = useState({ type: '', data: null });
  const { detail, statusDetail, statusDelete, statusMaxData, maxData } = useSelector(
    (state) => state.purchaseGuide
  );
  const { whiteDomain, statusGetWhiteDomain } = useSelector((state) => state.sysConfig);
  const maxImg = id === MOBILE ? maxData?.mobileMaxItem : maxData?.webMaxItem;
  const onLoadData = isAnyLoading(statusDetail, statusMaxData, statusGetWhiteDomain);

  useLayoutEffect(() => {
    dispatch(resetData(['statusDetail', 'detail']));
  }, []);

  useEffect(() => {
    if (!id) return;
    dispatch(getWhiteDomain());
    dispatch(getMaxData());
    dispatch(getDetail(id));
  }, [id]);

  const renderImageList = () => {
    return (
      <Grid container spacing={1} pt={2}>
        {detail?.map((item) => {
          const isValid = isValidDomain(item.itemUrl, whiteDomain);
          let validImage = item?.itemType === VIDEOTYPE ? playVideo : item.itemUrl;
          if (!isValid) {
            validImage = imgRestricted;
          }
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
                  <Tooltip
                    arrow
                    title={t(item?.itemType === VIDEOTYPE ? 'clickToPlay' : 'clickViewImg')}
                  >
                    <button
                      type="button"
                      disabled={!isValid}
                      className="btnToDiv wraperBgImage"
                      onClick={() => setOpenData({ type: item.itemType, data: item.itemUrl })}
                      style={{
                        backgroundImage: `url(${validImage})`,
                        ...(isValid ? {} : styleInvalid),
                      }}
                    />
                  </Tooltip>

                  <Box className="wordBreakAll">
                    <Typography variant="overline" color="textSecondary" lineHeight={0}>
                      {t(item?.itemType === VIDEOTYPE ? 'videoUrl' : 'imgUrl')}
                    </Typography>
                    <Typography variant="subtitle2">{item.itemUrl}</Typography>
                  </Box>
                  <Box className="wordBreakAll">
                    <Typography variant="overline" color="textSecondary" lineHeight={0}>
                      {t('type')}
                    </Typography>
                    <Typography variant="subtitle2">{ucfirst(item.itemType)}</Typography>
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
      { label: t('maxData'), value: maxImg },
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
                void navigate(`${DataMenu.MNU_MKT_PURCHASE_GUIDE.path}/edit/${id}`);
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
              void navigate(DataMenu.MNU_MKT_PURCHASE_GUIDE.path);
            }}
          >
            {t('back')}
          </Button>
        </CardActions>
      </Card>
      <Modal
        open={Boolean(openData.data)}
        data-testid="modal-view-logo"
        onClose={() => setOpenData({ type: '', data: null })}
      >
        <Box className="modalWrapper">
          {openData.type === 'image' && (
            <img
              src={openData.data}
              alt="(｡•́︿•̀｡)"
              className="imgFullFit"
              onError={(e) => {
                e.currentTarget.onerror = null;
                Toast.error(t('unableLoadImg'));
                setOpenData({ type: '', data: null });
              }}
            />
          )}
          {openData.type === 'video' && (
            <Box className="videoWrapper">
              <ReactPlayer
                src={openData.data}
                controls
                width="100%"
                height="100%"
                autoPlay
                config={{
                  youtube: {
                    referrerpolicy: 'strict-origin-when-cross-origin',
                  },
                }}
              />
            </Box>
          )}
        </Box>
      </Modal>
    </ContentLayout>
  );
}
Detail.propTypes = {
  ableToUpdate: PropTypes.bool,
};
export default Detail;
