import { Stack, Typography } from '@mui/material';
import Loader from '@/components/Loader';
import NoDataFound from '@/assets/images/tasklist.png';

export const renderNoTaskList = () => {
  return (
    <Stack justifyContent={'center'} textAlign={'center'}>
      <img src={NoDataFound} alt="(｡•́︿•̀｡)" width={180} style={{ margin: 'auto' }} />
      <Typography variant="overline" color="textDisabled" fontWeight={500}>
        No tasks awaiting approval
      </Typography>
    </Stack>
  );
};

export const renderLoading = () => {
  return (
    <Stack justifyContent={'center'} textAlign={'center'}>
      <Loader type="digital" />
      <Typography variant="overline" color="textDisabled" fontWeight={500}>
        Loading approval tasks…
      </Typography>
    </Stack>
  );
};
