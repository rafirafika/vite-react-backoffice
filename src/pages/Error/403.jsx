import { Chip, Button, Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DataMenu } from '@/routes/url-path.js';
import CenterContainer from '@/components/CenterContainer';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import image403 from '@/assets/images/403.png';
import HelpIcon from '@mui/icons-material/Help';

function ServerError() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <CenterContainer style={{ width: '100vw', height: '100vh' }}>
      <Box textAlign={'center'}>
        <Box>
          <img src={image403} alt="error 403" width={250} />
        </Box>
        <Box>
          <Chip color="secondary" icon={<HelpIcon />} label="&nbsp;access denied&emsp;" />
          <Box mt={'1rem'}>
            <Typography variant="h6" style={{ lineHeight: 1 }}>
              You do not have permission to access this service.
            </Typography>
            <Typography variant="caption">
              Please contact your administrator to request access.
            </Typography>
          </Box>
          <Box mt={'1rem'}>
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
