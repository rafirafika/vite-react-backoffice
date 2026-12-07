import { useMemo } from 'react';
import { Divider } from '@mui/material';
import { DataMenu } from '@/routes/url-path';
import { getDecryptMenu } from '@/utils/function';
import Summary from './summarry';
import ContentLayout from '@/components/ContentLayout';
import MaintenanceTask from './task-maintenance';
import DueDiligenceTask from './task-due-diligence';

function Home() {
  const menuRole = getDecryptMenu();
  const showEcddTask = useMemo(() => {
    if (!menuRole?.length) return false;
    return menuRole?.some((item) => item.code === DataMenu.MNU_TASK_DUE_DILIGENCE.id) ?? false;
  }, [menuRole]);

  const showMtcTask = useMemo(() => {
    if (!menuRole?.length) return false;
    return menuRole?.some((item) => item.code === DataMenu.MNU_TASK_APPRV_MAINTENACE.id) ?? false;
  }, [menuRole]);

  return (
    <ContentLayout showBreadCrumb={false}>
      <Summary />
      {showEcddTask && (
        <>
          <Divider sx={{ mt: '2rem', mb: '1rem' }} />
          <DueDiligenceTask />
        </>
      )}
      {showMtcTask && (
        <>
          <Divider sx={{ mt: '2rem', mb: '1rem' }} />
          <MaintenanceTask />
        </>
      )}
    </ContentLayout>
  );
}
export default Home;
