import mysql from 'mysql2/promise';

export async function createDBConnection(dbName) {
  try {
    const db = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: dbName,
    });
    return db;
  } catch (err) {
    console.error('createDBConnection ', err);
    throw err;
  }
}

export async function DBMyFunds() {
  return createDBConnection(process.env.DB_MYFUNDS_NAME);
}

export async function DBCustGen() {
  return createDBConnection(process.env.DB_CUSTGEN_NAME);
}

export async function DBRiskProf() {
  return createDBConnection(process.env.DB_MYRISK_PROFILE);
}

export async function DBMyFeeds() {
  return createDBConnection(process.env.DB_MYFEEDS);
}

export async function DBFunds() {
  return createDBConnection(process.env.DB_FUNDS);
}
