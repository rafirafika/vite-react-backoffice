import {
  rejectTaskMnt,
  approveTaskMnt,
  checkToastSuccess,
  goToApprovalMaintenace,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
const systemData = JSON.parse(fs.readFileSync('./test/e2e/data/system-config.json', 'utf-8'));

const goToSysmConfgMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Maintenance');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuSystem = page.getByTestId('singleMenu-System Configuration');
  await expect(menuSystem).toBeVisible({
    timeout: 10000,
  });

  //get liat at load first menu
  const waitList = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(systemData.api) && res.request().method() === 'GET' && res.ok();
    },
    { timeout: 5000 }
  );

  await menuSystem.click();

  try {
    await waitList;
    console.log('re get list after click menu');
  } catch {
    console.log('no get list after click');
  }
};

const findGoToDetail = async (page, data = null) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const [detailDataResp] = await Promise.all([
      page.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return (
          pathname.includes(`${systemData.api}/${data.code}`) &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      }),
      lastRow.click(),
    ]);
    await expect(page).toHaveURL(`${systemData.path}/show/${data.code}`);
    return await detailDataResp.json();
  } else if (dataList?.data?.length === 0) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toHaveText(/No data found/i);
  }
};

const goToDetailPage = async (page, data, elmButton) => {
  const [detailDataResp] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${systemData.api}/${data.code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail System Configuration/i)).toBeVisible();
  return await detailDataResp.json();
};

const goToEditPage = async (page, data) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();

  const [getDetailData] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${systemData.api}/${data.code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnEdit.click(),
  ]);

  await expect(page.getByText(/Edit System Configuration/i)).toBeVisible();
  const detailResponse = await getDetailData;
  return await detailResponse.json();
};

const findGoToEdit = async (page, data) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const btnEdit = lastRow.locator('button:has([data-testid="EditSquareIcon"])');
    const getDetailData = page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${systemData.api}/${data.code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    });
    await btnEdit.click();
    await expect(page).toHaveURL(`${systemData.path}/edit/${data.code}`);

    const detailResponse = await getDetailData;
    return await detailResponse.json();
  }
};
const filterData = async (page, data = null) => {
  await page.locator('input[name="code"]').fill(data?.code ?? '');
  const btnSearch = page.locator('button:has([data-testid="SearchIcon"])');
  await expect(btnSearch).toBeVisible();
  await btnSearch.click();
  const [respList] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(systemData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btnSearch.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await respList.json();
};

const fillForm = async (page, data) => {
  for (const item of data) {
    if (item.name === 'code') continue;
    if (item.name === 'description') {
      await page.locator(`textarea[name=${item.name}]`).fill(item.value);
    } else {
      await page.locator(`input[name=${item.name}]`).fill(item.value);
    }
  }
};

const saveUpdate = async (page, data) => {
  const btnUpdate = page.getByRole('button', { name: 'Update' });
  await expect(btnUpdate).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) =>
        res.url().includes(`${systemData.api}/${data.code}`) &&
        res.request().method() === 'PUT' &&
        res.ok()
    ),

    btnUpdate.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data) => {
  const fields = new Set(['code', 'value', 'description']);

  for (const { name, value } of data) {
    if (!fields.has(name) || !value) continue;
    await expect(
      page.getByRole('heading', {
        name: String(value),
        exact: true,
      })
    ).toBeVisible();
  }
};
const backToList = async (page) => {
  const btnBack = page.getByRole('button', { name: 'Back' });
  await expect(btnBack).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(systemData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(systemData.path);
};
const goToPage = async (page, noPg) => {
  const pagination = page.getByRole('navigation', {
    name: 'pagination navigation',
  });
  await expect(pagination).toBeVisible();
  const btn2 = pagination.getByRole('button', { name: noPg.toString() });
  await expect(btn2).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(systemData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btn2.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await response.json();
};
test.describe.serial('Automation Test System Configuration', () => {
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToSysmConfgMenu(makerPage);
    await findGoToEdit(makerPage, systemData.update);
    await expect(makerPage.getByText(/Edit System Configuration/i)).toBeVisible();
    const dataUpdate = Object.entries(systemData.update).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataUpdate);
    await saveUpdate(makerPage, systemData.update);
    await expect(makerPage).toHaveURL(systemData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, systemData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(systemData.path);
    await findGoToDetail(makerPage, systemData.update);
    await expect(makerPage.getByText(/Detail System Configuration/i)).toBeVisible();
    await checkingData(makerPage, dataUpdate);
    await backToList(makerPage);
  });

  test('Update data then reject - update from detail page', async ({ makerPage, checkerPage }) => {
    await goToSysmConfgMenu(makerPage);
    const list = await filterData(makerPage, systemData.updateReject);
    if (list?.data?.length > 0) {
      const firstRawData = structuredClone(list?.data?.[0]);
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRawData, firstRow);
      const detailEdit = await goToEditPage(makerPage, firstRawData);
      const newDataEdit = { ...systemData.updateReject, code: detailEdit.code };
      const newDataEditArray = Object.entries(newDataEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await fillForm(makerPage, newDataEditArray);
      await saveUpdate(makerPage, detailEdit);
      await expect(makerPage).toHaveURL(systemData.path);

      const dataApproval = await goToApprovalMaintenace(checkerPage, systemData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(systemData.path);
      await findGoToDetail(makerPage, detailEdit);
      const detailEditArray = Object.entries(detailEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await checkingData(makerPage, detailEditArray);
      await backToList(makerPage);
    }
  });

  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToSysmConfgMenu(makerPage);
    await findGoToEdit(makerPage, systemData.update);
    await expect(makerPage.getByText(/Edit System Configuration/i)).toBeVisible();
    const dataUpdate = Object.entries(systemData.update).map(([key, value]) => ({
      name: key,
      value: key !== 'code' ? '' : value,
    }));

    await fillForm(makerPage, dataUpdate);
    const btnUpd = makerPage.getByRole('button', { name: 'Update' });
    await expect(btnUpd).toBeVisible();
    await btnUpd.click();
    const errors = makerPage.getByText(/This field is required/i);
    await expect(errors).toHaveCount(1);
    for (let i = 0; i < 1; i++) {
      await expect(errors.nth(i)).toBeVisible();
    }
    await backToList(makerPage);
  });
  test('Trigger change page in page list', async ({ makerPage, checkerPage }) => {
    await goToSysmConfgMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.totalPages > 1) {
      const dataPage2 = await goToPage(makerPage, '2');
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      goToDetailPage(makerPage, dataPage2?.data?.[0], firstRow);
      await backToList(makerPage);
      await goToPage(makerPage, '1');
    }
  });
  test('Update data type boolean', async ({ makerPage, checkerPage }) => {
    const findData = { code: systemData.codeDataBool };
    await goToSysmConfgMenu(makerPage);
    await findGoToEdit(makerPage, findData);
    await expect(makerPage.getByText(/Edit System Configuration/i)).toBeVisible();
    //change switch
    const status = makerPage.getByRole('switch');
    const isChecked = await status.isChecked();
    if (isChecked) {
      await status.uncheck();
    } else {
      await status.check();
    }
    await saveUpdate(makerPage, findData);
    await expect(makerPage).toHaveURL(systemData.path);

    const dataApproval = await goToApprovalMaintenace(checkerPage, systemData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await rejectTaskMnt(checkerPage, dataApproval);
  });
  test('Update data type time', async ({ makerPage, checkerPage }) => {
    const findData = { code: systemData.codeDataTime };
    await goToSysmConfgMenu(makerPage);
    await findGoToEdit(makerPage, findData);
    await expect(makerPage.getByText(/Edit System Configuration/i)).toBeVisible();
    //change time
    const hour = makerPage.getByRole('spinbutton', { name: 'Hours' });
    const minute = makerPage.getByRole('spinbutton', { name: 'Minutes' });
    await hour.click();
    await hour.type('10');
    await minute.click();
    await minute.type('30');
    await saveUpdate(makerPage, findData);
    await expect(makerPage).toHaveURL(systemData.path);
    const dataApproval = await goToApprovalMaintenace(checkerPage, systemData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await rejectTaskMnt(checkerPage, dataApproval);
  });
});
