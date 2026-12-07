import {
  c_dateStr,
  inputSwitch,
  rejectTaskMnt,
  approveTaskMnt,
  chooseCalendar,
  checkToastError,
  checkToastSuccess,
  goToApprovalMaintenace,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
import moment from 'moment-timezone';

const newsFeedData = JSON.parse(fs.readFileSync('./test/e2e/data/neews-feed.json', 'utf-8'));
const configData = JSON.parse(fs.readFileSync('./test/e2e/data/system-config.json', 'utf-8'));

const goToFeedMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Marketing');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuFeed = page.getByTestId('singleMenu-News Feed');
  await expect(menuFeed).toBeVisible({
    timeout: 10000,
  });

  //get data at load first menu
  const waitFeed = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(newsFeedData.api) &&
        !pathname.includes(`${newsFeedData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    },
    { timeout: 5000 }
  );

  await menuFeed.click();

  try {
    await waitFeed;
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
          pathname.includes(`${newsFeedData.api}/`) && res.request().method() === 'GET' && res.ok()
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
        pathname.includes(`${newsFeedData.api}/`) && res.request().method() === 'GET' && res.ok()
      );
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail News Feed/i)).toBeVisible();
  return await response.json();
};

const goToEditPage = async (page) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${newsFeedData.api}/`) && res.request().method() === 'GET' && res.ok()
      );
    }),
    btnEdit.click(),
  ]);
  await expect(page.getByText(/Edit News Feed/i)).toBeVisible();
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
          pathname.includes(`${newsFeedData.api}/`) && res.request().method() === 'GET' && res.ok()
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
          pathname.includes(`${newsFeedData.api}/${data.id}`) &&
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
  await page.locator('input[name="id"]').fill(data?.id ?? '');
  await page.locator('input[name="name"]').fill(data?.name ?? '');
  const btnSearch = page.locator('button:has([data-testid="SearchIcon"])');
  await expect(btnSearch).toBeVisible();
  await btnSearch.click();
  const [respList] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(newsFeedData.api) &&
        !pathname.includes(`${newsFeedData.api}/`) &&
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
const goToPgBgCreate = async (page) => {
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

  await expect(page).toHaveURL(`${newsFeedData.path}/create`);
  await expect(page.getByText(/Create News Feed/i)).toBeVisible();

  const dataDomainRaw = await respDomain.json();
  const dataDomain = dataDomainRaw?.value?.split(',') ?? [];
  return { dataDomain };
};
const fillForm = async (page, data, isEdit = false) => {
  const dateFrom = isEdit
    ? moment().add(2, 'months').format('DD/MM/YYYY')
    : moment().add(1, 'months').format('DD/MM/YYYY');
  const dateTo = isEdit
    ? moment(dateFrom, 'DD/MM/YYYY').add(2, 'months').format('DD/MM/YYYY')
    : moment(dateFrom, 'DD/MM/YYYY').add(1, 'months').format('DD/MM/YYYY');

  for (const item of data) {
    if (isEdit && item.name === 'id') continue;
    if (item.name === 'publishDateFrom') {
      await chooseCalendar(page, item.name, dateFrom);
    } else if (item.name === 'publishDateTo') {
      await chooseCalendar(page, item.name, dateTo);
    } else if (item.name === 'descriptionEn') {
      await page.locator(`textarea[name=${item.name}]`).fill(item.value);
    } else if (item.name === 'isActive') {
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
      (res) => res.url().includes(newsFeedData.api) && res.request().method() === 'POST' && res.ok()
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
        res.url().includes(`${newsFeedData.api}/${data.id}`) &&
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
        pathname.includes(`${newsFeedData.api}/${data.id}`) &&
        res.request().method() === 'DELETE' &&
        res.ok()
      );
    }),
    btnYes.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data, isDataEdit = false) => {
  const fields = new Set([
    'isActive',
    'id',
    'name',
    'imageUrl',
    'articleUrlEn',
    'descriptionEn',
    'publishDateFrom',
    'publishDateTo',
  ]);

  const publishDateFrom = isDataEdit
    ? moment().add(2, 'months').format('DD/MM/YYYY')
    : moment().add(1, 'months').format('DD/MM/YYYY');
  const publishDateTo = isDataEdit
    ? moment(publishDateFrom, 'DD/MM/YYYY').add(2, 'months').format('DD/MM/YYYY')
    : moment(publishDateFrom, 'DD/MM/YYYY').add(1, 'months').format('DD/MM/YYYY');

  for (const { name, value } of data) {
    if (!fields.has(name) || !value) continue;
    let newValue = value;
    if (name === 'isActive') {
      newValue = value === true ? 'Active' : 'Inactive';
      const chipStatus = page.locator('.MuiChip-label').filter({
        hasText: String(newValue),
      });

      await expect(chipStatus).toBeVisible();
    } else {
      if (name === 'publishDateFrom') {
        newValue = publishDateFrom;
      } else if (name === 'publishDateTo') {
        newValue = publishDateTo;
      }
      await expect(
        page.getByRole('heading', {
          name: String(newValue),
          exact: true,
        })
      ).toBeVisible();
    }
  }
};

const checkingDataResp = async (page, data) => {
  const fields = new Set([
    'isActive',
    'id',
    'name',
    'imageUrl',
    'articleUrlEn',
    'descriptionEn',
    'publishDateFrom',
    'publishDateTo',
  ]);

  for (const { name, value } of data) {
    if (!fields.has(name) || !value) continue;
    let newValue = value;
    if (name === 'isActive') {
      newValue = value === true ? 'Active' : 'Inactive';
      const chipStatus = page.locator('.MuiChip-label').filter({
        hasText: String(newValue),
      });

      await expect(chipStatus).toBeVisible();
    } else {
      if (name === 'publishDateFrom' || name === 'publishDateTo') {
        newValue = await c_dateStr(value);
      }
      await expect(
        page.getByRole('heading', {
          name: String(newValue),
          exact: true,
        })
      ).toBeVisible();
    }
  }
};

const backToList = async (page) => {
  const btnBack = page.getByRole('button', { name: 'Back' });
  await expect(btnBack).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(newsFeedData.api) &&
        !pathname.includes(`${newsFeedData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(newsFeedData.path);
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
        pathname.includes(newsFeedData.api) &&
        !pathname.includes(`${newsFeedData.api}/`) &&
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
test.describe.serial('Automation Test News Feed', () => {
  // test.afterAll(async ({ dbMyFeeds }) => {
  //   await dbMyFeeds.execute('DELETE FROM feeds WHERE id = ?', [newsFeedData.create.id]);
  // });
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });
  test('Add new data then approve', async ({ makerPage, checkerPage }) => {
    await goToFeedMenu(makerPage);
    await goToPgBgCreate(makerPage);
    const dataCreate = Object.entries(newsFeedData.create).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataCreate);
    await saveData(makerPage);
    await expect(makerPage).toHaveURL(newsFeedData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, newsFeedData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(newsFeedData.path);
    await findGoToDetail(makerPage, newsFeedData.create);
    await expect(makerPage.getByText(/Detail News Feed/i)).toBeVisible();
    await checkingData(makerPage, dataCreate);
    await backToList(makerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToFeedMenu(makerPage);
    await findGoToEdit(makerPage, newsFeedData.create);
    await expect(makerPage.getByText(/Edit News Feed/i)).toBeVisible();
    const dataUpdate = Object.entries(newsFeedData.update).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataUpdate, true);
    await saveUpdate(makerPage, newsFeedData.update);
    await expect(makerPage).toHaveURL(newsFeedData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, newsFeedData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(newsFeedData.path);
    await findGoToDetail(makerPage, newsFeedData.update);
    await expect(makerPage.getByText(/Detail News Feed/i)).toBeVisible();
    await checkingData(makerPage, dataUpdate, true);
    await backToList(makerPage);
  });
  test('Delete data then approve', async ({ makerPage, checkerPage }) => {
    await goToFeedMenu(makerPage);
    await findGoToDelete(makerPage, newsFeedData.create);
    const dataDetail = await goToApprovalMaintenace(checkerPage, newsFeedData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(newsFeedData.path);
    await findGoToDetail(makerPage, newsFeedData.create);
  });
  test('Update data then reject - update from detail page', async ({ makerPage, checkerPage }) => {
    await goToFeedMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.data?.length > 0) {
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRow);
      const detailEdit = await goToEditPage(makerPage);
      const newDataEdit = { ...newsFeedData.update, id: detailEdit.id };
      const newDataEditArray = Object.entries(newDataEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await fillForm(makerPage, newDataEditArray, true);
      await saveUpdate(makerPage, detailEdit);
      await expect(makerPage).toHaveURL(newsFeedData.path);

      const dataApproval = await goToApprovalMaintenace(checkerPage, newsFeedData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(newsFeedData.path);
      await findGoToDetail(makerPage, detailEdit);
      const detailEditArray = Object.entries(detailEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await checkingDataResp(makerPage, detailEditArray);
    }
  });
  test('Delete data then reject - delete from detail page', async ({ makerPage, checkerPage }) => {
    await goToFeedMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.totalPages > 1) {
      await goToPage(makerPage, '2');
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      const detail = await goToDetailPage(makerPage, firstRow);
      await deleteData(makerPage, detail);
      const dataApproval = await goToApprovalMaintenace(checkerPage, newsFeedData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(newsFeedData.path);
      await findGoToDetail(makerPage, detail);
    } else {
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      const detail = await goToDetailPage(makerPage, firstRow);
      await deleteData(makerPage, detail);
      const dataApproval = await goToApprovalMaintenace(checkerPage, newsFeedData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(newsFeedData.path);
      await findGoToDetail(makerPage, detail);
    }
  });
  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToFeedMenu(makerPage);
    await goToPgBgCreate(makerPage);
    const btnSave = makerPage.getByRole('button', { name: 'Save' });
    await expect(btnSave).toBeVisible();
    await btnSave.click();
    const errors = makerPage.getByText(/This field is required/i);
    await expect(errors).toHaveCount(7);
    for (let i = 0; i < 7; i++) {
      await expect(errors.nth(i)).toBeVisible();
    }
    await backToList(makerPage);
  });
  test('Trigger auto navigate to list page if id is empty', async ({ makerPage }) => {
    await makerPage.goto(`${newsFeedData.path}/edit`);
    await makerPage.waitForURL(newsFeedData.path);
    await expect(makerPage).toHaveURL(newsFeedData.path);
  });
  test('Trigger auto navigate to page not found if id is empty', async ({ makerPage }) => {
    await makerPage.goto(`${newsFeedData.path}/show`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(newsFeedData.path);
  });
  test('Trigger open modal view image and open link', async ({ makerPage }) => {
    await goToFeedMenu(makerPage);
    const { dataDomain } = await goToPgBgCreate(makerPage);
    const dataCreate = Object.entries(newsFeedData.create).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataCreate);

    //input invalid image link
    const inputImg = makerPage.locator('input[name="imageUrl"]');
    await expect(inputImg).toBeEnabled();
    await inputImg.fill('image');
    await expect(makerPage.locator('p[id="imageUrl-helper-text"]')).toHaveText('Invalid URL');

    const btnViewImg = makerPage.locator('button:has([data-testid="PreviewIcon"])');
    await expect(btnViewImg).toBeEnabled();
    await btnViewImg.click();
    await checkToastError(makerPage, 'URL is invalid!');

    //input restricted image link
    await inputImg.fill(newsFeedData.dataTesting.restrictedImg);
    await expect(makerPage.locator('p[id="imageUrl-helper-text"]')).toHaveText(
      'domain is restricted'
    );
    await btnViewImg.click();
    await checkToastError(makerPage, 'Access to this domain is restricted!');

    //input non image valid link & not restricted
    const randomLink = dataDomain?.[0] ?? 'www.kaf.com.my';
    await inputImg.fill(`https://${randomLink}`);
    await btnViewImg.click();
    await checkToastError(makerPage, 'Unable to load image', 50000);

    //input image valid link & not restricted
    await inputImg.fill(newsFeedData.create.imageUrl);
    await btnViewImg.click();
    const modal = makerPage.getByTestId('modal-view-logo');
    await expect(modal).toBeVisible();
    const backdrop = modal.locator('.MuiBackdrop-root.MuiModal-backdrop');
    await expect(backdrop).toBeVisible();
    await makerPage.mouse.click(10, 10); //this is how to close backdrop
    await expect(modal).not.toBeVisible();

    const inputLink = makerPage.locator('input[name="articleUrlEn"]');
    await expect(inputLink).toBeEnabled();

    //input invalid link
    await inputLink.fill('facebook');
    await expect(makerPage.locator('p[id="articleUrlEn-helper-text"]')).toHaveText('Invalid URL');

    const btnVisitLink = makerPage.locator('button:has([data-testid="OpenInNewIcon"])');
    await expect(btnVisitLink).toBeEnabled();
    await btnVisitLink.click();
    await checkToastError(makerPage, 'URL is invalid!');

    //input restricted link
    await inputLink.fill('https://www.facebook.com');
    await expect(makerPage.locator('p[id="articleUrlEn-helper-text"]')).toHaveText(
      'domain is restricted'
    );
    await btnVisitLink.click();
    await checkToastError(makerPage, 'Access to this domain is restricted!');

    //input valid link not restricted
    const validLink = dataDomain?.[0] ?? 'www.kaf.com.my';
    await inputLink.fill(`https://${validLink}`);
    await btnVisitLink.click();

    const [popup] = await Promise.all([makerPage.waitForEvent('popup'), btnVisitLink.click()]);
    expect(popup.url()).toBe(`https://${validLink}/`);
    await backToList(makerPage);
  });
});
