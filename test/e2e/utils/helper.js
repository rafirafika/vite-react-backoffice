import { expect } from '@playwright/test';
import { mockGetToken } from '../mock/auth';
import fs from 'node:fs';
import moment from '@/utils/moment';
const listApi = JSON.parse(fs.readFileSync('./test/e2e/data/api.json', 'utf-8'));

export async function login(page, userType = 'maker') {
  await mockGetToken(page, userType);
  await Promise.all([
    page.waitForResponse(
      (res) =>
        res.url().includes(listApi.apiAllMenu) && res.request().method() === 'GET' && res.ok()
    ),
    page.waitForResponse(
      (res) =>
        res.url().includes(listApi.apiMenuRole) && res.request().method() === 'GET' && res.ok()
    ),
    page.goto('/login'),
  ]);

  await expect(page.getByText('Dashboard')).toBeVisible({
    timeout: 15000,
  });
}
export async function checkToastSuccess(page, msg) {
  const toast = page.locator('.Toastify__toast--success');
  await expect(toast).toContainText(msg);
  await expect(toast).toBeHidden();
}

export async function checkToastError(page, msg, timeout = 10000) {
  const toast = page.locator('.Toastify__toast--error');

  await expect(toast).toContainText(msg, { timeout });
  await expect(toast).toBeHidden();
}

export async function goToApprovalMaintenace(page, module) {
  const apiApproval = listApi.apiApprovalMnt;
  if (!page.url().includes('/approval_maintenance')) {
    const parentMenu = page.getByTestId('parentMenu-My Task');
    await expect(parentMenu).toBeVisible({
      timeout: 15000,
    });
    await parentMenu.click();
    const menuTaskMtc = page.getByTestId('singleMenu-Approval Maintenance');
    await expect(menuTaskMtc).toBeVisible({
      timeout: 10000,
    });

    const lovModule = page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(listApi.apiModuleApproval) && res.request().method() === 'GET' && res.ok()
      );
    });

    //get task at load first menu
    const waitTask = page.waitForResponse(
      (res) => res.url().includes(apiApproval) && res.request().method() === 'GET' && res.ok(),
      { timeout: 5000 }
    );

    await menuTaskMtc.click();
    await expect(page).toHaveURL('/approval_maintenance');
    await lovModule;

    try {
      await waitTask;
      console.log('re get task after click menu');
    } catch {
      console.log('no get task after click');
    }
  }

  await selectSearch(page, 'module', module);
  const today = moment().format('D');
  const btnChooseDate = page.getByRole('button', {
    name: /choose date/i,
  });

  // date start
  await btnChooseDate.nth(0).click();
  await page.getByRole('gridcell', { name: today }).first().click();

  // dateEnd
  await btnChooseDate.nth(1).click();
  await page.getByRole('gridcell', { name: today }).first().click();

  const btnSearch = page.getByTestId('btn-submit-filter');
  await expect(btnSearch).toBeVisible();

  const [respList] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(apiApproval) &&
        !pathname.includes(`${apiApproval}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnSearch.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  const dataList = await respList.json();
  if (dataList?.last === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const [response] = await Promise.all([
      page.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return pathname.includes(`${apiApproval}/`) && res.request().method() === 'GET' && res.ok();
      }),
      lastRow.click(),
    ]);
    return await response.json();
  }
}

export async function approveTaskMnt(page, detail) {
  const apiApproval = listApi.apiApprovalMnt;
  const btnApprove = page.getByRole('button', { name: 'Approve' });
  await expect(btnApprove).toBeVisible();
  await btnApprove.click();
  const modal = page.getByTestId('modal-confirmation');
  await expect(modal).toBeVisible();
  await expect(modal.getByText(/Are you sure you want to approve this task\?/i)).toBeVisible();
  const btnYes = modal.getByRole('button', { name: 'yes' });
  await expect(btnYes).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${apiApproval}/${detail.id}/status`) &&
        res.request().method() === 'PUT' &&
        res.ok()
      );
    }),
    btnYes.click(),
  ]);
  await checkToastSuccess(page, 'Data successfully approved');
  await expect(page).toHaveURL(/approval_maintenance/);
  await page.waitForResponse(
    (res) => res.url().includes(apiApproval) && res.request().method() === 'GET' && res.ok()
  );
}
export async function rejectTaskMnt(page, detail) {
  const apiApproval = listApi.apiApprovalMnt;
  const btnReject = page.getByRole('button', { name: 'Reject' });
  await expect(btnReject).toBeVisible();
  await btnReject.click();
  const modal = page.getByTestId('modal-confirmation');
  await expect(modal).toBeVisible();
  await expect(modal.getByText(/Are you sure you want to reject this task\?/i)).toBeVisible();
  const btnYes = modal.getByRole('button', { name: 'yes' });
  await expect(btnYes).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${apiApproval}/${detail.id}/status`) &&
        res.request().method() === 'PUT' &&
        res.ok()
      );
    }),
    btnYes.click(),
  ]);
  await checkToastSuccess(page, 'Data successfully rejected');
  await expect(page).toHaveURL(/approval_maintenance/);
  await page.waitForResponse(
    (res) => res.url().includes(apiApproval) && res.request().method() === 'GET' && res.ok()
  );
}

export async function selectSearch(page, name, text) {
  const selectModule = page.locator(`input[name="${name}"]`);
  await selectModule.click();
  await selectModule.fill(text);
  const optionModule = page
    .getByRole('option', {
      name: new RegExp(text, 'i'),
    })
    .first();
  await expect(optionModule).toBeVisible();
  await optionModule.click();
}

export async function waitClosePageLoader(page) {
  const spinner = page.getByTestId('pageloader-comp');
  const visible = await spinner.isVisible().catch(() => false);
  if (visible) {
    console.log('await spinner close');
    await spinner.waitFor({
      state: 'hidden',
      timeout: 20000,
    });
    console.log('spinner closed!!');
  }
}

export async function inputSwitch(page, name, value = false) {
  const input = page.locator(`input[type="checkbox"][role="switch"][name="${name}"]`);
  await expect(input).toBeVisible();
  const isChecked = await input.isChecked();
  if (isChecked && !value) {
    await input.uncheck();
  } else if (!isChecked && value) {
    await input.check();
  }
}
export async function inputCheckbox(page, name, value = false) {
  const input = page.locator(`input[type="checkbox"][name="${name}"]`);
  await expect(input).toBeVisible();
  const isChecked = await input.isChecked();
  if (isChecked && !value) {
    await input.uncheck();
  } else if (!isChecked && value) {
    await input.check();
  }
}
export async function chooseCalendar(page, name, date) {
  const target = moment(date, 'DD/MM/YYYY');
  const hiddenInput = page.locator(`input[name="${name}"]`);
  const parentInput = hiddenInput.locator('xpath=..');
  const day = parentInput.getByRole('spinbutton', { name: 'Day' });
  const month = parentInput.getByRole('spinbutton', { name: 'Month' });
  const year = parentInput.getByRole('spinbutton', { name: 'Year' });
  await day.click();
  await day.pressSequentially(target.format('DD'));

  await month.click();
  await month.pressSequentially(target.format('MM'));

  await year.click();
  await year.pressSequentially(target.format('YYYY'));
}

export async function c_dateStr(value) {
  if (!value) return '';
  const date = moment(value);
  return date.isValid() ? date.format('DD/MM/YYYY') : value;
}
export async function c_date(value) {
  if (!value) return '';
  return moment(value).format('DD/MM/YYYY');
}
export async function selectOption(page, element, name, text) {
  const container = element ?? page;
  const select = container
    .locator(`input[name="${name}"]`)
    .locator('xpath=..')
    .getByRole('combobox');
  await select.click();
  const optionVal = page
    .getByRole('option', {
      name: new RegExp(text, 'i'),
    })
    .first();
  await expect(optionVal).toBeVisible();
  await optionVal.click();
}
