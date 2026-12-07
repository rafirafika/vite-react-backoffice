import {
  rejectTaskMnt,
  approveTaskMnt,
  checkToastSuccess,
  goToApprovalMaintenace,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
const riskData = JSON.parse(fs.readFileSync('./test/e2e/data/risk-score.json', 'utf-8'));

const goToRiskMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Maintenance');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuRisk = page.getByTestId('singleMenu-Risk Profile Category');
  await expect(menuRisk).toBeVisible({
    timeout: 10000,
  });

  //get risk at load first menu
  const waitList = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(riskData.api) && res.request().method() === 'GET' && res.ok();
    },
    { timeout: 5000 }
  );

  await menuRisk.click();

  try {
    await waitList;
    console.log('re get risk after click menu');
  } catch {
    console.log('no get risk after click');
  }
};

const goToEditPage = async (page) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(riskData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btnEdit.click(),
  ]);
  await expect(page.getByText(/Edit Risk Profile Category/i)).toBeVisible();
  return await response.json();
};

const fillForm = async (page, data) => {
  const rows = await page.locator('tbody tr').all();
  for (const tr of rows) {
    const tdInputName = tr.locator('textarea[name="nameEn"]');
    const currentName = await tdInputName.inputValue();
    await tdInputName.fill(`${currentName} ${data.name}`);

    const tdInputDesc = tr.locator('textarea[name="descEn"]');
    const currentDesc = await tdInputDesc.inputValue();
    await tdInputDesc.fill(`${currentDesc} ${data.description}`);
  }
};

const saveUpdate = async (page, data) => {
  const btnUpdate = page.getByRole('button', { name: 'Update' });
  await expect(btnUpdate).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes(riskData.api) && res.request().method() === 'PUT' && res.ok()
    ),

    btnUpdate.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data) => {
  const rows = await page.locator('tbody tr').all();
  for (const tr of rows) {
    const tdInputName = tr.locator('textarea[name="nameEn"]');
    const valueName = await tdInputName.inputValue();
    expect(valueName).toContain(data.name);

    const tdInputDesc = tr.locator('textarea[name="descEn"]');
    const valueDesc = await tdInputDesc.inputValue();
    expect(valueDesc).toContain(data.description);
  }
};
const backToList = async (page) => {
  const btnBack = page.getByRole('button', { name: 'Back' });
  await expect(btnBack).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(riskData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(riskData.path);
};
test.describe.serial('Automation Test Risk Profile Category', () => {
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage, dbRiskProf }) => {
    await goToRiskMenu(makerPage);
    await goToEditPage(makerPage);
    await fillForm(makerPage, riskData.update);
    await saveUpdate(makerPage, riskData.update);
    await expect(makerPage).toHaveURL(riskData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, riskData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(riskData.path);
    await goToEditPage(makerPage);
    await checkingData(makerPage, riskData.update);
    await backToList(makerPage);

    await dbRiskProf.execute(`
  UPDATE risk_score SET
    name_en = TRIM(REPLACE(name_en, 'flow test name', '')),
    name_id = TRIM(REPLACE(name_id, 'flow test name', '')),
    desc_en = TRIM(REPLACE(desc_en, 'flow test desc', '')),
    desc_id = TRIM(REPLACE(desc_id, 'flow test desc', ''))
  WHERE
    name_en LIKE '%flow test name%'
    OR name_id LIKE '%flow test name%'
    OR desc_en LIKE '%flow test desc%'
    OR desc_id LIKE '%flow test desc%'
`);
  });
});
