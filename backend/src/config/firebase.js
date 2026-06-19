const admin = require('firebase-admin');

let db = null;

function initFirebase() {
  if (admin.apps.length > 0) {
    return admin.firestore();
  }

  const useEmulator = !!process.env.FIRESTORE_EMULATOR_HOST;
  const projectId = process.env.FIREBASE_PROJECT_ID || 'pallet-fifo-demo';

  if (useEmulator) {
    admin.initializeApp({ projectId });
    console.log(`Firestore emulator: ${process.env.FIRESTORE_EMULATOR_HOST}`);
  } else {
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (clientEmail && privateKey) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    } else {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        projectId,
      });
      console.log(`Firebase connected via Application Default Credentials`);
    }
  }

  db = admin.firestore();
  if (!useEmulator) {
    console.log(`Firebase connected: ${projectId} (production)`);
  }
  return db;
}

function getDb() {
  if (!db) {
    return initFirebase();
  }
  return db;
}

module.exports = { initFirebase, getDb, admin };
