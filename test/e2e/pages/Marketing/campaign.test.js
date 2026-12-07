import {
  c_dateStr,
  selectOption,
  rejectTaskMnt,
  approveTaskMnt,
  chooseCalendar,
  checkToastSuccess,
  goToApprovalMaintenace,
  checkToastError,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
import moment from 'moment-timezone';

const campData = JSON.parse(fs.readFileSync('./test/e2e/data/campaign.json', 'utf-8'));
const configData = JSON.parse(fs.readFileSync('./test/e2e/data/system-config.json', 'utf-8'));

const goToCampMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Marketing');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuCamp = page.getByTestId('singleMenu-Campaign');
  await expect(menuCamp).toBeVisible({
    timeout: 10000,
  });

  //get data at load first menu
  const waitList = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(campData.api) &&
        !pathname.includes(`${campData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    },
    { timeout: 5000 }
  );

  await menuCamp.click();

  try {
    await waitList;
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
          pathname.includes(`${campData.api}/`) && res.request().method() === 'GET' && res.ok()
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
      return pathname.includes(`${campData.api}/`) && res.request().method() === 'GET' && res.ok();
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail Campaign/i)).toBeVisible();
  return await response.json();
};

const goToEditPage = async (page) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();
  const [respConfig, respDetail] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(configData.apiListDomain) && res.request().method() === 'GET' && res.ok()
      );
    }),
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(`${campData.api}/`) && res.request().method() === 'GET' && res.ok();
    }),
    btnEdit.click(),
  ]);
  await expect(page.getByText(/Edit Campaign/i)).toBeVisible();
  const dataDomainRaw = await respConfig.json();
  const dataDomain = dataDomainRaw?.value?.split(',') ?? [];
  return { detailEdit: await respDetail.json(), dataDomain };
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
          pathname.includes(`${campData.api}/`) && res.request().method() === 'GET' && res.ok()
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
          pathname.includes(`${campData.api}/${data.id}`) &&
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
  await page.locator('input[name="search"]').fill(data?.name ?? '');
  const btnSearch = page.locator('button:has([data-testid="SearchIcon"])');
  await expect(btnSearch).toBeVisible();
  await btnSearch.click();
  const [respList] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(campData.api) &&
        !pathname.includes(`${campData.api}/`) &&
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
const goToCampCreate = async (page) => {
  const btnAdd = page.locator('button:has([data-testid="AddIcon"])');
  await expect(btnAdd).toBeVisible();
  await btnAdd.click();
  await expect(page).toHaveURL(`${campData.path}/create`);
  await expect(page.getByText(/Create Campaign/i)).toBeVisible();
};
const fillForm = async (page, data, isEdit = false) => {
  const dateFrom = isEdit
    ? moment().add(3, 'months').format('DD/MM/YYYY')
    : moment().add(2, 'months').format('DD/MM/YYYY');
  const dateTo = isEdit
    ? moment(dateFrom, 'DD/MM/YYYY').add(3, 'months').format('DD/MM/YYYY')
    : moment(dateFrom, 'DD/MM/YYYY').add(2, 'months').format('DD/MM/YYYY');

  for (const item of data) {
    if (isEdit && (item.name === 'id' || item.name === 'type')) continue;
    if (item.name === 'startDate') {
      await chooseCalendar(page, item.name, dateFrom);
    } else if (item.name === 'endDate') {
      await chooseCalendar(page, item.name, dateTo);
    } else if (item.name === 'type') {
      await selectOption(page, null, item.name, item.value);
    } else {
      await page.locator(`input[name=${item.name}]`).fill(item.value);
    }
  }

  //handle puck data
  if (!isEdit) {
    const componentName = isEdit ? 'Timeline' : 'Text';
    const comp = page
      .getByTestId(`drawer-item:${componentName}`)
      .locator('div[class*="DrawerItem-draggable"]');
    await expect(comp).toBeVisible();
    const frame = page.frameLocator('#preview-frame');
    const dropZone = frame.getByTestId('dropzone:root:default-zone');
    await expect(dropZone).toBeVisible();

    // make sure the mouse is not in strange post
    await page.mouse.move(0, 0);

    await comp.scrollIntoViewIfNeeded();
    await dropZone.scrollIntoViewIfNeeded();

    // give a time Puck/dnd-kit to settle
    await page.waitForTimeout(10000);

    await comp.dragTo(dropZone, {
      timeout: 10000,
    });

    // Puck/dnd-kit can make temp clone.
    // dont match the clone.
    const renderedComponent = dropZone.locator(
      `[data-puck-component^="${componentName}-"]:not([data-dnd-placeholder="clone"])`
    );

    await expect(renderedComponent).toBeVisible({
      timeout: 20000,
    });

    await expect(renderedComponent).not.toHaveAttribute('data-dnd-dragging', 'true', {
      timeout: 10000,
    });

    console.log(
      await dropZone
        .locator('[data-puck-component]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('data-puck-component')))
    );

    const publish = page
      .locator('span')
      .filter({ hasText: /^Publish$/ })
      .filter({ has: page.locator('svg.lucide-globe') });
    await expect(publish).toBeVisible();
    await publish.click();
  }
};
async function dragToPuck(page, source, target) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await source.scrollIntoViewIfNeeded();
      await target.scrollIntoViewIfNeeded();

      const sourceBox = await source.boundingBox();
      const targetBox = await target.boundingBox();

      if (!sourceBox || !targetBox) {
        throw new Error('Source/target bounding box tidak ditemukan');
      }

      const sx = sourceBox.x + sourceBox.width / 2;
      const sy = sourceBox.y + sourceBox.height / 2;

      const tx = targetBox.x + targetBox.width / 2;
      const ty = targetBox.y + targetBox.height / 2;

      await page.mouse.move(sx, sy);
      await page.waitForTimeout(100);

      await page.mouse.down();

      await page.mouse.move(sx + 5, sy + 5, {
        steps: 5,
      });

      await page.waitForTimeout(150);

      await page.mouse.move(tx, ty, {
        steps: 25,
      });

      await page.waitForTimeout(200);

      await page.mouse.up();

      return;
    } catch (error) {
      if (attempt === 3) throw error;

      // Pastikan pointer dilepas sebelum retry
      try {
        await page.mouse.up();
      } catch {}

      await page.waitForTimeout(300);
    }
  }
}
const saveData = async (page) => {
  const btnSave = page.getByRole('button', { name: 'Save' });
  await expect(btnSave).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes(campData.api) && res.request().method() === 'POST' && res.ok()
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
        res.url().includes(`${campData.api}/${data.id}`) &&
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
        pathname.includes(`${campData.api}/${data.id}`) &&
        res.request().method() === 'DELETE' &&
        res.ok()
      );
    }),
    btnYes.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data, isDataEdit = false) => {
  const fields = new Set(['id', 'name', 'type', 'desc', 'extUrl', 'startDate', 'endDate']);

  const startDate = isDataEdit
    ? moment().add(3, 'months').format('DD/MM/YYYY')
    : moment().add(2, 'months').format('DD/MM/YYYY');
  const endDate = isDataEdit
    ? moment(startDate, 'DD/MM/YYYY').add(3, 'months').format('DD/MM/YYYY')
    : moment(startDate, 'DD/MM/YYYY').add(2, 'months').format('DD/MM/YYYY');

  for (const { name, value } of data) {
    if (!fields.has(name) || !value) continue;
    let newValue = value;
    if (name === 'startDate') {
      newValue = startDate;
    } else if (name === 'endDate') {
      newValue = endDate;
    }
    await expect(
      page.getByRole('heading', {
        name: String(newValue),
        exact: true,
      })
    ).toBeVisible();
  }
};

const checkingDataResp = async (page, data) => {
  const fields = new Set(['id', 'name', 'type', 'desc', 'extUrl', 'startDate', 'endDate']);

  for (const { name, value } of data) {
    if (!fields.has(name) || !value) continue;
    let newValue = value;

    if (name === 'startDate' || name === 'endDate') {
      newValue = await c_dateStr(value);
    }
    await expect(
      page.getByRole('heading', {
        name: String(newValue),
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
        pathname.includes(campData.api) &&
        !pathname.includes(`${campData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(campData.path);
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
        pathname.includes(campData.api) &&
        !pathname.includes(`${campData.api}/`) &&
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
test.describe.serial('Automation Test Campaign', () => {
  test.afterAll(async ({ dbFunds }) => {
    await dbFunds.execute('DELETE FROM campaign WHERE id = ?', [campData.create.id]);
  });
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });
  test('Add new data then approve', async ({ makerPage, checkerPage }) => {
    await goToCampMenu(makerPage);
    await goToCampCreate(makerPage);
    const dataCreate = Object.entries(campData.create).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataCreate);
    await saveData(makerPage);
    await expect(makerPage).toHaveURL(campData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, campData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(campData.path);
    await findGoToDetail(makerPage, campData.create);
    await expect(makerPage.getByText(/Detail Campaign/i)).toBeVisible();
    await checkingData(makerPage, dataCreate);
    await backToList(makerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToCampMenu(makerPage);
    await findGoToEdit(makerPage, campData.create);
    await expect(makerPage.getByText(/Edit Campaign/i)).toBeVisible();
    const dataUpdate = Object.entries(campData.update).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataUpdate, true);
    await saveUpdate(makerPage, campData.update);
    await expect(makerPage).toHaveURL(campData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, campData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(campData.path);
    await findGoToDetail(makerPage, campData.update);
    await expect(makerPage.getByText(/Detail Campaign/i)).toBeVisible();
    await checkingData(makerPage, dataUpdate, true);
    await backToList(makerPage);
  });
  test('Delete data then approve', async ({ makerPage, checkerPage }) => {
    await goToCampMenu(makerPage);
    await findGoToDelete(makerPage, campData.update);
    const dataDetail = await goToApprovalMaintenace(checkerPage, campData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(campData.path);
    await findGoToDetail(makerPage, campData.update);
  });
  test('Update data then reject - update from detail page', async ({ makerPage, checkerPage }) => {
    await goToCampMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.data?.length > 0) {
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRow);
      const { detailEdit } = await goToEditPage(makerPage);
      const newDataEdit = { ...campData.update, id: detailEdit.id };
      const newDataEditArray = Object.entries(newDataEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await fillForm(makerPage, newDataEditArray, true);
      await saveUpdate(makerPage, detailEdit);
      await expect(makerPage).toHaveURL(campData.path);

      const dataApproval = await goToApprovalMaintenace(checkerPage, campData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(campData.path);
      await findGoToDetail(makerPage, detailEdit);
      const detailEditArray = Object.entries(detailEdit).map(([key, value]) => ({
        name: key,
        value,
      }));
      await checkingDataResp(makerPage, detailEditArray);
    }
  });
  test('Delete data then reject - delete from detail page', async ({ makerPage, checkerPage }) => {
    await goToCampMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.totalPages > 1) {
      await goToPage(makerPage, '2');
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      const detail = await goToDetailPage(makerPage, firstRow);
      await deleteData(makerPage, detail);
      const dataApproval = await goToApprovalMaintenace(checkerPage, campData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(campData.path);
      await findGoToDetail(makerPage, detail);
    } else {
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      const detail = await goToDetailPage(makerPage, firstRow);
      await deleteData(makerPage, detail);
      const dataApproval = await goToApprovalMaintenace(checkerPage, campData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(campData.path);
      await findGoToDetail(makerPage, detail);
    }
  });
  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToCampMenu(makerPage);
    await goToCampCreate(makerPage);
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
    await makerPage.goto(`${campData.path}/edit`);
    await makerPage.waitForURL(campData.path);
    await expect(makerPage).toHaveURL(campData.path);
  });
  test('Trigger auto navigate to page not found if id is empty', async ({ makerPage }) => {
    await makerPage.goto(`${campData.path}/show`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(campData.path);
  });
  test('Trigger error link and visit link', async ({ makerPage }) => {
    await goToCampMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.data?.length > 0) {
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRow);
      const { dataDomain } = await goToEditPage(makerPage);
      const inputLink = makerPage.locator(`input[name="extUrl"]`);
      await expect(inputLink).toBeEnabled();

      //input invalid link
      await inputLink.fill('facebook');
      await expect(makerPage.locator('p[id="extUrl-helper-text"]')).toHaveText('Invalid URL');
      const btnVisitLink = makerPage.locator('button:has([data-testid="OpenInNewIcon"])');
      await expect(btnVisitLink).toBeEnabled();
      await btnVisitLink.click();
      await checkToastError(makerPage, 'URL is invalid!');

      //input restricted link
      await inputLink.fill('https://www.facebook.com');
      await expect(makerPage.locator('p[id="extUrl-helper-text"]')).toHaveText(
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
    }
  });
  test('Trigger error filter date range', async ({ makerPage }) => {
    await goToCampMenu(makerPage);
    const dateFrom = moment().format('DD/MM/YYYY');
    const dateTo = moment().subtract(2, 'days').format('DD/MM/YYYY');
    await chooseCalendar(makerPage, 'startDate', dateFrom);
    await chooseCalendar(makerPage, 'endDate', dateTo);
    await expect(makerPage.locator('p[id="startDate-helper-text"]')).toHaveText(
      'Date (From) must be earlier than (To) or the same'
    );
    await expect(makerPage.locator('p[id="endDate-helper-text"]')).toHaveText(
      'Date (To) must be later than (From) or the same'
    );
  });
});
