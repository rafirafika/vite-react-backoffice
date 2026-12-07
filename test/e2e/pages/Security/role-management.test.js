import {
  inputCheckbox,
  rejectTaskMnt,
  approveTaskMnt,
  checkToastSuccess,
  goToApprovalMaintenace,
  checkToastError,
} from '../../utils/helper';
import { saveCoverage } from '../../utils/coverage';
import { test, expect } from '../../fixtures/auth.fixture';
import fs from 'node:fs';
const roleData = JSON.parse(fs.readFileSync('./test/e2e/data/role-management.json', 'utf-8'));

const gotToRoleMenu = async (page) => {
  const parentMenu = page.getByTestId('parentMenu-Security');
  await expect(parentMenu).toBeVisible({
    timeout: 15000,
  });
  await parentMenu.click();
  const menuRole = page.getByTestId('singleMenu-Role Management');
  await expect(menuRole).toBeVisible({
    timeout: 10000,
  });

  //get liat at load first menu
  const waitList = page.waitForResponse(
    (res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(roleData.api) &&
        !pathname.includes(`${roleData.api}/`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    },
    { timeout: 5000 }
  );

  await menuRole.click();

  try {
    await waitList;
    console.log('re get list after click menu');
  } catch {
    console.log('no get list after click');
  }
};

const waitForDetail = async (page, data, element) => {
  const [respAllMenu, respDetail, respRoleMenu] = await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(roleData.apiAllMenu) && res.request().method() === 'GET' && res.ok();
    }),
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${roleData.api}/${data.id}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return (
        pathname.includes(`${roleData.apiRole}/${data.id}`) &&
        res.request().method() === 'GET' &&
        res.ok()
      );
    }),
    element.click(),
  ]);
  const allMenu = await respAllMenu.json();
  const detail = await respDetail.json();
  const roleMenu = await respRoleMenu.json();
  return { allMenu, detail, roleMenu };
};
const findGoToDetail = async (page, data = null) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const { allMenu, detail, roleMenu } = await waitForDetail(page, data, lastRow);
    await expect(page).toHaveURL(`${roleData.path}/show/${data.id}`);
    return { allMenu, detail, roleMenu };
  } else if (dataList?.data?.length === 0) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toHaveText(/No data found/i);
  }
};

const goToDetailPage = async (page, data, elmButton) => {
  const { allMenu, detail, roleMenu } = await waitForDetail(page, data, elmButton);
  await expect(page.getByText(/Detail Role Management/i)).toBeVisible();
  return { allMenu, detail, roleMenu };
};

const goToEditPage = async (page, data) => {
  const btnEdit = page.getByRole('button', { name: 'Edit' });
  await expect(btnEdit).toBeVisible();
  const { allMenu, detail, roleMenu } = await waitForDetail(page, data, btnEdit);
  await expect(page.getByText(/Edit Role Management/i)).toBeVisible();
  return { allMenu, detail, roleMenu };
};

const findGoToEdit = async (page, data) => {
  const dataList = await filterData(page, data);
  if (dataList?.data?.length === 1) {
    const lastRow = page.locator('tbody tr').last();
    await expect(lastRow).toBeVisible();
    const btnEdit = lastRow.locator('button:has([data-testid="EditSquareIcon"])');
    const { allMenu, detail, roleMenu } = await waitForDetail(page, data, btnEdit);
    await expect(page).toHaveURL(`${roleData.path}/edit/${data.id}`);
    return { allMenu, detail, roleMenu };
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
      return pathname.includes(roleData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btnSearch.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await respList.json();
};

const fillForm = async (page, data) => {
  for (const menu of data?.menus) {
    const rowMenu = page.getByTestId(`chdMenu-${menu.name}`);
    await expect(rowMenu).toBeVisible();
    await inputCheckbox(rowMenu, 'childCRUD', menu.crud);
    await inputCheckbox(rowMenu, 'childViewOnly', menu.readOnly);
  }
};

const saveUpdate = async (page) => {
  const btnUpdate = page.getByRole('button', { name: 'Update' });
  await expect(btnUpdate).toBeVisible();
  await Promise.all([
    page.waitForResponse(
      (res) => res.url().includes(roleData.apiRole) && res.request().method() === 'POST' && res.ok()
    ),

    btnUpdate.click(),
  ]);
  await checkToastSuccess(page, 'Waiting for approval');
};

const checkingData = async (page, data) => {
  const code = page.getByTestId('info-Code');
  await expect(code.getByTestId('render-info-value')).toHaveText(data.id);
  const name = page.getByTestId('info-Name');
  await expect(name.getByTestId('render-info-value')).toHaveText(data.name);

  //checking menu
  for (const menu of data?.menus) {
    const rowMenu = page.getByTestId(`chdMenu-${menu.name}`);
    await expect(rowMenu).toBeVisible();
    const crud = rowMenu.locator('input[type="checkbox"][name="childCRUD"]');
    const viewOnly = rowMenu.locator('input[type="checkbox"][name="childViewOnly"]');
    if (menu.crud) {
      await expect(crud).toBeChecked();
    } else {
      await expect(crud).not.toBeChecked();
    }
    if (menu.readOnly) {
      await expect(viewOnly).toBeChecked();
    } else {
      await expect(viewOnly).not.toBeChecked();
    }
  }
};
const backToList = async (page) => {
  const btnBack = page.getByRole('button', { name: 'Back' });
  await expect(btnBack).toBeVisible();
  await Promise.all([
    page.waitForResponse((res) => {
      const pathname = new URL(res.url()).pathname;
      return pathname.includes(roleData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btnBack.click(),
  ]);
  await expect(page).toHaveURL(roleData.path);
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
      return pathname.includes(roleData.api) && res.request().method() === 'GET' && res.ok();
    }),
    btn2.click(),
  ]);
  const loading = page.locator('.rai-container.rai-dots');
  await expect(loading).toHaveCount(0);
  return await response.json();
};

test.describe.serial('Automation Test Role Management', () => {
  test.afterEach(async ({ makerPage, checkerPage }) => {
    await saveCoverage(makerPage);
    await saveCoverage(checkerPage);
  });

  test('Update data then approve', async ({ makerPage, checkerPage }) => {
    await gotToRoleMenu(makerPage);
    await findGoToEdit(makerPage, roleData.update);
    await expect(makerPage.getByText(/Edit Role Management/i)).toBeVisible();
    await fillForm(makerPage, roleData.update);
    await saveUpdate(makerPage);
    await expect(makerPage).toHaveURL(roleData.path);
    const dataDetail = await goToApprovalMaintenace(checkerPage, roleData.moduleApproval);
    await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
    await approveTaskMnt(checkerPage, dataDetail);
    await expect(makerPage).toHaveURL(roleData.path);
    await findGoToDetail(makerPage, roleData.update);
    await expect(makerPage.getByText(/Detail Role Management/i)).toBeVisible();
    await checkingData(makerPage, roleData.update);
    await backToList(makerPage);
  });

  test('Update data then reject - update from detail page', async ({ makerPage, checkerPage }) => {
    await gotToRoleMenu(makerPage);
    const list = await filterData(makerPage, roleData.updateReject);
    if (list?.data?.length > 0) {
      const firstRawData = structuredClone(list?.data?.[0]);
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      await goToDetailPage(makerPage, firstRawData, firstRow);
      const { allMenu, detail, roleMenu } = await goToEditPage(makerPage, firstRawData);
      let detailEditArray = {
        id: detail.id,
        name: detail.name,
        menus: [],
      };
      const childMenus = allMenu.flatMap((item) => item.submenus);

      for (const a of roleMenu) {
        const name = childMenus.find((item) => item.id === a.menuId)?.name ?? '';
        if (name) {
          detailEditArray.menus.push({
            name: name,
            id: a.menuId,
            crud: a.create && a.read && a.update && a.delete,
            readOnly: !a.creata && a.read && !a.update && !a.delete,
          });
        }
      }

      await fillForm(makerPage, roleData.updateReject);
      await saveUpdate(makerPage);
      await expect(makerPage).toHaveURL(roleData.path);

      const dataApproval = await goToApprovalMaintenace(checkerPage, roleData.moduleApproval);
      await expect(checkerPage).toHaveURL(/approval_maintenance\/show\//);
      await rejectTaskMnt(checkerPage, dataApproval);
      await expect(makerPage).toHaveURL(roleData.path);
      await findGoToDetail(makerPage, detail);
      await expect(makerPage.getByText(/Detail Role Management/i)).toBeVisible();

      await checkingData(makerPage, detailEditArray);
      await backToList(makerPage);
    }
  });

  test('Trigger error field validation and back to home in form edit', async ({ makerPage }) => {
    await gotToRoleMenu(makerPage);
    await findGoToEdit(makerPage, roleData.update);
    await expect(makerPage.getByText(/Edit Role Management/i)).toBeVisible();

    //set all parent menu to unchecked
    const parentMenu = makerPage.locator('tr[data-testid^="parentMenu-"]');
    expect(await parentMenu.count()).toBeGreaterThan(0);
    for (const a of await parentMenu.all()) {
      await inputCheckbox(a, 'parent', false);
    }
    const btnUpd = makerPage.getByRole('button', { name: 'Update' });
    await expect(btnUpd).toBeVisible();
    await btnUpd.click();
    await checkToastError(makerPage, 'The Role must have at least 1 menu');
    await backToList(makerPage);
  });
  test('Trigger change page in page list', async ({ makerPage }) => {
    await gotToRoleMenu(makerPage);
    let list = await filterData(makerPage);
    if (list?.totalPages > 1) {
      const dataPage2 = await goToPage(makerPage, '2');
      const firstRow = makerPage.locator('tbody tr').first();
      await expect(firstRow).toBeVisible();
      goToDetailPage(makerPage, dataPage2?.data?.[0], firstRow);
      await backToList(makerPage);
      await goToPage(makerPage, '1');
    }
  });
  test('Trigger auto navigate to page not found if id is empty - Detail Page', async ({
    makerPage,
  }) => {
    await makerPage.goto(`${roleData.path}/show`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(roleData.path);
  });
  test('Trigger auto navigate to page not found if id is empty - Edit Page', async ({
    makerPage,
  }) => {
    await makerPage.goto(`${roleData.path}/edit`);
    await expect(makerPage.getByText(/This is not the page you are looking for!/i)).toBeVisible();
    await makerPage.goto(roleData.path);
  });
});
