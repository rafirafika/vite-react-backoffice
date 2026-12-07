import {
  c_date,
  inputSwitch,
  selectSearch,
  selectOption,
  rejectTaskMnt,
  approveTaskMnt,
  chooseCalendar,
  checkToastError,
  checkToastSuccess,
  goToApprovalMaintenace,
} from '../../utils/helper';
import { numericFormatter } from 'react-number-format';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import moment from 'moment-timezone';
import fs from 'node:fs';
const fundData = JSON.parse(fs.readFileSync('./test/e2e/data/fund.json', 'utf-8'));

const goToFundMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Maintenance');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuFund = page.getByTestId('singleMenu-Fund Management');
  await expect(menuFund).toBeVisible({
    timeout: 10000,
  });

  //get data at load first menu
  const waitFund = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(fundData.api) &&
        !pathname.includes(`${fundData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    },
    { timeout: 5000 }
  );

  await menuFund.click();

  try {
    await waitFund;
    console.log('re get data after click menu');
  } catch {
    console.log('no get data after click');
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
          pathname.includes(`${fundData.apiDetail}/`) &&
          res.request().method() === 'GET' &&
          res.ok()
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
      return (
        pathname.includes(`${fundData.apiDetail}/`) && res.request().method() === 'GET' && res.ok()
      );
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail Fund Management/i)).toBeVisible();
  return await response.json();
};

const goToEditPage = async (page) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${fundData.apiDetail}/`) && res.request().method() === 'GET' && res.ok()
      );
    }),
    btnEdit.click(),
  ]);
  await expect(page.getByText(/Edit Fund Management/i)).toBeVisible();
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
          pathname.includes(`${fundData.apiDetail}/`) &&
          res.request().method() === 'GET' &&
          res.ok()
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
          pathname.includes(`${fundData.api}/${data.code}`) &&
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
        pathname.includes(fundData.api) &&
        !pathname.includes(`${fundData.api}/`) &&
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
const goToFundCreate = async (page) => {
  const btnAdd = page.locator('button:has([data-testid="AddIcon"])');
  await expect(btnAdd).toBeVisible();
  (await btnAdd.click(), await expect(page).toHaveURL(`${fundData.path}/create`));
  await expect(page.getByText(/Create Fund Management/i)).toBeVisible();
};
const fillForm = async (page, data, isEdit = false) => {
  const skipEdit = ['code', 'currentNav'];
  const nameSwitch = ['isActive', 'newFundFlag', 'isSyariahFund'];
  const nameSearch = ['fundType', 'assetClass', 'riskProfileCode'];
  const effectiveDate = isEdit
    ? moment().add(4, 'months').format('DD/MM/YYYY')
    : moment().add(2, 'months').format('DD/MM/YYYY');

  for (const item of data) {
    if (isEdit && skipEdit.includes(item.name)) continue;
    if (item.name === 'details') continue;

    if (item.name === 'effectiveDate') {
      await chooseCalendar(page, item.name, effectiveDate);
    } else if (nameSwitch.includes(item.name)) {
      await inputSwitch(page, item.name, item.value);
    } else if (nameSearch.includes(item.name)) {
      await selectSearch(page, item.name, item.value ?? '');
    } else if (item.name === 'minSwitchType') {
      await selectOption(page, null, item.name, item.value);
    } else {
      await page.locator(`input[name=${item.name}]`).fill(item.value);
    }
  }

  //handle input data detail
  const details = data?.find((item) => item.name === 'details')?.value ?? [];
  const rowDetail = await page.getByTestId('row-detail').count();
  if (rowDetail > details?.length) {
    const count = rowDetail - details?.length;
    for (let a = 0; a < count; a++) {
      const row = page.getByTestId('row-detail').last();
      const btnRemove = row.locator('button:has([data-testid="RemoveCircleOutlineIcon"])');
      await expect(btnRemove).toBeVisible();
      await btnRemove.click();
    }
  } else if (details?.length > rowDetail) {
    const count = details.length - rowDetail;
    for (let a = 0; a < count; a++) {
      const row = page.getByTestId('row-detail').last();
      const btnAdd = row.locator('button:has([data-testid="AddCircleOutlineIcon"])');
      await expect(btnAdd).toBeVisible();
      await btnAdd.click();
    }
  }

  const detailsInput = page.locator('input[name="detail"]');
  for (const [index, detail] of (details ?? []).entries()) {
    const currentInput = detailsInput.nth(index);
    await expect(currentInput).toBeVisible();
    await currentInput.fill(detail);
  }
};

const saveData = async (page) => {
  const btnSave = page.getByRole('button', { name: 'Save' });
  await expect(btnSave).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes(fundData.api) && res.request().method() === 'POST' && res.ok()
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
        res.url().includes(`${fundData.api}/${data.code}`) &&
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
        pathname.includes(`${fundData.api}/${data.code}`) &&
        res.request().method() === 'DELETE' &&
        res.ok()
      );
    }),
    btnYes.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const numbString = (value) => String(Number(value));

const checkingData = async (page, data, isEdit = false, checkOrigin = false) => {
  //check general info
  const wraperGI = page.locator('[id="General Information"]');
  const expectStatus = data?.isActive ? 'Active' : 'Inactive';
  let effectiveDate = isEdit
    ? moment().add(4, 'months').format('DD/MM/YYYY')
    : moment().add(2, 'months').format('DD/MM/YYYY');

  if (checkOrigin) {
    effectiveDate = await c_date(data?.effectiveDate);
  }
  const effectiveNav = numericFormatter(numbString(data?.effectiveNav), {
    decimalScale: 4,
    thousandSeparator: ',',
    displayType: 'text',
    fixedDecimalScale: false,
    prefix: `${data?.currency} `,
  });
  const currentNav = numericFormatter(numbString(checkOrigin ? data?.nav?.nav : data?.currentNav), {
    decimalScale: 4,
    thousandSeparator: ',',
    displayType: 'text',
    fixedDecimalScale: false,
    prefix: `${data?.currency} `,
  });
  const threeAnnualReturn = numericFormatter(numbString(data?.threeAnnualReturn), {
    decimalScale: 2,
    displayType: 'text',
    suffix: '%',
    thousandSeparator: ',',
  });
  const annualReturn = numericFormatter(numbString(data?.annualReturn), {
    decimalScale: 2,
    displayType: 'text',
    suffix: '%',
    thousandSeparator: ',',
  });
  const expectGI = [
    {
      label: 'Status',
      value: expectStatus,
    },
    {
      label: 'Fund Code',
      value: data?.code,
    },
    {
      label: 'Fund Name',
      value: data?.name,
    },
    {
      label: 'Fund Type',
      value: data?.fundType,
    },
    {
      label: 'Asset Class',
      value: data?.assetClass,
    },
    {
      label: 'Risk Profile Code',
      value: checkOrigin ? data?.riskProfileDesc : data?.riskProfileCode,
    },
    {
      label: 'Launch Date',
      value: effectiveDate,
    },
    {
      label: 'AUM',
      value: data?.fundAum,
    },
    {
      label: 'Launch NAV',
      value: effectiveNav,
    },
    {
      label: 'NAV',
      value: currentNav,
    },
    {
      label: 'Fund Currency',
      value: data?.currency,
    },
    {
      label: 'Three Year Return',
      value: threeAnnualReturn,
    },
    {
      label: 'Annual Return',
      value: annualReturn,
    },
    {
      label: 'New Fund',
      value: data?.newFundFlag ? 'Yes' : 'No',
    },
    {
      label: 'Syariah Fund',
      value: data?.isSyariahFund ? 'Yes' : 'No',
    },
  ];
  for (const check of expectGI) {
    const container = wraperGI.getByTestId(`info-${check.label}`);
    await expect(container.getByTestId('render-info-value')).toHaveText(check.value);
  }

  //check details fund
  const detailsArr = wraperGI.getByTestId('details-fund').locator(':scope > div');
  const details = await detailsArr.all();

  details.forEach(async (detail, index) => {
    await expect(detail).toContainText(
      checkOrigin ? data?.details?.[index]?.detail : data?.details?.[index]
    );
  });

  //check Transaction & Charge Information
  const wrapperTrx = page.locator('[id="Transaction & Charge Information"]');
  const minSubsAmt = numericFormatter(numbString(data?.minSubsAmt), {
    displayType: 'text',
    thousandSeparator: ',',
  });
  let minSwitch = {
    label: 'Min Switch Unit',
    value: numericFormatter(numbString(data?.minSwitchUnit), {
      displayType: 'text',
      thousandSeparator: ',',
    }),
  };
  if (data?.minSwitchType === 'amount') {
    minSwitch = {
      label: 'Min Switch Amount',
      value: numericFormatter(numbString(data?.minSwitchAmt), {
        displayType: 'text',
        prefix: `${data?.currency} `,
        thousandSeparator: ',',
      }),
    };
  }

  const minRedmpUnit = numericFormatter(numbString(data?.minRedmpUnit), {
    displayType: 'text',
    thousandSeparator: ',',
  });
  const minRemUnit = numericFormatter(numbString(data?.minRemUnit), {
    displayType: 'text',
    thousandSeparator: ',',
  });
  const salesFeePerc = numericFormatter(numbString(data?.salesFeePerc), {
    decimalScale: 2,
    displayType: 'text',
    suffix: '%',
    thousandSeparator: ',',
  });
  const serviceTaxPerc = numericFormatter(numbString(data?.serviceTaxPerc), {
    decimalScale: 2,
    displayType: 'text',
    suffix: '%',
    thousandSeparator: ',',
  });
  const expectTrx = [
    {
      label: 'Min Subs Amount',
      value: minSubsAmt,
    },
    { ...minSwitch },
    {
      label: 'Min Redemption Unit',
      value: minRedmpUnit,
    },
    {
      label: 'Holding Redemption Unit',
      value: minRemUnit,
    },
    {
      label: 'Sales Charge',
      value: salesFeePerc,
    },
    {
      label: 'SST',
      value: serviceTaxPerc,
    },
  ];
  for (const check of expectTrx) {
    const container = wrapperTrx.getByTestId(`info-${check.label}`);
    await expect(container.getByTestId('render-info-value')).toHaveText(check.value);
  }

  //check Link Documents
  const wrapperLink = page.locator('[id="Link Documents"]');
  const expectLink = [
    { label: 'Fund Factsheet', value: data?.factSheetUrlEn },
    { label: 'Annual/Interim Funds Report', value: data?.reportUrl },
    { label: 'Prospectus', value: data?.prospectusUrlEn },
    { label: 'Product Highlight Sheet', value: data?.highlightUrlEn },
  ];
  for (const check of expectLink) {
    const container = wrapperLink.getByTestId(`info-${check.label}`);
    await expect(container.getByTestId('render-info-value')).toHaveText(check.value);
  }
};
const backToList = async (page) => {
  const btnBack = page.getByRole('button', { name: 'Back' });
  await expect(btnBack).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(fundData.api) &&
        !pathname.includes(`${fundData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(fundData.path);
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
        pathname.includes(fundData.api) &&
        !pathname.includes(`${fundData.api}/`) &&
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
test.describe.serial('Automation Test Fund Management', () => {
  test.afterAll(async ({ dbMyFunds }) => {
    await dbMyFunds.execute('DELETE FROM fund WHERE code = ?', [fundData.create.code]);
  });
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });
  test('Add new data then approve', async ({ makerPage, checkerPage }) => {
    await goToFundMenu(makerPage);
    await goToFundCreate(makerPage);
    const dataCreate = Object.entries(fundData.create).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataCreate);
    await saveData(makerPage);
    await expect(makerPage).toHaveURL(fundData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, fundData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(fundData.path);
    await findGoToDetail(makerPage, fundData.create);
    await expect(makerPage.getByText(/Detail Fund Management/i)).toBeVisible();
    await checkingData(makerPage, fundData.create);
    await backToList(makerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToFundMenu(makerPage);
    await findGoToEdit(makerPage, fundData.create);
    await expect(makerPage.getByText(/Edit Fund Management/i)).toBeVisible();
    const dataUpdate = Object.entries(fundData.update).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataUpdate, true);
    await saveUpdate(makerPage, fundData.update);
    await expect(makerPage).toHaveURL(fundData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, fundData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(fundData.path);
    await findGoToDetail(makerPage, fundData.update);
    await expect(makerPage.getByText(/Detail Fund Management/i)).toBeVisible();
    await checkingData(makerPage, fundData.update, true);
    await backToList(makerPage);
  });
  test('Delete data then approve', async ({ makerPage, checkerPage }) => {
    await goToFundMenu(makerPage);
    await findGoToDelete(makerPage, fundData.create);
    const dataDetail = await goToApprovalMaintenace(checkerPage, fundData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(fundData.path);
    await findGoToDetail(makerPage, fundData.create);
  });
  test('Update data then reject - update from detail page', async ({ makerPage, checkerPage }) => {
    await goToFundMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.data?.length > 0) {
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRow);
      const detailEdit = await goToEditPage(makerPage);
      const newDataEdit = { ...fundData.update, code: detailEdit.code };
      const newDataEditArray = Object.entries(newDataEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await fillForm(makerPage, newDataEditArray, true);
      await saveUpdate(makerPage, detailEdit);
      await expect(makerPage).toHaveURL(fundData.path);

      const dataApproval = await goToApprovalMaintenace(checkerPage, fundData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(fundData.path);
      await findGoToDetail(makerPage, detailEdit);
      await checkingData(makerPage, detailEdit, true, true);
      await backToList(makerPage);
    }
  });
  test('Delete data then reject - delete from detail page', async ({ makerPage, checkerPage }) => {
    await goToFundMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.totalPages > 1) {
      await goToPage(makerPage, '2');
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      const detail = await goToDetailPage(makerPage, firstRow);
      await deleteData(makerPage, detail);
      const dataApproval = await goToApprovalMaintenace(checkerPage, fundData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(fundData.path);
      await findGoToDetail(makerPage, detail);
    }
  });
  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToFundMenu(makerPage);
    await goToFundCreate(makerPage);
    const btnSave = makerPage.getByRole('button', { name: 'Save' });
    await expect(btnSave).toBeVisible();
    await btnSave.click();
    const errors = makerPage.getByText(/This field is required/i);
    await expect(errors).toHaveCount(22);
    for (let i = 0; i < 22; i++) {
      await expect(errors.nth(i)).toBeVisible();
    }
    await backToList(makerPage);
  });
  test('Trigger auto navigate to list page if code is empty', async ({ makerPage }) => {
    await makerPage.goto(`${fundData.path}/edit`);
    await makerPage.waitForURL(fundData.path);
    await expect(makerPage).toHaveURL(fundData.path);
  });
  test('Trigger auto navigate to page not found if id is empty', async ({ makerPage }) => {
    await makerPage.goto(`${fundData.path}/show`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(fundData.path);
  });
  test('Trigger visit link', async ({ makerPage }) => {
    await goToFundMenu(makerPage);
    await goToFundCreate(makerPage);
    const dataCreate = Object.entries(fundData.create).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataCreate);
    const linkAdd = [
      fundData.create.factSheetUrlEn,
      fundData.create.reportUrl,
      fundData.create.prospectusUrlEn,
      fundData.create.highlightUrlEn,
    ];

    const btnVisitLink = await makerPage.locator('button:has([data-testid="OpenInNewIcon"])').all();
    expect(btnVisitLink).toHaveLength(linkAdd.length);

    await makerPage.evaluate(() => {
      window.__windowOpenCount = 0;

      window.open = () => {
        window.__windowOpenCount++;
        return null;
      };
    });
    for (const link of btnVisitLink) {
      await expect(link).toBeEnabled();
      await link.click();
    }
    const windowOpenCount = await makerPage.evaluate(() => window.__windowOpenCount);
    expect(windowOpenCount).toBe(btnVisitLink.length);

    // input trigger error link validation
    for (const name of ['factSheetUrlEn', 'reportUrl', 'prospectusUrlEn', 'highlightUrlEn']) {
      const inputLink = makerPage.locator(`input[name="${name}"]`);
      await expect(inputLink).toBeEnabled();

      //input invalid link
      await inputLink.fill('facebook');
      await expect(makerPage.locator(`p[id="${name}-helper-text"]`)).toHaveText('Invalid URL');

      const btnVisitLink = inputLink
        .locator('xpath=../../..')
        .getByRole('button', { name: 'Visit Link' });
      await expect(btnVisitLink).toBeEnabled();

      await btnVisitLink.click();
      await checkToastError(makerPage, 'URL is invalid!');

      //input restricted link
      await inputLink.fill('https://www.facebook.com');
      await expect(makerPage.locator(`p[id="${name}-helper-text"]`)).toHaveText(
        'domain is restricted'
      );
      await btnVisitLink.click();
      await checkToastError(makerPage, 'Access to this domain is restricted!');
    }

    await backToList(makerPage);
  });
});
