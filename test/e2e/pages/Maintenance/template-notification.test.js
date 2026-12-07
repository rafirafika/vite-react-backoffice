import {
  rejectTaskMnt,
  approveTaskMnt,
  checkToastSuccess,
  goToApprovalMaintenace,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
const notifData = JSON.parse(
  fs.readFileSync('./test/e2e/data/template-notification.json', 'utf-8')
);

const goToNotifMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Maintenance');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuNotif = page.getByTestId('singleMenu-Template Notification');
  await expect(menuNotif).toBeVisible({
    timeout: 10000,
  });

  //get liat at load first menu
  const waitList = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(notifData.api) &&
        !pathname.includes(`${notifData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    },
    { timeout: 5000 }
  );

  await menuNotif.click();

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
          pathname.includes(`${notifData.api}/${data.code}`) &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      }),
      lastRow.click(),
    ]);
    await expect(page).toHaveURL(`${notifData.path}/show/${data.code}`);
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
        pathname.includes(`${notifData.api}/${data.code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail Template Notification/i)).toBeVisible();
  return await detailDataResp.json();
};

const goToEditPage = async (page, data) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();

  const [getDetailData] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${notifData.api}/${data.code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnEdit.click(),
  ]);

  await expect(page.getByText(/Edit Template Notification/i)).toBeVisible();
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
        pathname.includes(`${notifData.api}/${data.code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    });
    await btnEdit.click();
    await expect(page).toHaveURL(`${notifData.path}/edit/${data.code}`);

    const detailResponse = await getDetailData;
    return await detailResponse.json();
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
      return pathname.includes(notifData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btnSearch.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await respList.json();
};

const fillForm = async (page, data) => {
  const inputTxtArea = ['description', 'mobile', 'sms'];
  const skipInput = ['code', 'name', 'emailEN', 'emailMY'];
  for (const item of data) {
    if (skipInput.includes(item.name)) continue;
    if (inputTxtArea.includes(item.name)) {
      await page.locator(`textarea[id=${item.name}]`).fill(item.value);
    } else {
      await page.locator(`input[id=${item.name}]`).fill(item.value);
    }
  }

  //handle input rich text for content email (EN & MY);
  const txtEmailEN = data.find((item) => item.name === 'emailEN')?.value ?? '';
  const txtEmailMY = data.find((item) => item.name === 'emailMY')?.value ?? '';
  const locator = [
    { testid: 'FormRow-Text in English', value: txtEmailEN },
    { testid: 'FormRow-Text in Malay', value: txtEmailMY },
  ];
  for (const item of locator) {
    const input = page.getByTestId(item.testid).getByRole('textbox');
    await input.fill(item.value);
  }
};

const saveUpdate = async (page) => {
  const btnUpdate = page.getByRole('button', { name: 'Update' });
  await expect(btnUpdate).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes(notifData.api) && res.request().method() === 'PUT' && res.ok()
    ),

    btnUpdate.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data) => {
  const fields = new Set(['code', 'name', 'description']);

  for (const { name, value } of data) {
    if (!fields.has(name) || !value) continue;
    await expect(
      page.getByRole('heading', {
        name: String(value),
        exact: true,
      })
    ).toBeVisible();
  }

  //checking template
  const expectSubject = data?.find((item) => item.name === 'email')?.value ?? '';
  const txtEmailEN = data.find((item) => item.name === 'emailEN')?.value ?? '';
  const txtEmailMY = data.find((item) => item.name === 'emailMY')?.value ?? '';
  const expectEmail = [
    { testid: 'info-Subject', value: expectSubject },
    { testid: 'info-Text in English', value: txtEmailEN },
    { testid: 'info-Text in Malay', value: txtEmailMY },
  ];
  const AppBarEmail = page.getByTestId('AppBar-email');
  for (const item of expectEmail) {
    const elmSubject = AppBarEmail.getByTestId(item.testid);
    const value = elmSubject.getByTestId('render-info-value');
    expect(normalizeText(await value.innerText())).toBe(normalizeText(item.value));
  }

  const expectSms = data?.find((item) => item.name === 'sms')?.value ?? '';
  const AppBarSms = page.getByTestId('AppBar-sms');
  const elmInfoSms = AppBarSms.getByTestId('info-Text');
  const valueSms = elmInfoSms.getByTestId('render-info-value');
  expect(normalizeText(await valueSms.innerText())).toBe(normalizeText(expectSms));

  const expectMobile = data?.find((item) => item.name === 'mobile')?.value ?? '';
  const AppBarMobile = page.getByTestId('AppBar-mobile');
  const elmInfoMobile = AppBarMobile.getByTestId('info-Text');
  const valueMobile = elmInfoMobile.getByTestId('render-info-value');
  expect(normalizeText(await valueMobile.innerText())).toBe(normalizeText(expectMobile));
};
const backToList = async (page) => {
  const btnBack = page.getByRole('button', { name: 'Back' });
  await expect(btnBack).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(notifData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(notifData.path);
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
      return pathname.includes(notifData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btn2.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await response.json();
};

const normalizeText = (text) =>
  text
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
test.describe.serial('Automation Test Template Notification', () => {
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToNotifMenu(makerPage);
    await findGoToEdit(makerPage, notifData.update);
    await expect(makerPage.getByText(/Edit Template Notification/i)).toBeVisible();
    const dataUpdate = Object.entries(notifData.update).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataUpdate);
    await saveUpdate(makerPage);
    await expect(makerPage).toHaveURL(notifData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, notifData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(notifData.path);
    await findGoToDetail(makerPage, notifData.update);
    await expect(makerPage.getByText(/Detail Template Notification/i)).toBeVisible();
    await checkingData(makerPage, dataUpdate);
    await backToList(makerPage);
  });

  test('Update data then reject - update from detail page', async ({ makerPage, checkerPage }) => {
    await goToNotifMenu(makerPage);
    const list = await filterData(makerPage, notifData.updateReject);
    if (list?.data?.length > 0) {
      const firstRawData = structuredClone(list?.data?.[0]);
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRawData, firstRow);
      const detailEdit = await goToEditPage(makerPage, firstRawData);
      const newDataEdit = { ...notifData.updateReject, code: detailEdit.code };
      const newDataEditArray = Object.entries(newDataEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await fillForm(makerPage, newDataEditArray);
      await saveUpdate(makerPage);
      await expect(makerPage).toHaveURL(notifData.path);

      const dataApproval = await goToApprovalMaintenace(checkerPage, notifData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(notifData.path);
      await findGoToDetail(makerPage, detailEdit);

      const emailEn = detailEdit?.templates?.find(
        (item) => item.type === 'email' && item.lang === 'en'
      );
      const emailMy = detailEdit?.templates?.find(
        (item) => item.type === 'email' && item.lang === 'my'
      );

      const sms = detailEdit?.templates?.find((item) => item.type === 'sms' && item.lang === 'en');
      const mobile = detailEdit?.templates?.find(
        (item) => item.type === 'mobile' && item.lang === 'en'
      );

      const detailEditArray = [
        { name: 'code', value: detailEdit?.code },
        { name: 'name', value: detailEdit?.name },
        { name: 'description', value: detailEdit?.description },
        { name: 'email', value: emailEn?.subject ?? '' },
        { name: 'emailEN', value: emailEn?.template ?? '' },
        { name: 'emailMY', value: emailMy?.template ?? '' },
        { name: 'sms', value: sms?.template ?? '' },
        { name: 'mobile', value: mobile?.template ?? '' },
      ];
      await checkingData(makerPage, detailEditArray);
      await backToList(makerPage);
    }
  });

  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToNotifMenu(makerPage);
    await findGoToEdit(makerPage, notifData.update);
    await expect(makerPage.getByText(/Edit Template Notification/i)).toBeVisible();
    const dataUpdate = Object.entries(notifData.update).map(([key, value]) => ({
      name: key,
      value: key !== 'code' ? '' : value,
    }));

    await fillForm(makerPage, dataUpdate);
    const btnUpd = makerPage.getByRole('button', { name: 'Update' });
    await expect(btnUpd).toBeVisible();
    await btnUpd.click();
    const errors = makerPage.getByText(/This field is required/i);
    await expect(errors).toHaveCount(5);
    for (let i = 0; i < 5; i++) {
      await expect(errors.nth(i)).toBeVisible();
    }
    await backToList(makerPage);
  });
  test('Trigger change page in page list', async ({ makerPage, checkerPage }) => {
    await goToNotifMenu(makerPage);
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
});
