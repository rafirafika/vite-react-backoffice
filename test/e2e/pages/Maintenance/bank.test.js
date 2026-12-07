import {
  inputSwitch,
  rejectTaskMnt,
  approveTaskMnt,
  checkToastError,
  checkToastSuccess,
  goToApprovalMaintenace,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
const bankData = JSON.parse(fs.readFileSync('./test/e2e/data/bank.json', 'utf-8'));
const configData = JSON.parse(fs.readFileSync('./test/e2e/data/system-config.json', 'utf-8'));

const goToBankMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Maintenance');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuBank = page.getByTestId('singleMenu-Bank Management');
  await expect(menuBank).toBeVisible({
    timeout: 10000,
  });

  //get bank at load first menu
  const waitBank = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(bankData.api) &&
        !pathname.includes(`${bankData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    },
    { timeout: 5000 }
  );

  await menuBank.click();

  try {
    await waitBank;
    console.log('re get bank after click menu');
  } catch {
    console.log('no get bank after click');
  }
};

const findGoToDetail = async (page, data = null) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const [response] = await Promise.all([
      page.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return (
          pathname.includes(`${bankData.api}/`) && res.request().method() === 'GET' && res.ok()
        );
      }),
      lastRow.click(),
    ]);
    return await response.json();
  } else if (dataList?.data?.length === 0) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toHaveText(/No data found/i);
  }
};

const goToDetailPage = async (page, elmButton) => {
  const [response] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(`${bankData.api}/`) && res.request().method() === 'GET' && res.ok();
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail Bank Management/i)).toBeVisible();
  return await response.json();
};

const goToEditPage = async (page) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(`${bankData.api}/`) && res.request().method() === 'GET' && res.ok();
    }),
    btnEdit.click(),
  ]);
  await expect(page.getByText(/Edit Bank Management/i)).toBeVisible();
  return await response.json();
};

const findGoToEdit = async (page, data) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const btnEdit = lastRow.locator('button:has([data-testid="EditSquareIcon"])');
    const [response] = await Promise.all([
      page.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return (
          pathname.includes(`${bankData.api}/`) && res.request().method() === 'GET' && res.ok()
        );
      }),
      btnEdit.click(),
    ]);
    return await response.json();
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
          pathname.includes(`${bankData.api}/${data.code}`) &&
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
  await page.locator('input[name="code"]').fill(data?.code ?? '');
  await page.locator('input[name="name"]').fill(data?.name ?? '');
  const btnSearch = page.locator('button:has([data-testid="SearchIcon"])');
  await expect(btnSearch).toBeVisible();
  await btnSearch.click();
  const [respList] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(bankData.api) &&
        !pathname.includes(`${bankData.api}/`) &&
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
const goToBankCreate = async (page) => {
  const btnAdd = page.locator('button:has([data-testid="AddIcon"])');
  await expect(btnAdd).toBeVisible();
  const [respDomain] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(configData.apiListDomain) && res.request().method() === 'GET' && res.ok()
      );
    }),
    btnAdd.click(),
  ]);
  await expect(page).toHaveURL(`${bankData.path}/create`);
  await expect(page.getByText(/Create Bank Management/i)).toBeVisible();

  const dataDomainRaw = await respDomain.json();
  const dataDomain = dataDomainRaw?.value?.split(',') ?? [];
  return { dataDomain };
};
const fillForm = async (page, data, isEdit = false) => {
  for (const item of data) {
    if (isEdit && item.name === 'code') continue;
    if (item.name === 'description') {
      await page.locator(`textarea[name=${item.name}]`).fill(item.value);
    } else if (item.name === 'isRedeemable' || item.name === 'isBuyable') {
      await inputSwitch(page, item.name, item.value);
    } else {
      await page.locator(`input[name=${item.name}]`).fill(item.value);
    }
  }
};

const saveData = async (page) => {
  const btnSave = page.getByRole('button', { name: 'Save' });
  await expect(btnSave).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes(bankData.api) && res.request().method() === 'POST' && res.ok()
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
        res.url().includes(`${bankData.api}/${data.code}`) &&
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
        pathname.includes(`${bankData.api}/${data.code}`) &&
        res.request().method() === 'DELETE' &&
        res.ok()
      );
    }),
    btnYes.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data) => {
  const fields = new Set(['code', 'name', 'logo', 'swiftCode', 'description', 'fpxBankCode']);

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
      return (
        pathname.includes(bankData.api) &&
        !pathname.includes(`${bankData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(bankData.path);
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
      return (
        pathname.includes(bankData.api) &&
        !pathname.includes(`${bankData.api}/`) &&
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
test.describe.serial('Automation Test Bank Management', () => {
  test.afterAll(async ({ dbMyFunds }) => {
    await dbMyFunds.execute('DELETE FROM bank WHERE code = ?', [bankData.create.code]);
  });
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });
  test('Add new data then approve', async ({ makerPage, checkerPage }) => {
    await goToBankMenu(makerPage);
    await goToBankCreate(makerPage);
    const dataCreate = Object.entries(bankData.create).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataCreate);
    await saveData(makerPage);
    await expect(makerPage).toHaveURL(bankData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, bankData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(bankData.path);
    await findGoToDetail(makerPage, bankData.create);
    await expect(makerPage.getByText(/Detail Bank Management/i)).toBeVisible();
    await checkingData(makerPage, dataCreate);
    await backToList(makerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToBankMenu(makerPage);
    await findGoToEdit(makerPage, bankData.create);
    await expect(makerPage.getByText(/Edit Bank Management/i)).toBeVisible();
    const dataUpdate = Object.entries(bankData.update).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataUpdate, true);
    await saveUpdate(makerPage, bankData.update);
    await expect(makerPage).toHaveURL(bankData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, bankData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(bankData.path);
    await findGoToDetail(makerPage, bankData.update);
    await expect(makerPage.getByText(/Detail Bank Management/i)).toBeVisible();
    await checkingData(makerPage, dataUpdate);
    await backToList(makerPage);
  });
  test('Delete data then approve', async ({ makerPage, checkerPage }) => {
    await goToBankMenu(makerPage);
    await findGoToDelete(makerPage, bankData.create);
    const dataDetail = await goToApprovalMaintenace(checkerPage, bankData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(bankData.path);
    await findGoToDetail(makerPage, bankData.create);
  });
  test('Update data then reject - update from detail page', async ({ makerPage, checkerPage }) => {
    await goToBankMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.data?.length > 0) {
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRow);
      const detailEdit = await goToEditPage(makerPage);
      const newDataEdit = { ...bankData.update, code: detailEdit.code };
      const newDataEditArray = Object.entries(newDataEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await fillForm(makerPage, newDataEditArray, true);
      await saveUpdate(makerPage, detailEdit);
      await expect(makerPage).toHaveURL(bankData.path);

      const dataApproval = await goToApprovalMaintenace(checkerPage, bankData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(bankData.path);
      await findGoToDetail(makerPage, detailEdit);
      const detailEditArray = Object.entries(detailEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await checkingData(makerPage, detailEditArray);
    }
  });
  test('Delete data then reject - delete from detail page', async ({ makerPage, checkerPage }) => {
    await goToBankMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.totalPages > 1) {
      await goToPage(makerPage, '2');
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      const detail = await goToDetailPage(makerPage, firstRow);
      await deleteData(makerPage, detail);
      const dataApproval = await goToApprovalMaintenace(checkerPage, bankData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(bankData.path);
      await findGoToDetail(makerPage, detail);
    }
  });
  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToBankMenu(makerPage);
    await goToBankCreate(makerPage);
    const btnSave = makerPage.getByRole('button', { name: 'Save' });
    await expect(btnSave).toBeVisible();
    await btnSave.click();
    const errors = makerPage.getByText(/This field is required/i);
    await expect(errors).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await expect(errors.nth(i)).toBeVisible();
    }
    await backToList(makerPage);
  });
  test('Trigger auto navigate to list page if code is empty', async ({ makerPage }) => {
    await makerPage.goto(`${bankData.path}/edit`);
    await makerPage.waitForURL(bankData.path);
    await expect(makerPage).toHaveURL(bankData.path);
  });
  test('Trigger auto navigate to page not found if id is empty', async ({ makerPage }) => {
    await makerPage.goto(`${bankData.path}/show`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(bankData.path);
  });
  test('Trigger open modal view logo', async ({ makerPage }) => {
    await goToBankMenu(makerPage);
    const { dataDomain } = await goToBankCreate(makerPage);
    const dataCreate = Object.entries(bankData.create).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataCreate);

    //input invalid image link
    const inputImg = makerPage.locator('input[name="logo"]');
    await expect(inputImg).toBeEnabled();
    await inputImg.fill('image');
    await expect(makerPage.locator('p[id="logo-helper-text"]')).toHaveText('Invalid URL');

    const btnViewImg = makerPage.locator('button:has([data-testid="PreviewIcon"])');
    await expect(btnViewImg).toBeEnabled();
    await btnViewImg.click();
    await checkToastError(makerPage, 'URL is invalid!');

    //input restricted image link
    await inputImg.fill(bankData.dataTesting.restrictedImg);
    await expect(makerPage.locator('p[id="logo-helper-text"]')).toHaveText('domain is restricted');
    await btnViewImg.click();
    await checkToastError(makerPage, 'Access to this domain is restricted!');

    //input non image valid link & not restricted
    const randomLink = dataDomain?.[0] ?? 'www.kaf.com.my';
    await inputImg.fill(`https://${randomLink}`);
    await btnViewImg.click();
    await checkToastError(makerPage, 'Unable to load image', 50000);

    //input image valid link & not restricted
    await inputImg.fill(bankData.create.logo);
    await btnViewImg.click();
    const modal = makerPage.getByTestId('modal-view-logo');
    await expect(modal).toBeVisible();
    const backdrop = modal.locator('.MuiBackdrop-root.MuiModal-backdrop');
    await expect(backdrop).toBeVisible();
    await makerPage.mouse.click(10, 10); //this is how to close backdrop
    await expect(modal).not.toBeVisible();
    await backToList(makerPage);
  });
});
