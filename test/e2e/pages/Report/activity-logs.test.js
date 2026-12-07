import { chooseCalendar, checkToastSuccess, selectOption, selectSearch } from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
import moment from 'moment-timezone';
const logsData = JSON.parse(fs.readFileSync('./test/e2e/data/activity-logs.json', 'utf-8'));

const goToLogsMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Report');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuLogs = page.getByTestId('singleMenu-Activity Logs');
  try {
    await expect(menuLogs).toBeVisible({ timeout: 10000 });
  } catch {
    await parentMenu.click();
    await expect(menuLogs).toBeVisible({ timeout: 10000 });
  }

  //get liat at load first menu
  const waitList = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(logsData.api) && res.request().method() === 'GET' && res.ok();
    },
    { timeout: 5000 }
  );

  await menuLogs.click();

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
          pathname.includes(`${logsData.api}/${lastData.id}`) &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      }),
      lastRow.click(),
    ]);
    await expect(page).toHaveURL(`${logsData.path}/show/${lastData.id}`);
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
        pathname.includes(`${logsData.api}/${data.id}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail Activity Logs/i)).toBeVisible();
  return await detailDataResp.json();
};

const filterData = async (page, data = null) => {
  await page.locator('input[name="actionBy"]').fill(data?.actionBy ?? '');
  if (data?.module) {
    await selectSearch(page, 'module', data?.module);
  }
  if (data?.dateStart) {
    await chooseCalendar(page, 'dateStart', data?.dateStart);
  }
  if (data?.dateEnd) {
    await chooseCalendar(page, 'dateEnd', data?.dateEnd);
  }

  const btnSearch = page.locator('button:has([data-testid="SearchIcon"])');
  await expect(btnSearch).toBeVisible();
  await btnSearch.click();
  const [respList] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(logsData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btnSearch.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await respList.json();
};

const backToList = async (page, byButton = true) => {
  let backElm = null;
  if (byButton) {
    const btnBack = page.getByRole('button', { name: 'Back' });
    await expect(btnBack).toBeVisible();
    backElm = btnBack;
  } else {
    const breadcrumb = page
      .getByRole('navigation', { name: /breadcrumb/i })
      .getByRole('link', { name: 'Activity Logs' });

    await expect(breadcrumb).toBeVisible();
    backElm = breadcrumb;
  }

  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(logsData.api) && res.request().method() === 'GET' && res.ok();
    }),
    backElm.click(),
  ]);
  await expect(page).toHaveURL(logsData.path);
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
      return pathname.includes(logsData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btn2.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await response.json();
};

test.describe.serial('Automation Test Activity Logs', () => {
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });
  test('Trigger change page in page list', async ({ makerPage }) => {
    await goToLogsMenu(makerPage);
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
  test('Trigger onchange error filter', async ({ makerPage }) => {
    await goToLogsMenu(makerPage);
    //trigger error date
    const todayPlus1 = moment().add(1, 'days').format('DD/MM/YYYY');
    await chooseCalendar(makerPage, 'dateStart', todayPlus1);
    const errTxtStart = makerPage.locator('p[id="dateStart-helper-text"]');
    await expect(errTxtStart).toHaveText(/Date From must be today or earlier/i);

    await chooseCalendar(makerPage, 'dateEnd', todayPlus1);
    const errTxtEnd = makerPage.locator('p[id="dateEnd-helper-text"]');
    await expect(errTxtEnd).toHaveText(/Date To must be today or earlier/i);

    const todayMin1 = moment().subtract(1, 'days').format('DD/MM/YYYY');
    const todayMin2 = moment().subtract(2, 'days').format('DD/MM/YYYY');
    await chooseCalendar(makerPage, 'dateStart', todayMin1);
    await chooseCalendar(makerPage, 'dateEnd', todayMin2);

    await expect(errTxtStart).toHaveText('Date (From) must be earlier than (To) or the same');
    await expect(errTxtEnd).toHaveText('Date (To) must be later than (From) or the same');

    const btnSearch = makerPage.locator('button:has([data-testid="SearchIcon"])');
    await expect(btnSearch).toBeVisible();
    await btnSearch.click();
    await expect(makerPage.locator('p[id*="helper-text"]')).toHaveCount(2);

    await chooseCalendar(makerPage, 'dateEnd', todayMin1);
    await expect(errTxtStart).not.toBeVisible();
    await expect(errTxtEnd).not.toBeVisible();

    const inputDateStart = makerPage.locator('input[name="dateStart"]');
    const dateFieldStart = inputDateStart.locator('xpath=..');
    const clearStart = dateFieldStart.locator('button[title="Clear"]');
    await clearStart.click();
    await expect(inputDateStart).toHaveValue('');

    const inputDateEnd = makerPage.locator('input[name="dateEnd"]');
    const dateFieldEnd = inputDateEnd.locator('xpath=..');
    const clearEnd = dateFieldEnd.locator('button[title="Clear"]');
    await clearEnd.click();
    await expect(inputDateEnd).toHaveValue('');

    //change module
    await selectSearch(makerPage, 'module', '');
    const dataList = await filterData(makerPage, { module: '', actionBy: 'random name' });
    if (dataList?.data?.length === 0) {
      const lastRow = makerPage.locator('tbody tr').last();
      await expect(lastRow).toHaveText(/No data found/i);
    }
  });
  test.describe('Open Detail Data Edit', () => {
    logsData.modulesEdit.forEach((menuName) => {
      test(`Open detail data edit ${menuName}`, async ({ makerPage }) => {
        if (new URL(makerPage.url()).pathname !== logsData.path) {
          await goToLogsMenu(makerPage);
        }
        const list = await filterData(makerPage, { module: menuName });
        for (let pg = 1; pg <= list.totalPages; pg++) {
          let dataList = list?.data;
          if (pg > 1) {
            console.log('GO TO PAGE', pg);
            const respList = await goToPage(makerPage, pg.toString());
            dataList = respList?.data;
          }
          if (!dataList?.length) continue;

          //find task add
          const indexEdit = dataList?.findIndex((item) => item.action === 'Edit') ?? -1;
          if (indexEdit < 0) continue;

          const row = makerPage.locator('tbody tr').nth(indexEdit);
          await goToDetailPage(makerPage, dataList?.[indexEdit], row);
          console.log('GO PAGE DETAIL ', menuName);

          const showRawBtn = makerPage.getByTestId('btnShowDataRaw');
          const btnRawCount = await showRawBtn.count();
          for (let i = 0; i < btnRawCount; i++) {
            const btn = showRawBtn.nth(i);
            await expect(btn).toBeVisible();
            await btn.click();
            const modal = makerPage.getByTestId('modal-show-raw');
            await expect(modal).toBeVisible();
            await modal.getByRole('button', { name: 'close' }).click();
            await expect(modal).not.toBeVisible();
          }
          await backToList(makerPage, false);
          break;
        }
      });
    });
  });
  test.describe('Open Detail Data Add', () => {
    logsData.modulesAdd.forEach((menuName) => {
      test(`Open detail data add ${menuName}`, async ({ makerPage }) => {
        if (new URL(makerPage.url()).pathname !== logsData.path) {
          await goToLogsMenu(makerPage);
        }
        const list = await filterData(makerPage, { module: menuName });
        for (let pg = 1; pg <= list.totalPages; pg++) {
          let dataList = list?.data;
          if (pg > 1) {
            console.log('GO TO PAGE', pg);
            const respList = await goToPage(makerPage, pg.toString());
            dataList = respList?.data;
          }
          if (!dataList?.length) continue;

          //find task add
          const indexAdd = dataList?.findIndex((item) => item.action === 'Add') ?? -1;
          if (indexAdd < 0) continue;

          const row = makerPage.locator('tbody tr').nth(indexAdd);
          await goToDetailPage(makerPage, dataList?.[indexAdd], row);
          console.log('GO PAGE DETAIL ', menuName);

          const showRawBtn = makerPage.getByTestId('btnShowDataRaw');
          const btnRawCount = await showRawBtn.count();
          for (let i = 0; i < btnRawCount; i++) {
            const btn = showRawBtn.nth(i);
            await expect(btn).toBeVisible();
            await btn.click();
            const modal = makerPage.getByTestId('modal-show-raw');
            await expect(modal).toBeVisible();
            await modal.getByRole('button', { name: 'close' }).click();
            await expect(modal).not.toBeVisible();
          }
          await backToList(makerPage);
          break;
        }
      });
    });
  });
});
