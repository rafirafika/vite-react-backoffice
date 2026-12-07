import fs from 'node:fs';
const authData = JSON.parse(fs.readFileSync('./test/e2e/data/auth.json', 'utf-8'));

export async function mockGetToken(page, typeUser = 'maker') {
  await page.route('**/api/v2/me', async (route) => {
    const token =
      typeUser === 'checker' ? authData.access_token_checker : authData.access_token_maker;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        token: token,
      }),
    });
  });
}
