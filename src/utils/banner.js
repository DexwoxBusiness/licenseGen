import figlet from "figlet";
import chalk from "chalk";

function printBanner() {
  console.log(
    chalk.green(figlet.textSync("LicenseGen", { horizontalLayout: "default" }))
  );
}

export { printBanner };
