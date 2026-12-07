import PropTypes from 'prop-types';
import ApprovalFund from './fund';
import ApprovalBank from './bank';
import ApprovalRole from './role';
import ApprovalCustomer from './customer';
import ApprovalCampaign from './campaign';
import ApprovalNewsFeed from './news-feed';
import ApprovalRiskScore from './risk-score';
import ApprovalLandingPage from './landing-page';
import ApprovalSystemConfig from './system-config';
import ApprovalTemplateNotif from './template-notif';
import ApprovalPageBackground from './page-background';
import ApprovalParameterMtc from './parameter-maintenance';
import ApprovalPurchaseGuide from './purchase-guide';
import ApprovalRiskQuestionnaire from './risk-questionnaire';

const DetailModules = (props) => {
  const { detail } = props;
  const module = detail?.module;

  const listModules = {
    banks: ApprovalBank,
    funds: ApprovalFund,
    feeds: ApprovalNewsFeed,
    campaign: ApprovalCampaign,
    notifications: ApprovalTemplateNotif,

    'role-management': ApprovalRole,
    'risk-category': ApprovalRiskScore,
    'sys-config': ApprovalSystemConfig,
    'landing-page': ApprovalLandingPage,
    'customer-management': ApprovalCustomer,
    'page-background': ApprovalPageBackground,
    'parameter-maintenance': ApprovalParameterMtc,
    'risk-profile-questionaire': ApprovalRiskQuestionnaire,
    'carousel-item-purchase-guide': ApprovalPurchaseGuide,
  };

  const Comp = listModules[module];
  if (!Comp) return null;
  return <Comp detail={detail} />;
};

DetailModules.propTypes = {
  detail: PropTypes.object,
};
export default DetailModules;
