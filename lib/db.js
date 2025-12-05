import admin from "firebase-admin";

// serviceAccountKey.json file එක lib folder එක ඇතුලෙම තියෙනවා කියලා උපකල්පනය කර ඇත.
// නැත්නම් ඊට අදාල නිවැරදි path එක ලබා දෙන්න.
const serviceAccount = require("./serviceAccountKey.json");

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: "https://chani-6346b-default-rtdb.firebaseio.com"
    });
    console.log("Firebase Admin Initialized");
  } catch (error) {
    console.log("Firebase admin initialization error", error.stack);
  }
}

const db = admin.database();

export default db;