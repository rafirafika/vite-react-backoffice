import { chooseCalendar, checkToastSuccess } from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
import moment from 'moment-timezone';
const appData = JSON.parse(fs.readFileSync('./test/e2e/data/due-diligence.json', 'utf-8'));

const goToDueDiligenceMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-My Task');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuEcdd = page.getByTestId('singleMenu-Due Diligence Approval');
  await expect(menuEcdd).toBeVisible({
    timeout: 10000,
  });

  //get liat at load first menu
  const waitList = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(appData.apiList) && res.request().method() === 'GET' && res.ok();
    },
    { timeout: 5000 }
  );

  await menuEcdd.click();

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
          pathname.includes(`${appData.apiDetail}/${lastData.masterId}`) &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      }),
      lastRow.click(),
    ]);
    await expect(page).toHaveURL(`${appData.path}/show/${lastData.masterId}`);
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
        pathname.includes(`${appData.apiDetail}/${data.masterId}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail Due Diligence Approval/i)).toBeVisible();
  return await detailDataResp.json();
};

const filterData = async (page, data = null) => {
  await page.locator('input[name="idNo"]').fill(data?.idNo ?? '');
  await page.locator('input[name="fullName"]').fill(data?.fullName ?? '');
  if (data?.submitDate) {
    const today = moment().format('DD/MM/YYYY');
    await chooseCalendar(page, 'submitDate', today ?? '');
  }
  const btnSearch = page.locator('button:has([data-testid="SearchIcon"])');
  await expect(btnSearch).toBeVisible();
  await btnSearch.click();
  const [respList] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(appData.apiList) && res.request().method() === 'GET' && res.ok();
    }),
    btnSearch.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await respList.json();
};

const updateData = async (page, data, action = 'Approve') => {
  const btnUpdate = page.getByRole('button', { name: action });
  await expect(btnUpdate).toBeVisible();
  await btnUpdate.click();

  const modalText =
    action === 'Approve'
      ? 'Are you sure you want to approve this task'
      : 'Are you sure you want to reject this task';
  const modal = page.getByTestId('modal-confirmation');
  await expect(modal).toBeVisible();
  await expect(modal.getByText(new RegExp(modalText, 'i'))).toBeVisible();
  const btnYes = modal.getByRole('button', { name: 'yes' });
  await expect(btnYes).toBeVisible();

  await Promise.all([
    page.waitForResponse(
      (res) =>
        res.url().includes(`${appData.apiList}/${data?.ecddStatus?.id}`) &&
        res.request().method() === 'PUT' &&
        res.ok()
    ),

    btnYes.click(),
  ]);
  await checkToastSuccess(page, 'Data updated successfully');
};

const backToList = async (page) => {
  const breadcrumb = page
    .getByRole('navigation', { name: /breadcrumb/i })
    .getByRole('link', { name: 'Due Diligence Approval' });

  await expect(breadcrumb).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(appData.apiList) && res.request().method() === 'GET' && res.ok();
    }),
    breadcrumb.click(),
  ]);
  await expect(page).toHaveURL(appData.path);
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
      return pathname.includes(appData.apiList) && res.request().method() === 'GET' && res.ok();
    }),
    btn2.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await response.json();
};

test.describe.serial('Automation Test Due Diligence Approval', () => {
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });

  test('Approve data', async ({ makerPage }) => {
    await goToDueDiligenceMenu(makerPage);
    const detailCustomer = await findGoToDetail(makerPage, {
      fullName: appData.findData.fullName,
    });
    await expect(makerPage.getByText(/Detail Due Diligence Approval/i)).toBeVisible();
    const btnApprove = makerPage.getByRole('button', { name: 'Approve' });
    await expect(btnApprove).toBeVisible();
    await btnApprove.click();

    const modal = makerPage.getByTestId('modal-confirmation');
    await expect(modal).toBeVisible();
    await expect(modal.getByText(/Are you sure you want to approve this task\?/i)).toBeVisible();
    const btnYes = modal.getByRole('button', { name: 'yes' });
    await expect(btnYes).toBeVisible();
    await btnYes.click();

    await expect(makerPage.locator('p[id="comment-helper-text"]')).toHaveText(
      'Please enter a comment'
    );
    await makerPage.locator('textarea[name="comment"]').fill('approve data');
    await updateData(makerPage, detailCustomer, 'Approve');
    await expect(makerPage).toHaveURL(appData.path);
  });

  test('Reject data', async ({ makerPage }) => {
    await goToDueDiligenceMenu(makerPage);
    const detailCustomer = await findGoToDetail(makerPage, { idNo: appData.findData.idNo });
    await expect(makerPage.getByText(/Detail Due Diligence Approval/i)).toBeVisible();
    const btnReject = makerPage.getByRole('button', { name: 'Reject' });
    await expect(btnReject).toBeVisible();
    await btnReject.click();
    const modal = makerPage.getByTestId('modal-confirmation');
    await expect(modal).toBeVisible();
    await expect(modal.getByText(/Are you sure you want to reject this task\?/i)).toBeVisible();
    const btnYes = modal.getByRole('button', { name: 'yes' });
    await expect(btnYes).toBeVisible();
    await btnYes.click();

    await expect(makerPage.locator('p[id="comment-helper-text"]')).toHaveText(
      'Please enter a comment'
    );
    await makerPage.locator('textarea[name="comment"]').fill('reject data');
    await updateData(makerPage, detailCustomer, 'Reject');
    await expect(makerPage).toHaveURL(appData.path);
  });

  test('Trigger change page in page list', async ({ makerPage }) => {
    await goToDueDiligenceMenu(makerPage);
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
  test('Upload, Download, Delete ECDD file', async ({ makerPage }) => {
    await goToDueDiligenceMenu(makerPage);
    const detailCustomer = await findGoToDetail(makerPage, { fullName: appData.findData.fullName });
    await expect(makerPage.getByText(/Detail Due Diligence Approval/i)).toBeVisible();
    const container = makerPage.locator('div[id="Upload Supporting Document"]');

    //upload file
    const btnBrowse = container.getByRole('button', { name: 'BROWSE' });
    await expect(btnBrowse).toBeVisible();
    const fileChooserEvent = makerPage.waitForEvent('filechooser');
    await btnBrowse.click();
    const fileChooser = await fileChooserEvent;
    const fileName = 'sample ecdd.pdf';
    await fileChooser.setFiles(`C:/Users/w.sari/Downloads/FILES/OTHER/${fileName}`);

    const btnUpload = container.getByRole('button', {
      name: 'Upload',
      exact: true,
    });

    await expect(btnUpload).toBeVisible();

    const filesUrl = `${appData.apiList}/${detailCustomer?.ecddStatus?.id}/files`;

    const respUploadDoc = makerPage.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(filesUrl) && res.request().method() === 'POST' && res.ok();
    });

    const respGetFiles = makerPage.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;

      return pathname.includes(filesUrl) && res.request().method() === 'GET' && res.ok();
    });

    await btnUpload.click();

    const [, respEcddFiles] = await Promise.all([respUploadDoc, respGetFiles]);

    await checkToastSuccess(makerPage, 'File successfully uploaded');

    const dataFiles = await respEcddFiles.json();
    const findData = dataFiles.find((item) => item.fileName === fileName);
    expect(findData).toBeDefined();

    // file uploaded found in the list
    if (findData.id) {
      const row = container.locator('tbody tr').filter({ hasText: fileName }).last();
      await expect(row).toBeVisible();

      // download file
      const btnDownload = row.getByRole('button').nth(0);
      const [respDownload, fileDownload] = await Promise.all([
        makerPage.waitForResponse((res) => {
          const pathname = new URL(res.url()).pathname;

          return (
            pathname.includes(
              `${appData.apiList}/${detailCustomer?.ecddStatus?.id}/files/${findData.id}`
            ) &&
            res.request().method() === 'GET' &&
            res.ok()
          );
        }),
        makerPage.waitForEvent('download'),
        btnDownload.click(),
      ]);

      expect(respDownload.ok()).toBeTruthy();

      expect(fileDownload.suggestedFilename()).toBe(fileName);

      //delete file
      const btnDelete = row.getByRole('button').nth(1);
      await btnDelete.click();
      const modal = makerPage.getByTestId('modal-confirmation');
      await expect(modal).toBeVisible();
      await expect(modal.getByText(/Are you sure you want to delete this data?\?/i)).toBeVisible();
      const btnYes = modal.getByRole('button', { name: 'yes' });
      await expect(btnYes).toBeVisible();

      const deleteUrl = `${appData.apiList}/${detailCustomer?.ecddStatus?.id}/files/${findData.id}`;
      const listUrl = `${appData.apiList}/${detailCustomer?.ecddStatus?.id}/files`;

      const respDeleteFile = makerPage.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return pathname.endsWith(deleteUrl) && res.request().method() === 'DELETE' && res.ok();
      });

      await btnYes.click();
      await respDeleteFile;

      const respGetFileAfterDelete = makerPage.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return pathname.endsWith(listUrl) && res.request().method() === 'GET' && res.ok();
      });

      const respEcddFilesAfterDelete = await respGetFileAfterDelete;
      await checkToastSuccess(makerPage, 'Data successfully deleted');

      const dataFilesAfter = await respEcddFilesAfterDelete.json();
      const findDataAfter = dataFilesAfter.find((item) => item.id === findData.id);
      expect(findDataAfter).toBeUndefined();
      await backToList(makerPage);
    }
  });
  test('Trigger error invalid file', async ({ makerPage }) => {
    await goToDueDiligenceMenu(makerPage);
    await findGoToDetail(makerPage, {
      fullName: appData.findData.fullName,
    });
    await expect(makerPage.getByText(/Detail Due Diligence Approval/i)).toBeVisible();
    const container = makerPage.locator('div[id="Upload Supporting Document"]');

    //upload file with invalid file type, invalid filename and file size for than max
    const btnBrowse = container.getByRole('button', { name: 'BROWSE' });
    await expect(btnBrowse).toBeVisible();
    const fileChooserEvent = makerPage.waitForEvent('filechooser');
    await btnBrowse.click();
    const fileChooser = await fileChooserEvent;
    const fileName = '2. Panduan SPT OP Karyawan.pptx';
    await fileChooser.setFiles(`C:/Users/w.sari/Downloads/FILES/OTHER/${fileName}`);
    await expect(container.locator('span[id="uploadSuppDocEDD-helper-text"]')).toHaveText(
      'Permitted file types are only pdf, Maximum size is 5 MB, Permitted file name are only alpha-numeric'
    );

    await backToList(makerPage);
  });
  test('Trigger change date in filter list', async ({ makerPage }) => {
    await goToDueDiligenceMenu(makerPage);
    const today = moment().format('DD/MM/YYYY');
    await chooseCalendar(makerPage, 'submitDate', today ?? '');
    const inputDate = makerPage.locator('input[name="submitDate"]');
    const dateField = inputDate.locator('xpath=..');
    await expect(inputDate).toHaveValue(today);
    const clear = dateField.locator('button[title="Clear"]');
    await clear.click();
    await expect(inputDate).toHaveValue('');
  });
});
