import CryptoJS from "crypto-js";

const secretKey = "high";

export const encryptData = (data) => {
  if (!data) {
    return
  }
  return CryptoJS.AES.encrypt(JSON.stringify(data), secretKey).toString();
};

export const decryptData = (ciphertext) => {
  if (!ciphertext) {
    return
  }
  const bytes = CryptoJS.AES.decrypt(ciphertext, secretKey);
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
};
