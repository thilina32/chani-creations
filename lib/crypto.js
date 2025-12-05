// lib/crypto.ts
import AES from 'crypto-js/aes';
import enc from 'crypto-js/enc-utf8';

const SECRET_KEY = "thilina"; // මෙය .env ෆයිල් එකක තැබීම වඩාත් සුදුසුයි

export const encryptData = (text) => {
  return AES.encrypt(text, SECRET_KEY).toString();
};

export const decryptData = (cipherText) => {
  try {
    const bytes = AES.decrypt(cipherText, SECRET_KEY);
    return bytes.toString(enc);
  } catch (e) {
    return null;
  }
};