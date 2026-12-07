import { test as base } from '@playwright/test';
import { login } from '../utils/helper';
import { DBMyFunds, DBCustGen, DBRiskProf, DBMyFeeds, DBFunds } from '../utils/db';

export const test = base.extend({
  makerPage: [
    async ({ browser }, use) => {
      const context = await browser.newContext({
        baseURL: process.env.PLAYWRIGHT_BASE_URL,
      });

      const page = await context.newPage();

      console.log('LOGIN MAKER');
      await login(page, 'maker');

      await use(page);

      await context.close();
    },
    { scope: 'worker' },
  ],

  checkerPage: [
    async ({ browser }, use) => {
      const context = await browser.newContext({
        baseURL: process.env.PLAYWRIGHT_BASE_URL,
      });

      const page = await context.newPage();

      console.log('LOGIN CHECKER');
      await login(page, 'checker');

      await use(page);

      await context.close();
    },
    { scope: 'worker' },
  ],

  dbMyFunds: [
    async ({}, use) => {
      const db = await DBMyFunds();
      await use(db);
      await db.end();
    },
    { scope: 'worker' },
  ],
  dbCustGen: [
    async ({}, use) => {
      const db = await DBCustGen();
      await use(db);
      await db.end();
    },
    { scope: 'worker' },
  ],
  dbRiskProf: [
    async ({}, use) => {
      const db = await DBRiskProf();
      await use(db);
      await db.end();
    },
    { scope: 'worker' },
  ],
  dbMyFeeds: [
    async ({}, use) => {
      const db = await DBMyFeeds();
      await use(db);
      await db.end();
    },
    { scope: 'worker' },
  ],
  dbFunds: [
    async ({}, use) => {
      const db = await DBFunds();
      await use(db);
      await db.end();
    },
    { scope: 'worker' },
  ],
});

export const expect = test.expect;
