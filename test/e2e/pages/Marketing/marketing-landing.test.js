import {
  approveTaskMnt,
  checkToastError,
  checkToastSuccess,
  goToApprovalMaintenace,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';

const markData = JSON.parse(fs.readFileSync('./test/e2e/data/marketing-landing.json', 'utf-8'));
const configData = JSON.parse(fs.readFileSync('./test/e2e/data/system-config.json', 'utf-8'));

const goToMarketMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Marketing');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuFeed = page.getByTestId('singleMenu-Marketing Landing Page');
  await expect(menuFeed).toBeVisible({
    timeout: 10000,
  });

  //get data at load first menu
  const waitForWeb = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(markData.apiMaxWeb) && res.request().method() === 'GET' && res.ok();
    },
    { timeout: 5000 }
  );
  const waitForMob = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(markData.apiMaxMob) && res.request().method() === 'GET' && res.ok();
    },
    { timeout: 5000 }
  );
  await menuFeed.click();

  try {
    await Promise.all([waitForWeb, waitForMob]);
    console.log('re get data after click menu');
  } catch {
    console.log('no get data after click');
  }
};
const waitForMaxAndChannel = async (page, elmButton, channel = 'web') => {
  const [respDomain, respMax, respChannel] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(configData.apiListDomain) && res.request().method() === 'GET' && res.ok()
      );
    }),
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      const apiDest = channel == 'web' ? markData.apiMaxWeb : markData.apiMaxMob;
      return pathname.includes(apiDest) && res.request().method() === 'GET' && res.ok();
    }),
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      const apiDest = channel == 'web' ? markData.apiChanWeb : markData.apiChanMob;
      return pathname.includes(apiDest) && res.request().method() === 'GET' && res.ok();
    }),
    elmButton.click(),
  ]);
  const dataDomainRaw = await respDomain.json();
  const dataDomain = dataDomainRaw?.value?.split(',') ?? [];
  const dataMax = await respMax.json();
  const dataChannel = await respChannel.json();
  return { dataMax, dataChannel, dataDomain };
};
const findRowChannel = async (page, channel = 'web') => {
  const bodyTable = await page.locator('tbody tr').all();
  let foundRow = null;
  for (const row of bodyTable) {
    const txt = await row.innerText();
    if (txt.toLowerCase().includes(channel.toLowerCase())) {
      foundRow = row;
      break;
    }
  }
  return foundRow;
};
const goToDetailPage = async (page, channel = 'web') => {
  let foundRow = await findRowChannel(page, channel);
  const { dataMax, dataChannel, dataDomain } = await waitForMaxAndChannel(page, foundRow, channel);
  await expect(page.getByText(/Detail Marketing Landing Page/i)).toBeVisible();
  return { dataMax, dataChannel, dataDomain };
};

const goToEditPage = async (page, channel = 'web') => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();
  const { dataMax, dataChannel, dataDomain } = await waitForMaxAndChannel(page, btnEdit, channel);
  await expect(page.getByText(/Edit Marketing Landing Page/i)).toBeVisible();
  return { dataMax, dataChannel, dataDomain };
};

const findGoToEdit = async (page, channel = 'web') => {
  let foundRow = await findRowChannel(page, channel);
  if (foundRow) {
    const btnEdit = foundRow.locator('button:has([data-testid="EditSquareIcon"])');
    const { dataMax, dataChannel, dataDomain } = await waitForMaxAndChannel(page, btnEdit, channel);
    await expect(page.getByText(/Edit Marketing Landing Page/i)).toBeVisible();
    return { dataMax, dataChannel, dataDomain };
  }
};

const fillForm = async (page, data) => {
  const dataCreate = Object.entries(data).map(([key, value]) => ({
    name: key,
    value,
  }));
  for (const item of dataCreate) {
    await page.locator(`input[name=${item.name}]`).fill(item.value);
  }
};

const saveUpdate = async (page) => {
  const btnUpdate = page.getByRole('button', { name: 'Update' });
  await expect(btnUpdate).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) =>
        res.url().includes(markData.apiUpdate) && res.request().method() === 'POST' && res.ok()
    ),

    btnUpdate.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data) => {
  const wrapper = page.getByTestId('info-wrapper').last();
  await expect(wrapper).toBeVisible();
  const info = wrapper.locator('.wordBreakAll');

  await expect(info.nth(0)).toContainText(data.imageUrl);
  await expect(info.nth(1)).toContainText(data.articleUrl);
  await expect(info.nth(2)).toContainText(String(data.index));
};

const backToList = async (page) => {
  const btnBack = page.getByRole('button', { name: 'Back' });
  await expect(btnBack).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(markData.apiMaxWeb) && res.request().method() === 'GET' && res.ok();
    }),
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(markData.apiMaxMob) && res.request().method() === 'GET' && res.ok();
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(markData.path);
};
test.describe.serial('Automation Test Marketing Landing Page', () => {
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });
  test('Add new data then approve', async ({ makerPage, checkerPage }) => {
    await goToMarketMenu(makerPage);
    await findGoToEdit(makerPage, 'web');

    const btnAdd = makerPage.locator('button[id="addMoreImage"]');
    await expect(btnAdd).toBeVisible();
    if (await btnAdd.isEnabled()) {
      await btnAdd.click();
      const lastForm = makerPage.getByTestId('form-input').last();
      await expect(lastForm).toBeVisible();
      await fillForm(lastForm, markData.update);
      await saveUpdate(makerPage);
      await expect(makerPage).toHaveURL(markData.path);
      const dataDetail = await goToApprovalMaintenace(checkerPage, markData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await approveTaskMnt(checkerPage, dataDetail);
      await expect(makerPage).toHaveURL(markData.path);
      await goToDetailPage(makerPage, 'web');
      await expect(makerPage.getByText(/Detail Marketing Landing Page/i)).toBeVisible();
      await checkingData(makerPage, markData.update);
    }
    await backToList(makerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToMarketMenu(makerPage);
    await findGoToEdit(makerPage, 'mobile');
    await expect(makerPage.getByText(/Edit Marketing Landing Page/i)).toBeVisible();

    //remove last form
    const lastForm = makerPage.getByTestId('form-input').last();
    await expect(lastForm).toBeVisible();
    const btnRemove = lastForm.locator('button:has([data-testid="DeleteSweepIcon"])');
    await expect(btnRemove).toBeVisible();
    await btnRemove.click();
    const modal = makerPage.getByTestId('modal-confirmation');
    await expect(modal).toBeVisible();
    await expect(modal.getByText(/Are you sure you want to delete this data?\?/i)).toBeVisible();
    const btnYes = modal.getByRole('button', { name: 'yes' });
    await expect(btnYes).toBeVisible();
    await btnYes.click();

    //add new form
    const btnAdd = makerPage.locator('button[id="addMoreImage"]');
    await expect(btnAdd).toBeVisible();
    if (await btnAdd.isEnabled()) {
      await btnAdd.click();
      const lastForm = makerPage.getByTestId('form-input').last();
      await expect(lastForm).toBeVisible();
      await fillForm(lastForm, markData.update);
      await saveUpdate(makerPage);
      await expect(makerPage).toHaveURL(markData.path);
      const dataDetail = await goToApprovalMaintenace(checkerPage, markData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await approveTaskMnt(checkerPage, dataDetail);
      await expect(makerPage).toHaveURL(markData.path);
      await goToDetailPage(makerPage, 'mobile');
      await expect(makerPage.getByText(/Detail Marketing Landing Page/i)).toBeVisible();
      await checkingData(makerPage, markData.update);
    }
    await backToList(makerPage);
  });

  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToMarketMenu(makerPage);
    await findGoToEdit(makerPage, 'web');
    //remove last form
    const lastForm = makerPage.getByTestId('form-input').last();
    await expect(lastForm).toBeVisible();
    const btnRemove = lastForm.locator('button:has([data-testid="DeleteSweepIcon"])');
    await expect(btnRemove).toBeVisible();
    await btnRemove.click();
    const modal = makerPage.getByTestId('modal-confirmation');
    await expect(modal).toBeVisible();
    await expect(modal.getByText(/Are you sure you want to delete this data?\?/i)).toBeVisible();
    const btnYes = modal.getByRole('button', { name: 'yes' });
    await expect(btnYes).toBeVisible();
    await btnYes.click();

    //add new form
    const btnAdd = makerPage.locator('button[id="addMoreImage"]');
    await expect(btnAdd).toBeVisible();
    if (await btnAdd.isEnabled()) {
      await btnAdd.click();
      const btnSave = makerPage.getByRole('button', { name: 'Update' });
      await expect(btnSave).toBeVisible();
      await btnSave.click();
      const errors = makerPage.getByText(/This field is required/i);
      await expect(errors).toHaveCount(2);
      for (let i = 0; i < 2; i++) {
        await expect(errors.nth(i)).toBeVisible();
      }
    }
    await backToList(makerPage);
  });
  test('Trigger open modal view image and open link in edit page', async ({ makerPage }) => {
    await goToMarketMenu(makerPage);
    const { dataDomain } = await findGoToEdit(makerPage, 'web');
    const lastForm = makerPage.getByTestId('form-input').last();

    //input invalid image link
    const inputImg = lastForm.locator('input[name="imageUrl"]');
    await expect(inputImg).toBeEnabled();
    await inputImg.fill('image');
    await expect(lastForm.locator('p[id="imageUrl-helper-text"]')).toHaveText('Invalid URL');

    const btnViewImg = lastForm.locator('button:has([data-testid="PreviewIcon"])');
    await expect(btnViewImg).toBeEnabled();
    await btnViewImg.click();
    await checkToastError(makerPage, 'URL is invalid!');

    //input restricted image link
    await inputImg.fill(markData.dataTesting.restrictedImg);
    await expect(lastForm.locator('p[id="imageUrl-helper-text"]')).toHaveText(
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
    await inputImg.fill(markData.dataTesting.validImage);
    await btnViewImg.click();
    const modal = makerPage.getByTestId('modal-view-logo');
    await expect(modal).toBeVisible();
    const backdrop = modal.locator('.MuiBackdrop-root.MuiModal-backdrop');
    await expect(backdrop).toBeVisible();
    await makerPage.mouse.click(10, 10); //this is how to close backdrop
    await expect(modal).not.toBeVisible();

    const inputLink = lastForm.locator('input[name="articleUrl"]');
    await expect(inputLink).toBeEnabled();

    //input invalid link
    await inputLink.fill('facebook');
    await expect(lastForm.locator('p[id="articleUrl-helper-text"]')).toHaveText('Invalid URL');

    const btnVisitLink = lastForm.locator('button:has([data-testid="OpenInNewIcon"])');
    await expect(btnVisitLink).toBeEnabled();
    await btnVisitLink.click();
    await checkToastError(makerPage, 'URL is invalid!');

    //input restricted link
    await inputLink.fill('https://www.facebook.com');
    await expect(lastForm.locator('p[id="articleUrl-helper-text"]')).toHaveText(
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

  test('Trigger auto navigate to page not found if id is empty', async ({ makerPage }) => {
    await makerPage.goto(`${markData.path}/show`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(markData.path);
  });
  test('Trigger open modal view image in detail page', async ({ makerPage }) => {
    await goToMarketMenu(makerPage);
    const { dataChannel, dataDomain } = await goToDetailPage(makerPage, 'mobile');
    //find data with valid image and not restricted
    const findIdx =
      dataChannel?.findIndex((item) => {
        try {
          const domain = new URL(item.imageUrl).hostname;
          return dataDomain.includes(domain);
        } catch {
          return false;
        }
      }) ?? -1;
    const infoWrapper = makerPage.getByTestId('info-wrapper');
    let findForm = findIdx !== -1 ? infoWrapper.nth(findIdx) : infoWrapper.last();
    const btnViewImg = findForm.locator('button.wraperBgImage');

    if (findIdx !== -1) {
      await expect(btnViewImg).toBeEnabled({ timeout: 50000 });
      await btnViewImg.click();
      const modal = makerPage.getByTestId('modal-view-logo');
      await expect(modal).toBeVisible();
      const backdrop = modal.locator('.MuiBackdrop-root.MuiModal-backdrop');
      await expect(backdrop).toBeVisible();
      await makerPage.mouse.click(10, 10); //this is how to close backdrop
      await expect(modal).not.toBeVisible();
    } else {
      await expect(btnViewImg).not.toBeEnabled();
    }

    await goToEditPage(makerPage, 'mobile');
    await backToList(makerPage);
  });
});
