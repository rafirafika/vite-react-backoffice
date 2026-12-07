import { useTranslation } from 'react-i18next';
import { Chip, Button, Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { DataMenu } from '@/routes/url-path.js';
import CenterContainer from '@/components/CenterContainer';
import image500 from '@/assets/images/500.png';
import ErrorIcon from '@mui/icons-material/Error';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import HistoryIcon from '@mui/icons-material/History';

function ServerError() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <CenterContainer style={{ width: '100vw', height: '100vh' }}>
      <Box textAlign={'center'}>
        <Box>
          <img src={image500} alt="error 500" width={250} />
        </Box>
        <Box>
          <Chip color="secondary" icon={<ErrorIcon />} label="&nbsp;Service Error&emsp;" />
          <Box mt={'1rem'}>
            <Typography variant="h6" style={{ lineHeight: 1 }}>
              Sure isn't not a problem we can't solve
            </Typography>
            <Typography variant="caption">
              We're trying to solve a problem. You'll see, it'll be better in a short time
            </Typography>
          </Box>
          <Box mt={'1rem'} className="flexCenter">
            <Button
              startIcon={<HistoryIcon />}
              size="small"
              onClick={() => {
                void navigate(-1);
              }}
              color="primary"
              variant="contained"
            >
              {t('back')}
            </Button>
            &nbsp;
            <Button
              startIcon={<HomeWorkIcon />}
              size="small"
              onClick={() => {
                void navigate(DataMenu.MNU_DASHBOARD.path);
              }}
              color="primary"
              variant="contained"
            >
              {t('backHome')}
            </Button>
          </Box>
        </Box>
      </Box>
    </CenterContainer>
  );
}

export default ServerError;
