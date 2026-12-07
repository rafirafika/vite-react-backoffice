import { DataMenu } from '@/routes/url-path.js';
import PaidIcon from '@mui/icons-material/Paid';
import ContactsIcon from '@mui/icons-material/Contacts';
import DashboardIcon from '@mui/icons-material/Dashboard';
import StorefrontIcon from '@mui/icons-material/Storefront';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import CollectionsBookmarkIcon from '@mui/icons-material/CollectionsBookmark';
import SettingsApplicationsIcon from '@mui/icons-material/SettingsApplications';
export const rolesMenu = {
  admin: [],
};

export const logoMenu = [
  {
    code: DataMenu.MNU_DASHBOARD.id,
    icon: DashboardIcon,
  },
  {
    code: DataMenu.MNU_CUSTOMER.id,
    icon: ContactsIcon,
  },
  {
    code: DataMenu.MNU_MYTASK.id,
    icon: AssignmentIcon,
  },
  {
    code: DataMenu.MNU_TRANSACTION.id,
    icon: PaidIcon,
  },
  {
    code: DataMenu.MNU_MAINTENANCE.id,
    icon: SettingsApplicationsIcon,
  },
  {
    code: DataMenu.MNU_MARKETING.id,
    icon: StorefrontIcon,
  },
  {
    code: DataMenu.MNU_SECURITY.id,
    icon: AdminPanelSettingsIcon,
  },
  {
    code: DataMenu.MNU_REPORT.id,
    icon: CollectionsBookmarkIcon,
  },
];
export default rolesMenu;
