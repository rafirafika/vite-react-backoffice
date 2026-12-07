import { combineReducers } from '@reduxjs/toolkit';
import lovReducer from '@/slices/Lov.slice';
import authReducer from '@/slices/Auth.slice.js';
import bankReducer from '@/slices/Maintenance/Bank.slice';
import systemReducer from '@/slices/System.slice.js';
import reportsReducer from '@/slices/Report/Reports.slice';
import fundMngReducer from '@/slices/Investment/Fund.slice';
import roleMngReducer from '@/slices/Security/RoleMng.slice';
import newsFeedReducer from '@/slices/Marketing/NewFeed.slice';
import campaignReducer from '@/slices/Marketing/Campaign.slice';
import parameterReducer from '@/slices/Maintenance/Parameter.slice';
import riskScoreReducer from '@/slices/Maintenance/RiskScore.slice';
import sysConfigReducer from '@/slices/Maintenance/SysConfig.slice';
import trxInquiryReducer from '@/slices/Transaction/TrxInquiry.slice';
import landingPageReducer from '@/slices/Marketing/LandingPage.slice';
import dueDiligenceReducer from '@/slices/MyTask/DueDiligence.slice';
import riskQuestionReducer from '@/slices/Maintenance/RiskQuestion.slice';
import activityLogsReducer from '@/slices/Report/ActivityLogs.slice';
import purchaseGuideReducer from '@/slices/Marketing/PurchaseGuide.slice';
import templateNotifReducer from '@/slices/Maintenance/TemplateNotif.slice';
import trxCutOffTimeReducer from '@/slices/Maintenance/TrxCutOffTime.slice';
import termConditionsReducer from '@/slices/Marketing/TermConditions.slice';
import custManagementReducer from '@/slices/Customer/CustManagement.slice';
import pageBackgroundReducer from '@/slices/Marketing/PageBackground.slice';
import approvalMaintenanceReducer from '@/slices/MyTask/ApprovalMaintenance.slice';

const rootReducer = combineReducers({
  lov: lovReducer,
  auth: authReducer,
  bank: bankReducer,
  system: systemReducer,
  reports: reportsReducer,
  fundMng: fundMngReducer,
  roleMng: roleMngReducer,
  campaign: campaignReducer,
  newsFeed: newsFeedReducer,
  riskScore: riskScoreReducer,
  sysConfig: sysConfigReducer,
  parameter: parameterReducer,
  trxInquiry: trxInquiryReducer,
  landingPage: landingPageReducer,
  dueDiligence: dueDiligenceReducer,
  riskQuestion: riskQuestionReducer,
  activityLogs: activityLogsReducer,
  templateNotif: templateNotifReducer,
  trxCutOffTime: trxCutOffTimeReducer,
  purchaseGuide: purchaseGuideReducer,
  termConditions: termConditionsReducer,
  custManagement: custManagementReducer,
  pageBackground: pageBackgroundReducer,
  approvalMaintenance: approvalMaintenanceReducer,
});

export default rootReducer;
