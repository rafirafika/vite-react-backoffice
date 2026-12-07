import { getDecryptLogoComp } from '@/utils/function';
import { useTranslation } from 'react-i18next';
import { Box, Stack, Paper, Button, Container, Typography } from '@mui/material';
import PropTypes from 'prop-types';

function MyForm(props) {
  const { t } = useTranslation();
  const { loading, onSubmit = () => {} } = props;

  const onSave = (event) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form onSubmit={onSave}>
      <Container sx={{ width: { xs: '100%', sm: 500, md: 500, lg: 550 } }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3, md: 3, lg: 5 },
            border: 'none',
            boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
            borderRadius: 0,
          }}
        >
          <Stack gap={3}>
            <Box>
              <img
                alt="logo"
                src={`data:image/png;base64,${getDecryptLogoComp().logoLogin}`}
                style={{
                  width: '60%',
                }}
              />
            </Box>
            <Stack gap={1} textAlign={'center'} mb={'0.5rem'}>
              <Typography
                color="primary"
                sx={{
                  fontSize: '1.5rem',
                  fontWeight: 500,
                }}
              >
                {t('welcomeback')}
              </Typography>
              <Typography color="textSecondary" sx={{ fontSize: '1rem', fontWeight: 400 }}>
                Click login to continue
              </Typography>
            </Stack>

            <Button
              size="large"
              loading={loading}
              color="primary"
              type="submit"
              variant="contained"
              sx={{ width: 'fit-content', margin: 'auto', minWidth: '15rem', mt: '1rem' }}
            >
              {t('login')}
            </Button>
          </Stack>
        </Paper>
      </Container>
    </form>
  );
}
MyForm.propTypes = {
  loading: PropTypes.bool,
  onSubmit: PropTypes.func,
};
export default MyForm;
