import { Chip, Button, Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { DataMenu } from '@/routes/url-path.js';
import CenterContainer from '@/components/CenterContainer';
import image404 from '@/assets/images/404.png';
import HelpIcon from '@mui/icons-material/Help';
import HomeWorkIcon from '@mui/icons-material/HomeWork';

function ServerError() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <CenterContainer style={{ width: '100vw', height: '100vh' }}>
      <Box textAlign={'center'}>
        <Box>
          <img src={image404} alt="error 500" width={250} />
        </Box>
        <Box>
          <Chip color="secondary" icon={<HelpIcon />} label="&nbsp;404&emsp;" />
          <Box mt={'1rem'}>
            <Typography variant="h6" style={{ lineHeight: 1 }}>
              This is not the page you are looking for!
            </Typography>
            <Typography variant="caption">
              The link may be faulty or the page moved. Return to the main page to find the page you
              are looking for.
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
