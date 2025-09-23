// import os from "os";
// import macaddress from "macaddress";
// import crypto from "crypto";

// export async function generateFingerprint() {
//   const mac = await macaddress.one();
//   const hostname = os.hostname();

//   const raw = `${mac}-${hostname}`;
//   const fingerprint = crypto.createHash("sha256").update(raw).digest("hex");

//   return fingerprint.toUpperCase();
// }

// generateFingerprint().then((fingerprint) => {
//   console.log("Server Fingerprint:", fingerprint);
// });

import os from "os";
import crypto from "crypto";
import { execSync } from "child_process";

function getWmicValue(command) {
  try {
    const output = execSync(command, { encoding: "utf8" });
    const lines = output.trim().split("\n");
    return lines[1]?.trim() || "";
  } catch (err) {
    return "";
  }
}

export function generateFingerprint() {
  const hostname = os.hostname();
  const mac = getWmicValue(
    "wmic nic where (MACAddress is not null) get MACAddress"
  );
  const cpu = getWmicValue("wmic cpu get processorid");
  const mb = getWmicValue("wmic baseboard get serialnumber");
  const hdd = getWmicValue("wmic diskdrive get serialnumber");

  const raw = `${hostname}-${mac}-${cpu}-${mb}-${hdd}`;
  const hash = crypto.createHash("sha256").update(raw).digest("hex");

  console.log("Raw fingerprint data:", raw); // Debugging line

  return hash.toUpperCase();
}

generateFingerprint();
