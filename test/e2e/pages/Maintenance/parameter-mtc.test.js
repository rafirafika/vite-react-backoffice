import {
  selectSearch,
  rejectTaskMnt,
  approveTaskMnt,
  checkToastSuccess,
  goToApprovalMaintenace,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
const mtcData = JSON.parse(fs.readFileSync('./test/e2e/data/parameter-mtc.json', 'utf-8'));

const goToParamMtcMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Maintenance');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuParam = page.getByTestId('singleMenu-Parameter Maintenance');
  await expect(menuParam).toBeVisible({
    timeout: 10000,
  });
  const [respLovCat] = await Promise.all([
    page.waitForResponse((res) => {
      return (
        res.url().includes(`${mtcData.apiLovCategory}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    menuParam.click(),
  ]);
  const lovData = await respLovCat.json();

  await page.waitForResponse((res) => {
    const pathname = new URL(res.url()).pathname;
    const lovCode = lovData?.data?.[0]?.code;
    return (
      pathname.includes(`${mtcData.apiList}/${lovCode}`) &&
      res.request().method() === 'GET' &&
      res.ok()
    );
  });
};

const findGoToDetail = async (page, data = null) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();

    const getDetailParam = waiForParamDetail(page, data.parameter);
    const getDetailData = page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${mtcData.apiList}/${data.parameter}/${data.code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    });

    await lastRow.click();
    await expect(page).toHaveURL(`${mtcData.path}/${data.parameter}/show/${data.code}`);

    const [, detailDataResp] = await Promise.all([getDetailParam, getDetailData]);
    return await detailDataResp.json();
  } else if (dataList?.data?.length === 0) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toHaveText(/No data found/i);
  }
};

const goToDetailPage = async (page, data, elmButton) => {
  const getDetailParam = waiForParamDetail(page, data.parameter);
  const getDetailData = page.waitForResponse((res) => {
    const pathname = new URL(res.url()).pathname;
    return (
      pathname.includes(`${mtcData.apiList}/${data.parameter}/${data.code}`) &&
      res.request().method() === 'GET' &&
      res.ok()
    );
  });
  await elmButton.click();
  const [, detailDataResp] = await Promise.all([getDetailParam, getDetailData]);
  await expect(page.getByText(/Detail Parameter Maintenance/i)).toBeVisible();

  return await detailDataResp.json();
};

const goToEditPage = async (page, data) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();

  const getDetailParam = waiForParamDetail(page, data.parameter);
  const getDetailData = page.waitForResponse((res) => {
    const pathname = new URL(res.url()).pathname;
    return (
      pathname.includes(`${mtcData.apiList}/${data.parameter}/${data.code}`) &&
      res.request().method() === 'GET' &&
      res.ok()
    );
  });
  await btnEdit.click();

  const respParam = await getDetailParam;
  const paramDetail = await respParam.json();

  if (paramDetail?.hasParent) {
    await waiForParentDetail(page, paramDetail);
  }
  const detailResponse = await getDetailData;
  await expect(page.getByText(/Edit Parameter Maintenance/i)).toBeVisible();
  return await detailResponse.json();
};

const findGoToEdit = async (page, data) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const btnEdit = lastRow.locator('button:has([data-testid="EditSquareIcon"])');
    const getDetailParam = waiForParamDetail(page, data.parameter);
    const getDetailData = page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${mtcData.apiList}/${data.parameter}/${data.code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    });
    await btnEdit.click();
    await expect(page).toHaveURL(`${mtcData.path}/${data.parameter}/edit/${data.code}`);

    const respParam = await getDetailParam;
    const paramDetail = await respParam.json();

    if (paramDetail?.hasParent) {
      await waiForParentDetail(page, paramDetail);
    }
    const detailResponse = await getDetailData;
    return await detailResponse.json();
  }
};
const findGoToDelete = async (page, data) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const btnDelete = lastRow.locator('button:has([data-testid="DeleteSweepIcon"])');
    await expect(btnDelete).toBeVisible();
    await btnDelete.click();
    const modal = page.getByTestId('modal-confirmation');
    await expect(modal).toBeVisible();
    await expect(modal.getByText(/Are you sure you want to delete this data?\?/i)).toBeVisible();
    const btnYes = modal.getByRole('button', { name: 'yes' });
    await expect(btnYes).toBeVisible();
    await Promise.all([
      page.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return (
          pathname.includes(`${mtcData.apiList}/${data.parameter}/${data.code}`) &&
          res.request().method() === 'DELETE' &&
          res.ok()
        );
      }),
      btnYes.click(),
    ]);
    await checkToastSuccess(page, 'Waiting for approval');
  }
};
const filterData = async (page, data = null) => {
  if (data?.parameter) {
    await selectSearch(page, 'parameter', data?.parameter ?? '');
  }
  await page.locator('input[name="code"]').fill(data?.code ?? '');
  await page.locator('input[name="name"]').fill(data?.name ?? '');
  const btnSearch = page.locator('button:has([data-testid="SearchIcon"])');
  await expect(btnSearch).toBeVisible();
  await btnSearch.click();
  const [respList] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${mtcData.apiList}/${data?.parameter}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnSearch.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await respList.json();
};

const waiForParamDetail = (page, category) => {
  return page.waitForResponse((res) => {
    const pathname = new URL(res.url()).pathname;
    return (
      pathname.includes(`${mtcData.apiDetail}/${category}`) &&
      res.request().method() === 'GET' &&
      res.ok()
    );
  });
};
const waiForParentDetail = (page, paramDetail) => {
  return page.waitForResponse((res) => {
    const pathname = new URL(res.url()).pathname;
    return (
      pathname.includes(`${mtcData.apiList}/${paramDetail.code}/parents`) &&
      res.request().method() === 'GET' &&
      res.ok()
    );
  });
};
const goToParamMtcCreate = async (page, category) => {
  const btnAdd = page.locator('button:has([data-testid="AddIcon"])');
  await expect(btnAdd).toBeVisible();

  const getDetailParam = waiForParamDetail(page, category);

  await btnAdd.click();
  await expect(page).toHaveURL(`${mtcData.path}/${category}/create`);

  const respParam = await getDetailParam;
  const paramDetail = await respParam.json();

  let getParentPromise;
  if (paramDetail?.hasParent) {
    getParentPromise = waiForParentDetail(page, paramDetail);
  }
  await expect(page.getByText(/Create Parameter Maintenance/i)).toBeVisible();

  if (getParentPromise) {
    await getParentPromise;
  }
};

const fillForm = async (page, data, isEdit = false) => {
  for (const item of data) {
    if (isEdit && item.name === 'code') continue;
    if (item.name === 'description') {
      await page.locator(`textarea[name=${item.name}]`).fill(item.value);
    } else if (item.name === 'parent') {
      await selectSearch(page, 'parent', item.value);
    } else {
      await page.locator(`input[name=${item.name}]`).fill(item.value);
    }
  }
};

const saveData = async (page, category) => {
  const btnSave = page.getByRole('button', { name: 'Save' });
  await expect(btnSave).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) =>
        res.url().includes(`${mtcData.apiList}/${category}`) &&
        res.request().method() === 'POST' &&
        res.ok()
    ),

    btnSave.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const saveUpdate = async (page, data) => {
  const btnUpdate = page.getByRole('button', { name: 'Update' });
  await expect(btnUpdate).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) =>
        res.url().includes(`${mtcData.apiList}/${data.parameter}/${data.code}`) &&
        res.request().method() === 'PUT' &&
        res.ok()
    ),

    btnUpdate.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const deleteData = async (page, data) => {
  const btnDelete = page.getByRole('button', { name: 'Delete' });
  await expect(btnDelete).toBeVisible();
  await btnDelete.click();
  const modal = page.getByTestId('modal-confirmation');
  await expect(modal).toBeVisible();
  await expect(modal.getByText(/Are you sure you want to delete this data?\?/i)).toBeVisible();
  const btnYes = modal.getByRole('button', { name: 'yes' });
  await expect(btnYes).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${mtcData.apiList}/${data.parameter}/${data.code}`) &&
        res.request().method() === 'DELETE' &&
        res.ok()
      );
    }),
    btnYes.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data) => {
  const fields = new Set(['code', 'parent', 'name', 'description']);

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
const backToList = async (page, category) => {
  const btnBack = page.getByRole('button', { name: 'Back' });
  await expect(btnBack).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${mtcData.apiList}/${category}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(mtcData.path);
};
const goToPage = async (page, category, noPg) => {
  const pagination = page.getByRole('navigation', {
    name: 'pagination navigation',
  });
  await expect(pagination).toBeVisible();
  const btn2 = pagination.getByRole('button', { name: noPg.toString() });
  await expect(btn2).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${mtcData.apiList}/${category}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btn2.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await response.json();
};
test.describe.serial('Automation Test Parameter Maintenance', () => {
  test.afterAll(async ({ dbCustGen }) => {
    await dbCustGen.execute('DELETE FROM mnt_lov WHERE lov_code = ?', [mtcData.create.code]);
  });
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });
  test('Add new data then approve', async ({ makerPage, checkerPage }) => {
    await goToParamMtcMenu(makerPage);
    await filterData(makerPage, { parameter: mtcData.codeParamCreate });
    await goToParamMtcCreate(makerPage, mtcData.codeParamCreate);
    const dataCreate = Object.entries(mtcData.create).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataCreate);
    await saveData(makerPage, mtcData.codeParamCreate);
    await expect(makerPage).toHaveURL(mtcData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, mtcData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(mtcData.path);
    await findGoToDetail(makerPage, { ...mtcData.create, parameter: mtcData.codeParamCreate });
    await expect(makerPage.getByText(/Detail Parameter Maintenance/i)).toBeVisible();
    await checkingData(makerPage, dataCreate);
    await backToList(makerPage, mtcData.codeParamCreate);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToParamMtcMenu(makerPage);
    await findGoToEdit(makerPage, { ...mtcData.create, parameter: mtcData.codeParamCreate });
    await expect(makerPage.getByText(/Edit Parameter Maintenance/i)).toBeVisible();
    const dataUpdate = Object.entries(mtcData.update).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataUpdate, true);
    await saveUpdate(makerPage, { ...mtcData.update, parameter: mtcData.codeParamCreate });
    await expect(makerPage).toHaveURL(mtcData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, mtcData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(mtcData.path);
    await findGoToDetail(makerPage, { ...mtcData.update, parameter: mtcData.codeParamCreate });
    await expect(makerPage.getByText(/Detail Parameter Maintenance/i)).toBeVisible();
    await checkingData(makerPage, dataUpdate);
    await backToList(makerPage, mtcData.codeParamCreate);
  });
  test('Delete data then approve', async ({ makerPage, checkerPage }) => {
    await goToParamMtcMenu(makerPage);
    await findGoToDelete(makerPage, { ...mtcData.create, parameter: mtcData.codeParamCreate });
    const dataDetail = await goToApprovalMaintenace(checkerPage, mtcData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(mtcData.path);
    await findGoToDetail(makerPage, { ...mtcData.create, parameter: mtcData.codeParamCreate });
  });
  test('Update data then reject - update from detail page', async ({ makerPage, checkerPage }) => {
    await goToParamMtcMenu(makerPage);
    const list = await filterData(makerPage, { parameter: mtcData.codeParamCreate });
    if (list?.data?.length > 0) {
      const firstRawData = {
        ...structuredClone(list?.data?.[0]),
        parameter: mtcData.codeParamCreate,
      };
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRawData, firstRow);
      const detailEdit = await goToEditPage(makerPage, firstRawData);
      const newDataEdit = { ...mtcData.update, code: detailEdit.code };
      const newDataEditArray = Object.entries(newDataEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      const detailEditAndParam = {
        ...structuredClone(detailEdit),
        parameter: mtcData.codeParamCreate,
      };
      await fillForm(makerPage, newDataEditArray, true);
      await saveUpdate(makerPage, detailEditAndParam);
      await expect(makerPage).toHaveURL(mtcData.path);

      const dataApproval = await goToApprovalMaintenace(checkerPage, mtcData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(mtcData.path);
      await findGoToDetail(makerPage, detailEditAndParam);
      const dataToCheck = [
        { name: 'code', value: detailEdit?.code },
        { name: 'parent', value: detailEdit?.parent?.name },
        { name: 'name', value: detailEdit?.name },
        { name: 'description', value: detailEdit?.description },
      ];
      await checkingData(makerPage, dataToCheck);
    }
  });
  test('Delete data then reject - delete from detail page', async ({ makerPage, checkerPage }) => {
    await goToParamMtcMenu(makerPage);
    const list = await filterData(makerPage, { parameter: mtcData.codeParamCreate });

    if (list?.totalPages > 1) {
      const listPge2 = await goToPage(makerPage, mtcData.codeParamCreate, '2');
      const firstRawData = {
        ...structuredClone(listPge2?.data?.[0]),
        parameter: mtcData.codeParamCreate,
      };
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      const detail = await goToDetailPage(makerPage, firstRawData, firstRow);
      const detaiAndParam = {
        ...structuredClone(detail),
        parameter: mtcData.codeParamCreate,
      };
      await deleteData(makerPage, detaiAndParam);
      const dataApproval = await goToApprovalMaintenace(checkerPage, mtcData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(mtcData.path);
      await findGoToDetail(makerPage, detaiAndParam);
    }
  });
  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToParamMtcMenu(makerPage);
    await filterData(makerPage, { parameter: mtcData.codeParamCreate });
    await goToParamMtcCreate(makerPage, mtcData.codeParamCreate);

    const btnSave = makerPage.getByRole('button', { name: 'Save' });
    await expect(btnSave).toBeVisible();
    await btnSave.click();
    const errors = makerPage.getByText(/This field is required/i);
    await expect(errors).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await expect(errors.nth(i)).toBeVisible();
    }
    await backToList(makerPage, mtcData.codeParamCreate);
  });
  test('Trigger auto navigate to list page if code is empty', async ({ makerPage }) => {
    await makerPage.goto(`${mtcData.path}/${mtcData.codeParamCreate}/edit`);
    await makerPage.waitForURL(mtcData.path);
    await expect(makerPage).toHaveURL(mtcData.path);
  });
  test('Trigger auto navigate to page not found if id is empty', async ({ makerPage }) => {
    await makerPage.goto(`${mtcData.path}/${mtcData.codeParamCreate}/show`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(mtcData.path);
  });
  test('Reset filter module', async ({ makerPage }) => {
    await goToParamMtcMenu(makerPage);
    const autocomplete = makerPage.locator('input[name="parameter"]');
    await autocomplete.hover();
    const iconClear = makerPage.getByRole('button', { name: 'Clear' });
    await expect(iconClear).toBeVisible();
    await iconClear.click();
    const lastRow = makerPage.locator('tbody tr').last();
    await expect(lastRow).toHaveText(/No data found/i);
  });
});
