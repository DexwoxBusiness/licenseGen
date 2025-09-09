import inquirer from "inquirer";
import fs from "fs";
import path from "path";
import { generateKeyPair, loadKeyPair } from "../lib/keyManager.js";
import { signLicense } from "../lib/signer.js";
import { log, spinner } from "../utils/logger.js";
import { fileURLToPath } from "url";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LICENSE_DIR = path.join(__dirname, "../../licenses");

async function generateLicense() {
  if (!fs.existsSync(LICENSE_DIR)) fs.mkdirSync(LICENSE_DIR);
  const { keyOption } = await inquirer.prompt({
    type: "list",
    name: "keyOption",
    message: "Use existing key pair or generate new one?",
    choices: ["Generate new", "Use existing"],
  });

  let keys;
  const spin = spinner.start("Processing keys...");
  try {
    keys = keyOption === "Generate new" ? generateKeyPair() : loadKeyPair();
    spin.succeed("Keys ready.");
  } catch (err) {
    spin.fail("Key error.");
    log.error(err.message);
    return;
  }

  const licenseInfo = await inquirer.prompt([
    { name: "name", message: "Licensee Name:" },
    { name: "fingerprint", message: "Licensee Fingerprint:" },
    { name: "buildFile", message: "Build File Path:" },
    { name: "expiry", message: "Expiry Date (YYYY-MM-DD):" },
  ]);

  licenseInfo.issued = new Date().toISOString();

  const buildFilePath = path.resolve(licenseInfo.buildFile);
  if (!fs.existsSync(buildFilePath)) {
    log.error("Build file does not exist.");
    return;
  }
  licenseInfo.buildFileHash = hashDirectory(buildFilePath);
  delete licenseInfo.buildFile;

  console.table(licenseInfo);

  const signature = signLicense(licenseInfo, keys.privateKeyPath);

  const licenseOutput = {
    license: licenseInfo,
    signature,
  };

  const outputPath = path.join(LICENSE_DIR, "license.json");
  fs.writeFileSync(outputPath, JSON.stringify(licenseOutput, null, 2));

  log.info(`License saved to ${outputPath}`);
  log.info(`Public Key: ${keys.publicKeyPath}`);
}

function hashDirectory(dirPath) {
  const files = fs.readdirSync(dirPath, { withFileTypes: true });

  const hash = crypto.createHash("sha256");

  for (const file of files) {
    const fullPath = path.join(dirPath, file.name);
    if (file.isFile()) {
      const content = fs.readFileSync(fullPath);
      hash.update(content);
    } else if (file.isDirectory()) {
      hash.update(hashDirectory(fullPath)); // Recursively hash subfolders
    }
  }

  return hash.digest("hex");
}

export { generateLicense, hashDirectory };
