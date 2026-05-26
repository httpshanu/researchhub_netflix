const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const serviceAccountPath = path.join(__dirname, '../serviceAccountKey.json');

if (fs.existsSync(serviceAccountPath)) {
  const serviceAccount = require(serviceAccountPath);
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
  console.log('Firebase Admin initialized successfully.');
} else {
  console.warn('⚠️ WARNING: Firebase serviceAccountKey.json not found!');
  console.warn('Please generate a service account key from Firebase Console and place it in the backend folder as serviceAccountKey.json');
  try {
      admin.initializeApp();
  } catch(e) {}
}

const db = admin.firestore();

module.exports = { admin, db };
