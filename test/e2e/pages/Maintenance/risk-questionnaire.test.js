import {
  c_date,
  rejectTaskMnt,
  approveTaskMnt,
  chooseCalendar,
  checkToastSuccess,
  goToApprovalMaintenace,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
import moment from 'moment-timezone';

const questData = JSON.parse(fs.readFileSync('./test/e2e/data/risk-questionnaire.json', 'utf-8'));

const goToQuestMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Maintenance');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuQuest = page.getByTestId('singleMenu-Risk Questionnaire');
  await expect(menuQuest).toBeVisible({
    timeout: 10000,
  });

  //get list at load first menu
  const waitQuest = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(questData.api) &&
        !pathname.includes(`${questData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    },
    { timeout: 5000 }
  );

  await menuQuest.click();

  try {
    await waitQuest;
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
    const [response] = await Promise.all([
      page.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return (
          pathname.includes(`${questData.api}/`) && res.request().method() === 'GET' && res.ok()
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
      return pathname.includes(`${questData.api}/`) && res.request().method() === 'GET' && res.ok();
    }),
    elmButton.click(),
  ]);
  await expect(page.getByText(/Detail Risk Questionnaire/i)).toBeVisible();
  return await response.json();
};

const goToEditPage = async (page, data) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${questData.api}/${data.code}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnEdit.click(),
  ]);
  await expect(page.getByText(/Edit Risk Questionnaire/i)).toBeVisible();
  return await response.json();
};

const findGoToEdit = async (page, data) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const dataRaw = dataList?.data?.[0];
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const btnEdit = lastRow.locator('button:has([data-testid="EditSquareIcon"])');
    const [, respDetail] = await Promise.all([
      page.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return (
          pathname.includes(`${questData.api}/section`) &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      }),
      page.waitForResponse((res) => {
        const pathname = new URL(res.url()).pathname;
        return (
          pathname.includes(`${questData.api}/${dataRaw?.code}`) &&
          res.request().method() === 'GET' &&
          res.ok()
        );
      }),
      btnEdit.click(),
    ]);
    return await respDetail.json();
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
          pathname.includes(`${questData.api}/${data.code}`) &&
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
        pathname.includes(questData.api) &&
        !pathname.includes(`${questData.api}/`) &&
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
const goToQuestCreate = async (page) => {
  const btnAdd = page.locator('button:has([data-testid="AddIcon"])');
  await expect(btnAdd).toBeVisible();
  const [respSection] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${questData.api}/section`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnAdd.click(),
  ]);
  await expect(page).toHaveURL(`${questData.path}/create`);
  await expect(page.getByText(/Create Risk Questionnaire/i)).toBeVisible();
  return await respSection.json();
};
const fillForm = async (page, data, isEdit = false) => {
  const startFrom = isEdit
    ? moment().add(4, 'years').format('DD/MM/YYYY')
    : moment().add(3, 'years').format('DD/MM/YYYY');

  const endDate = isEdit
    ? moment(startFrom, 'DD/MM/YYYY').add(1, 'years').format('DD/MM/YYYY')
    : moment(startFrom, 'DD/MM/YYYY').add(1, 'years').format('DD/MM/YYYY');

  for (const item of data) {
    if ((isEdit && item.name === 'code') || item.name === 'section') continue;
    if (item.name === 'startFrom') {
      await chooseCalendar(page, item.name, startFrom);
    } else if (item.name === 'endDate') {
      await chooseCalendar(page, item.name, endDate);
    } else {
      await page.locator(`input[name=${item.name}]`).fill(item.value);
    }
  }

  //handle input section
  const dataSection = data?.find((item) => item.name === 'section')?.value;
  for (const sec of dataSection) {
    const labelSec = `SECTION ${sec.cd}`;
    const sectionElm = page.locator(`[data-testid^="${labelSec}"]`);
    await expect(sectionElm).toBeVisible();
    const btnAddQuest = sectionElm.locator('button[id="addMoreQuest"]');
    await expect(btnAddQuest).toBeVisible();

    //add or reduce form question
    const cardQuestCount = await sectionElm.getByTestId('card-questions').count();
    if (sec?.questions?.length > cardQuestCount) {
      const subt = sec?.questions?.length - cardQuestCount;
      for (let a = 0; a < subt; a++) {
        await btnAddQuest.click();
      }
    } else if (sec?.questions?.length < cardQuestCount) {
      const subt = cardQuestCount - sec?.questions?.length;
      for (let a = 0; a < subt; a++) {
        const lastCardQuest = sectionElm.getByTestId('card-questions').last();
        const btnDelete = lastCardQuest.locator('button:has([data-testid="DeleteSweepIcon"])');
        await expect(btnDelete).toBeVisible();
        await btnDelete.click();
        const modal = page.getByTestId('modal-confirmation');
        await expect(modal).toBeVisible();
        await expect(
          modal.getByText(/Are you sure you want to delete this data?\?/i)
        ).toBeVisible();
        const btnYes = modal.getByRole('button', { name: 'yes' });
        await expect(btnYes).toBeVisible();
        await btnYes.click();
      }
    }

    //loop final form question
    const cardQuest = sectionElm.getByTestId('card-questions');
    for (const [index, item] of (sec?.questions ?? []).entries()) {
      const currentCard = cardQuest.nth(index);
      const inputQuest = currentCard.locator(`textarea[name="text"][id="${item.id}"]`);

      await expect(inputQuest).toBeVisible();
      await inputQuest.fill(item.text);

      //add or reduce form options
      const tableHead = currentCard.getByTestId('table-options').locator('thead');
      await expect(tableHead).toBeVisible();
      const btnAddOpt = tableHead.locator('button:has([data-testid="AddCircleOutlineIcon"])');
      await expect(btnAddOpt).toBeVisible();

      const rowOptCount = await currentCard.getByTestId('row-options').count();
      if (item?.options?.length > rowOptCount) {
        const subt = item?.options?.length - rowOptCount;
        for (let a = 0; a < subt; a++) {
          await btnAddOpt.click();
        }
      } else if (item?.options?.length < rowOptCount) {
        const subt = rowOptCount - item?.options?.length;
        for (let a = 0; a < subt; a++) {
          const lastFormOpt = currentCard.getByTestId('row-options').last();
          const btnDelete = lastFormOpt.locator(
            'button:has([data-testid="RemoveCircleOutlineIcon"])'
          );
          await expect(btnDelete).toBeVisible();
          await btnDelete.click();
        }
      }

      //loop final form options
      const rowOption = currentCard.getByTestId('row-options');
      for (const [idxOpt, itmOpt] of (item?.options ?? []).entries()) {
        const currentRow = rowOption.nth(idxOpt);
        const inputTxt = currentRow.locator(`input[name="text"][id="${itmOpt.id}"]`);
        await expect(inputTxt).toBeVisible();
        await inputTxt.fill(itmOpt.text);
        const inputScore = currentRow.locator(`input[name="score"][id="${itmOpt.id}"]`);
        await expect(inputScore).toBeVisible();
        await inputScore.fill(itmOpt.score);
      }
    }
  }
  const errors = page.getByText(/This field is required/i);
  await expect(errors).toHaveCount(0);
};

const saveData = async (page) => {
  const btnSave = page.getByRole('button', { name: 'Save' });
  await expect(btnSave).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes(questData.api) && res.request().method() === 'POST' && res.ok()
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
        res.url().includes(`${questData.api}/${data.code}`) &&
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
        pathname.includes(`${questData.api}/${data.code}`) &&
        res.request().method() === 'DELETE' &&
        res.ok()
      );
    }),
    btnYes.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const generateSectQuestion = (detail) => {
  const uniqueSections = [
    ...new Map(
      (detail ?? []).map((item) => [
        `${item.section}|${item.sectionLabel}`,
        { cd: item.section, name: item.sectionLabel, questions: [] },
      ])
    ).values(),
  ];
  const questionBySection = {};
  for (const item of detail ?? []) {
    if (!questionBySection[item.section]) {
      questionBySection[item.section] = [];
    }
    questionBySection[item.section].push(item);
  }
  for (const item of uniqueSections) {
    item.questions = questionBySection[item.cd] ?? [];
  }
  return uniqueSections;
};

const checkingData = async (page, data, isEdit = false, isFromAPI = false) => {
  const fields = new Set(['code', 'name', 'startFrom', 'endDate']);
  let startFrom = '';
  let endDate = '';
  if (!isFromAPI) {
    startFrom = isEdit
      ? moment().add(4, 'years').format('DD/MM/YYYY')
      : moment().add(3, 'years').format('DD/MM/YYYY');

    endDate = isEdit
      ? moment(startFrom, 'DD/MM/YYYY').add(1, 'years').format('DD/MM/YYYY')
      : moment(startFrom, 'DD/MM/YYYY').add(1, 'years').format('DD/MM/YYYY');
  }

  for (const { name, value } of data) {
    if (!fields.has(name) || !value) continue;

    let newValue = value;

    if (name === 'startFrom') {
      newValue = isFromAPI ? await c_date(newValue) : startFrom;
    } else if (name === 'endDate') {
      newValue = isFromAPI ? await c_date(newValue) : endDate;
    }

    await expect(
      page.getByRole('heading', {
        name: String(newValue),
        exact: true,
      })
    ).toBeVisible();
  }

  //checking data questions
  let section = [];
  if (isFromAPI) {
    const question = data?.find((item) => item.name === 'questions')?.value;
    section = generateSectQuestion(question);
  } else {
    section = data?.find((item) => item.name === 'section')?.value;
  }
  for (const sec of section) {
    const labelSec = `SECTION ${sec.cd}`;
    const sectionElm = page.locator(`[id^="${labelSec}"]`);
    await expect(sectionElm).toBeVisible();
    const cardQuest = sectionElm.getByTestId('card-questions');
    for (const [index, item] of (sec?.questions ?? []).entries()) {
      const currentCard = cardQuest.nth(index);
      const txtQuest = currentCard.getByTestId('text-question');
      await expect(txtQuest).toHaveText(item.text);

      const rowOpt = currentCard.locator('table').getByTestId('row-options');
      for (const [idxOpt, itmOpt] of (item?.options ?? []).entries()) {
        const tdElm = rowOpt.nth(idxOpt).locator('td');
        await expect(tdElm.nth(0)).toHaveText(itmOpt.text);
        await expect(tdElm.nth(1)).toHaveText(String(itmOpt.score));
      }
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
        pathname.includes(questData.api) &&
        !pathname.includes(`${questData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(questData.path);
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
        pathname.includes(questData.api) &&
        !pathname.includes(`${questData.api}/`) &&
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
test.describe.serial('Automation Test Risk Questionnaire', () => {
  // test.afterAll(async ({ dbRiskProf }) => {
  //   await dbRiskProf.execute('DELETE FROM risk_profile WHERE code = ?', [questData.create.code]);
  // });
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });
  test('Add new data then approve', async ({ makerPage, checkerPage }) => {
    await goToQuestMenu(makerPage);
    await goToQuestCreate(makerPage);
    const dataCreate = Object.entries(questData.create).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataCreate);
    await saveData(makerPage);
    await expect(makerPage).toHaveURL(questData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, questData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(questData.path);
    await findGoToDetail(makerPage, questData.create);
    await expect(makerPage.getByText(/Detail Risk Questionnaire/i)).toBeVisible();
    await checkingData(makerPage, dataCreate);
    await backToList(makerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await goToQuestMenu(makerPage);
    await findGoToEdit(makerPage, questData.create);
    await expect(makerPage.getByText(/Edit Risk Questionnaire/i)).toBeVisible();
    const dataUpdate = Object.entries(questData.update).map(([key, value]) => ({
      name: key,
      value,
    }));
    await fillForm(makerPage, dataUpdate, true);
    await saveUpdate(makerPage, questData.update);
    await expect(makerPage).toHaveURL(questData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, questData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(questData.path);
    await findGoToDetail(makerPage, questData.update);
    await expect(makerPage.getByText(/Detail Risk Questionnaire/i)).toBeVisible();
    await checkingData(makerPage, dataUpdate, true, false);
    await backToList(makerPage);
  });
  test('Delete data then approve', async ({ makerPage, checkerPage }) => {
    await goToQuestMenu(makerPage);
    await findGoToDelete(makerPage, questData.create);
    const dataDetail = await goToApprovalMaintenace(checkerPage, questData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(questData.path);
    await findGoToDetail(makerPage, questData.create);
  });
  test('Update data then reject - update from detail page', async ({ makerPage, checkerPage }) => {
    await goToQuestMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.data?.length > 0) {
      //find unstart questionnaire
      const findIdx = list.data.findIndex((item) => moment(item.startFrom).isAfter(moment()));
      if (findIdx !== -1) {
        const findRow = makerPage.locator('tbody tr').nth(findIdx);
        await expect(findRow).toBeVisible();
        const dataDEtail = await goToDetailPage(makerPage, findRow);
        const detailEdit = await goToEditPage(makerPage, dataDEtail);
        const newDataEdit = { ...questData.update, code: detailEdit.code };
        const newDataEditArray = Object.entries(newDataEdit).map(([key, value]) => ({
          name: key,
          value,
        }));
        await fillForm(makerPage, newDataEditArray, true);
        await saveUpdate(makerPage, detailEdit);
        await expect(makerPage).toHaveURL(questData.path);
        const dataApproval = await goToApprovalMaintenace(checkerPage, questData.moduleApproval);
        await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
        await rejectTaskMnt(checkerPage, dataApproval);
        await expect(makerPage).toHaveURL(questData.path);
        await findGoToDetail(makerPage, detailEdit);
        const detailEditArray = Object.entries(detailEdit).map(([key, value]) => ({
          name: key,
          value,
        }));
        await checkingData(makerPage, detailEditArray, true, true);
        await backToList(makerPage);
      }
    }
  });
  test('Delete data then reject - delete from detail page', async ({ makerPage, checkerPage }) => {
    await goToQuestMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.data?.length > 0) {
      //find unstart questionnaire
      const findIdx = list.data.findIndex((item) => moment(item.startFrom).isAfter(moment()));
      if (findIdx !== -1) {
        const findRow = makerPage.locator('tbody tr').nth(findIdx);
        await expect(findRow).toBeVisible();
        const detail = await goToDetailPage(makerPage, findRow);
        await deleteData(makerPage, detail);
        const dataApproval = await goToApprovalMaintenace(checkerPage, questData.moduleApproval);
        await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
        await rejectTaskMnt(checkerPage, dataApproval);
        await expect(makerPage).toHaveURL(questData.path);
        await findGoToDetail(makerPage, detail);
        await backToList(makerPage);
      }
    }
  });
  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await goToQuestMenu(makerPage);
    const section = await goToQuestCreate(makerPage);
    const btnSave = makerPage.getByRole('button', { name: 'Save' });
    await expect(btnSave).toBeVisible();
    await btnSave.click();
    const errors = makerPage.getByText(/This field is required/i);
    const primaryError = 4;
    const errSection = section.length * 2; //2 for 1 question text and one option text
    const errAll = primaryError + errSection;
    await expect(errors).toHaveCount(errAll);
    for (let i = 0; i < errAll; i++) {
      await expect(errors.nth(i)).toBeVisible();
    }
    await backToList(makerPage);
  });
  test('Trigger auto navigate to list page if code is empty', async ({ makerPage }) => {
    await makerPage.goto(`${questData.path}/edit`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(questData.path);
  });
  test('Trigger auto navigate to page not found if id is empty', async ({ makerPage }) => {
    await makerPage.goto(`${questData.path}/show`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(questData.path);
  });
  test('Trigger change page in page list', async ({ makerPage }) => {
    await goToQuestMenu(makerPage);
    const list = await filterData(makerPage);
    if (list?.totalPages > 1) {
      await goToPage(makerPage, '2');
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRow);
      await backToList(makerPage);
      await goToPage(makerPage, '1');
    }
  });
});
