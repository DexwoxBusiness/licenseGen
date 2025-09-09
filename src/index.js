#!/usr/bin/env node

import { printBanner } from "./utils/banner.js";
import { generateLicense } from "./commands/generateLicense.js";

(async () => {
  printBanner();
  await generateLicense();
})();
