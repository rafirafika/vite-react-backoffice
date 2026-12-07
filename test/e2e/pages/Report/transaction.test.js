import { chooseCalendar, selectOption } from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
import moment from 'moment-timezone';
const reportData = JSON.parse(fs.readFileSync('./test/e2e/data/report.json', 'utf-8'));

const gotToReportMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Report');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuReport = page.getByTestId('singleMenu-Transaction Details');
  await expect(menuReport).toBeVisible({
    timeout: 10000,
  });
  await menuReport.click();
};

test.describe.serial('Automation Test Report Registration', () => {
  test.afterEach(async ({ makerPage }) => {
    await saveCoverage(makerPage);
  });

  test('Trigger error data & generate report', async ({ makerPage }) => {
    await gotToReportMenu(makerPage);
    const dateStart1 = moment().add(2, 'days').format('DD/MM/YYYY');
    await chooseCalendar(makerPage, 'dateStart', dateStart1);
    await expect(makerPage.locator('p[id="dateStart-helper-text"]')).toHaveText(
      'Date From must be today or earlier'
    );

    const dateStart2 = moment().subtract(2, 'days').format('DD/MM/YYYY');
    await chooseCalendar(makerPage, 'dateStart', dateStart2);

    const dateEnd1 = moment().add(2, 'days').format('DD/MM/YYYY');
    await chooseCalendar(makerPage, 'dateEnd', dateEnd1);
    await expect(makerPage.locator('p[id="dateEnd-helper-text"]')).toHaveText(
      'Date To must be today or earlier'
    );

    const dateEnd2 = moment().subtract(3, 'days').format('DD/MM/YYYY');
    await chooseCalendar(makerPage, 'dateEnd', dateEnd2);

    await expect(makerPage.locator('p[id="dateEnd-helper-text"]')).toHaveText(
      'Date (To) must be later than (From) or the same'
    );
    await expect(makerPage.locator('p[id="dateStart-helper-text"]')).toHaveText(
      'Date (From) must be earlier than (To) or the same'
    );
    const dateEnd3 = moment().format('DD/MM/YYYY');
    await chooseCalendar(makerPage, 'dateEnd', dateEnd3);

    const generate = makerPage.getByRole('button', { name: 'Generate EXCEL' });
    await expect(generate).toBeVisible();

    const dateStart = moment(dateStart2, 'DD/MM/YYYY').format('YYYY-MM-DD');
    const dateEnd = moment(dateEnd3, 'DD/MM/YYYY').format('YYYY-MM-DD');

    const status = 'Completed';
    await selectOption(makerPage, null, 'status', status);
    const fileName = `Report Transaction Period ${dateStart} - ${dateEnd} Status ${status}`;

    const [response, download] = await Promise.all([
      makerPage.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;

        return (
          pathname.includes(`${reportData.api}/transactions`) &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      }),
      makerPage.waitForEvent('download'),
      generate.click(),
    ]);
    expect(response.ok()).toBeTruthy();
    expect(download.suggestedFilename()).toBe(`${fileName}.xlsx`);
  });
  test('Trigger error from generate button', async ({ makerPage }) => {
    await gotToReportMenu(makerPage);

    const generate = makerPage.getByRole('button', { name: 'Generate EXCEL' });
    await expect(generate).toBeVisible();
    await generate.click();
    await expect(makerPage.locator('p[id="dateStart-helper-text"]')).toHaveText(
      'This field is required'
    );
    await expect(makerPage.locator('p[id="dateEnd-helper-text"]')).toHaveText(
      'This field is required'
    );
  });
});
