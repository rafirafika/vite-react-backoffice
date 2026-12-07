import {
  selectSearch,
  rejectTaskMnt,
  approveTaskMnt,
  checkToastSuccess,
  waitClosePageLoader,
  goToApprovalMaintenace,
  checkToastError,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
const custData = JSON.parse(fs.readFileSync('./test/e2e/data/customer.json', 'utf-8'));

const goToCustMngMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Customer');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuCust = page.getByTestId('singleMenu-Customer Management');
  await expect(menuCust).toBeVisible({
    timeout: 10000,
  });

  //get liat at load first menu
  const waitList = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(custData.apiList) && res.request().method() === 'GET' && res.ok();
    },
    { timeout: 5000 }
  );

  await menuCust.click();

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
    const lastData = dataList?.data?.[dataList?.data?.length - 1];
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const [detailDataResp] = await Promise.all([
      page.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return (
          pathname.includes(`${custData.apiDetail}/${lastData.masterId}`) &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      }),
      lastRow.click(),
    ]);
    await expect(page).toHaveURL(`${custData.path}/show/${lastData.masterId}`);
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
        pathname.includes(`${custData.apiDetail}/${data.masterId}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail Customer Management/i)).toBeVisible();
  return await detailDataResp.json();
};

const goToEditPage = async (page, data) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();

  const [getDetailData] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${custData.apiDetail}/${data.masterId}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnEdit.click(),
  ]);

  await expect(page.getByText(/Edit Customer Management/i)).toBeVisible();
  const detailResponse = await getDetailData;
  return await detailResponse.json();
};

const filterData = async (page, data = null) => {
  await page.locator('input[name="idNo"]').fill(data?.idNo ?? '');
  await page.locator('input[name="fullName"]').fill(data?.fullName ?? '');
  await page.locator('input[name="email"]').fill(data?.email ?? '');
  if (data?.status) {
    await selectSearch(page, 'status', data?.status ?? '');
  }
  const btnSearch = page.locator('button:has([data-testid="SearchIcon"])');
  await expect(btnSearch).toBeVisible();
  await btnSearch.click();
  const [respList] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(custData.apiList) && res.request().method() === 'GET' && res.ok();
    }),
    btnSearch.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await respList.json();
};

const fillForm = async (page, data) => {
  for (const item of data) {
    if (item.name === 'areaCode') {
      const selectFlag = page.getByTestId('btn-select-flag');
      await selectFlag.click();
      const search = page.getByPlaceholder('Select dial code');
      await search.fill(item.value);
      await page
        .getByRole('button', {
          name: new RegExp(item.value, 'i'),
        })
        .click();
    } else if (['country', 'state', 'city'].includes(item.name)) {
      await selectSearch(page, item.name, item.value ?? '');
    } else if (item.name === 'line1') {
      await page.locator(`textarea[name=${item.name}]`).fill(item.value);
    } else {
      await page.locator(`input[name=${item.name}]`).fill(item.value);
    }
  }
};
const resetForm = async (page) => {
  await page.locator('input[name="email"]').fill('');
  await page.locator('input[name="mobileNo"]').fill('');
  await page.locator('input[name="country"]').fill('');
  await page.locator('textarea[name="line1"]').fill('');
};
const saveUpdate = async (page, data) => {
  const btnUpdate = page.getByRole('button', { name: 'Update' });
  await expect(btnUpdate).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) =>
        res.url().includes(`${custData.apiDetail}/${data.masterId}`) &&
        res.request().method() === 'PUT' &&
        res.ok()
    ),

    btnUpdate.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data) => {
  //make sure loading is not in screen
  await waitClosePageLoader(page);

  //checking email & mobile no
  const wrapContact = page.locator('[id="Contact Information"]');

  const email = wrapContact.getByTestId('info-Email Address');
  await expect(email.getByTestId('render-info-value')).toHaveText(data?.email);

  const mobile = wrapContact.getByTestId('info-Mobile Number');
  await expect(mobile.getByTestId('render-info-value')).toHaveText(
    `(${data?.areaCode}) ${data?.mobileNo}`
  );

  //checking mailing address
  const wrapAddress = page.locator('[id="Mailing Address"]');
  const country = wrapAddress.getByTestId('info-Country');
  await expect(country.getByTestId('render-info-value')).toHaveText(data?.country);

  const state = wrapAddress.getByTestId('info-State');
  await expect(state.getByTestId('render-info-value')).toHaveText(data?.state);

  const city = wrapAddress.getByTestId('info-City');
  await expect(city.getByTestId('render-info-value')).toHaveText(data?.city);

  const postCode = wrapAddress.getByTestId('info-Postal Code');
  await expect(postCode.getByTestId('render-info-value')).toHaveText(data?.postCode);

  const elmAddress = wrapAddress.getByTestId('info-Address');
  await expect(elmAddress.getByTestId('render-info-value')).toHaveText(data?.line1);
};
const backToList = async (page) => {
  const breadcrumb = page
    .getByRole('navigation', { name: /breadcrumb/i })
    .getByRole('link', { name: 'Customer Management' });

  await expect(breadcrumb).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(custData.apiList) && res.request().method() === 'GET' && res.ok();
    }),
    breadcrumb.click(),
  ]);
  await expect(page).toHaveURL(custData.path);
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
      return pathname.includes(custData.apiList) && res.request().method() === 'GET' && res.ok();
    }),
    btn2.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await response.json();
};

const waitForCheckCode = async (page, elm, code) => {
  const [respCheck] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${custData.apiCheckPostCode}/${code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    elm.blur(),
  ]);
  return await respCheck.json();
};
test.describe.serial('Automation Test Customer Management', () => {
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToCustMngMenu(makerPage);
    const detailCustomer = await findGoToDetail(makerPage, { email: custData.update.emailFind });
    await expect(makerPage.getByText(/Detail Customer Management/i)).toBeVisible();
    const detailEdit = await goToEditPage(makerPage, detailCustomer);
    const dataUpdate = Object.entries(custData.update.data).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataUpdate);
    await saveUpdate(makerPage, detailEdit);
    await expect(makerPage).toHaveURL(custData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, custData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(custData.path);
    await findGoToDetail(makerPage, { email: custData.update.data.email });
    await expect(makerPage.getByText(/Detail Customer Management/i)).toBeVisible();
    await checkingData(makerPage, custData.update.data);
    await backToList(makerPage);
  });

  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToCustMngMenu(makerPage);
    const detailCustomer = await findGoToDetail(makerPage, { email: custData.findData.email });
    await expect(makerPage.getByText(/Detail Customer Management/i)).toBeVisible();
    await goToEditPage(makerPage, detailCustomer);

    await resetForm(makerPage);
    const btnUpd = makerPage.getByRole('button', { name: 'Update' });
    await expect(btnUpd).toBeVisible();
    await btnUpd.click();
    const errors = makerPage.getByText(/This field is required/i);
    await expect(errors).toHaveCount(7);
    for (let i = 0; i < 7; i++) {
      await expect(errors.nth(i)).toBeVisible();
    }

    await makerPage.locator('input[name="mobileNo"]').fill('3444');
    const errMobile = makerPage.getByText(/Please enter 9-11 digits number/i);
    await expect(errMobile).toBeVisible();
    await backToList(makerPage);
  });
  test('Trigger error invalid postal code', async ({ makerPage }) => {
    await goToCustMngMenu(makerPage);
    const detailCustomer = await findGoToDetail(makerPage, { email: custData.findData.email });
    await expect(makerPage.getByText(/Detail Customer Management/i)).toBeVisible();
    await goToEditPage(makerPage, detailCustomer);

    //change invalid post code
    const invalid = '22222';
    const inputPostCode = makerPage.locator('input[name="postCode"]');
    await inputPostCode.fill(invalid);
    await waitForCheckCode(makerPage, inputPostCode, invalid);
    const errors = makerPage.getByText(/Invalid postal code/i);
    await expect(errors).toBeVisible();

    //reset state and city
    await makerPage.locator('input[name="city"]').fill('');
    await expect(makerPage.locator('input[name="postCode"]')).toHaveValue('');
    await makerPage.locator('input[name="state"]').fill('');

    //enter valid data
    await selectSearch(makerPage, 'state', custData.update.data.state);
    await selectSearch(makerPage, 'city', custData.update.data.city);
    const inputPostCode2 = makerPage.locator('input[name="postCode"]');
    await inputPostCode2.fill(custData.update.data.postCode);
    await waitForCheckCode(makerPage, inputPostCode2, custData.update.data.postCode);
    await expect(makerPage.getByText(/Invalid postal code/i)).not.toBeVisible();
    await backToList(makerPage);
  });

  test('Trigger change page in page list', async ({ makerPage }) => {
    await goToCustMngMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.totalPages > 1) {
      const dataPage2 = await goToPage(makerPage, '2');
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, dataPage2?.data?.[0], firstRow);
      await backToList(makerPage);
      await goToPage(makerPage, '1');
    }
  });
  test('Trigger change tab in detail page', async ({ makerPage }) => {
    await goToCustMngMenu(makerPage);
    await findGoToDetail(makerPage, { email: custData.findData.email });
    await expect(makerPage.getByText(/Detail Customer Management/i)).toBeVisible();
    await waitClosePageLoader(makerPage);
    const tabPortfolio = makerPage.locator('button[id$="-portfolio"]');
    await expect(tabPortfolio).toBeVisible();

    const [] = await Promise.all([
      makerPage.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return (
          pathname.includes(custData.apiGetStatus) && res.request().method() === 'GET' && res.ok()
        );
      }),
      makerPage.waitForResponse((res) => {
        const url = new URL(res.url());
        return (
          url.pathname.includes(custData.apiGetCashPortfolio) &&
          url.searchParams.get('planId') === 'CASH' &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      }),
      tabPortfolio.click(),
    ]);

    //check pagination portfolio
    const pagination = makerPage.getByRole('navigation', { name: 'pagination navigation' });
    await expect(pagination).toBeVisible();
    const btn2 = pagination.getByRole('button', { name: '2' });
    await expect(btn2).toBeVisible();
    await btn2.click();

    //search fund
    const inputFund = makerPage.locator('input[name="findName"]');
    await expect(inputFund).toBeVisible();
    await inputFund.fill('random name');
    const tableBody = makerPage.locator('tbody');
    await expect(tableBody).toHaveText(/no portfolio yet/i);

    const btnBack = makerPage.getByRole('button', { name: 'Back' });
    await expect(btnBack).toBeVisible();
    await btnBack.click();
  });
  test('Trigger function download ecdd', async ({ makerPage }) => {
    await goToCustMngMenu(makerPage);

    const dataList = await filterData(makerPage, { email: custData.findData.email });

    if (dataList?.data?.length === 1) {
      const lastData = dataList.data[dataList.data.length - 1];
      const lastRow = makerPage.locator('tbody tr').last();

      await expect(lastRow).toBeVisible();

      const ecddFilesPromise = makerPage.waitForResponse((res) => {
        const url = new URL(res.url());

        return (
          url.pathname.includes(custData.apiGetEcddDoc) &&
          url.pathname.endsWith('/files') &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      });

      const [respCustomer] = await Promise.all([
        makerPage.waitForResponse((res) => {
          const pathname = new URL(res.url()).pathname;

          return (
            pathname.includes(`${custData.apiDetail}/${lastData.masterId}`) &&
            res.request().method() === 'GET' &&
            res.ok()
          );
        }),

        lastRow.click(),
      ]);

      const dataCustomer = await respCustomer.json();

      // wait fo request ECDD
      let ecddFiles = [];

      if (dataCustomer?.ecddStatus?.id) {
        const ecddFilesResp = await ecddFilesPromise;
        ecddFiles = await ecddFilesResp.json();
      }

      await expect(makerPage.getByText(/Detail Customer Management/i)).toBeVisible();
      await waitClosePageLoader(makerPage);

      if (ecddFiles?.length > 0) {
        const dataRaw = ecddFiles?.[0];
        const wrapper = makerPage.locator('[id="Uploaded Supporting Document"]');
        await expect(wrapper).toBeVisible();
        const firstRow = wrapper.locator('tbody tr').first();
        await expect(firstRow).toBeVisible();
        const btnDownload = firstRow.locator('td').last().locator('button');
        await expect(btnDownload).toBeVisible();
        const [respDoc, fileDownload] = await Promise.all([
          makerPage.waitForResponse((res) => {
            const pathname = new URL(res.url()).pathname;
            return (
              pathname.includes(
                `${custData.apiGetEcddDoc}/${dataCustomer?.ecddStatus?.id}/files/${ecddFiles?.[0].id}`
              ) && res.request().method() === 'GET'
            );
          }),
          makerPage.waitForEvent('download'),
          btnDownload.click(),
        ]);
        if (!respDoc.ok()) {
          checkToastError(makerPage, 'ECDD Files not found!');
        } else {
          expect(fileDownload.suggestedFilename()).toBe(dataRaw?.fileName);
        }
      }
    } else if (dataList?.data?.length === 0) {
      const lastRow = page.locator('tbody tr').last();
      await expect(lastRow).toHaveText(/No data found/i);
    }
  });
});
