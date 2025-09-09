import chalk from "chalk";
import ora from "ora";

const log = {
  success: (msg) => console.log(chalk.green(`✔ ${msg}`)),
  error: (msg) => console.error(chalk.red(`✖ ${msg}`)),
  info: (msg) => console.log(chalk.cyan(`ℹ ${msg}`)),
};

const spinner = ora();

export { log, spinner };
