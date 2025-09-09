import fs from "fs";
import crypto from "crypto";

function signLicense(licenseData, privateKeyPath) {
  const privateKey = fs.readFileSync(privateKeyPath, "utf8");
  const sign = crypto.createSign("SHA256");
  sign.update(JSON.stringify(licenseData));
  sign.end();
  return sign.sign(privateKey, "base64");
}

export { signLicense };
