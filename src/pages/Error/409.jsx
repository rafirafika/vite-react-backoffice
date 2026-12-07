import { Chip, Button, Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { login } from '@/slices/Auth.slice.js';
import CenterContainer from '@/components/CenterContainer';
import image409 from '@/assets/images/409.png';
import HelpIcon from '@mui/icons-material/Help';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';

function ServerError() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  return (
    <CenterContainer style={{ width: '100vw', height: '100vh' }}>
      <Box textAlign={'center'}>
        <Box>
          <img src={image409} alt="error 409" width={250} />
        </Box>
        <Box>
          <Chip color="secondary" icon={<HelpIcon />} label="&nbsp;session terminated&emsp;" />
          <Box mt={'1rem'}>
            <Typography variant="h6" style={{ lineHeight: 1 }}>
              Your session has been terminated because your account was accessed from another device
            </Typography>
            <Typography variant="caption">Please relogin to renew your session</Typography>
          </Box>
          <Box mt={'1rem'}>
            <Button
              startIcon={<ExitToAppIcon />}
              size="small"
              onClick={async () => {
                const resp = await dispatch(login()).unwrap();
                globalThis.location.href = resp.url;
              }}
              color="primary"
              variant="contained"
            >
              {t('login')}
            </Button>
          </Box>
        </Box>
      </Box>
    </CenterContainer>
  );
}

export default ServerError;
