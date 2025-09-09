import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const KEY_DIR = path.join(__dirname, "../../keys");

function generateKeyPair() {
  if (!fs.existsSync(KEY_DIR)) fs.mkdirSync(KEY_DIR);

  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });

  const privateKeyPath = path.join(KEY_DIR, "private.pem");
  const publicKeyPath = path.join(KEY_DIR, "public.pem");

  fs.writeFileSync(
    privateKeyPath,
    privateKey.export({ type: "pkcs1", format: "pem" })
  );
  fs.writeFileSync(
    publicKeyPath,
    publicKey.export({ type: "pkcs1", format: "pem" })
  );

  return { privateKeyPath, publicKeyPath };
}

function loadKeyPair() {
  const privateKeyPath = path.join(KEY_DIR, "private.pem");
  const publicKeyPath = path.join(KEY_DIR, "public.pem");

  if (!fs.existsSync(privateKeyPath) || !fs.existsSync(publicKeyPath)) {
    throw new Error("Key pair not found. Generate one first.");
  }

  return { privateKeyPath, publicKeyPath };
}

export { generateKeyPair, loadKeyPair };
