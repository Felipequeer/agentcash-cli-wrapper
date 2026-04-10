#!/usr/bin/env node

const { program } = require('commander');
const chalk = require('chalk');
const Conf = require('conf');
const { execSync } = require('child_process');

const config = new Conf({
  projectName: 'agentcash-cli-wrapper',
  projectVersion: '1.0.0'
});

console.log(chalk.cyan.bold('🚀 Agentcash CLI Wrapper v1.0.0\n'));

function runAgentcash(cmd) {
  try {
    const output = execSync(`npx agentcash@latest ${cmd}`, { encoding: 'utf-8' });
    console.log(output);

    // Log to history
    const history = config.get('history') || [];
    history.push({
      command: cmd,
      timestamp: new Date().toISOString(),
      success: true
    });
    config.set('history', history.slice(-100)); // Keep last 100

    return output;
  } catch (error) {
    console.error(chalk.red('Error:', error.message));
    const history = config.get('history') || [];
    history.push({
      command: cmd,
      timestamp: new Date().toISOString(),
      success: false,
      error: error.message
    });
    config.set('history', history.slice(-100));
    throw error;
  }
}

program
  .name('acw')
  .description('Agentcash CLI Wrapper - Enhanced Agentcash experience')
  .version('1.0.0');

// Balance
program
  .command('balance')
  .description('Check your Agentcash balance')
  .action(() => {
    console.log(chalk.yellow('Checking balance...\n'));
    runAgentcash('balance');
  });

// Accounts
program
  .command('accounts')
  .description('Get funding addresses and deposit links')
  .action(() => {
    runAgentcash('accounts');
  });

// Fund
program
  .command('fund')
  .description('Open guided funding flow')
  .action(() => {
    runAgentcash('fund');
  });

// Favorites
program
  .command('favorite')
  .description('Manage favorite endpoints')
  .argument('<action>', 'save, list, or remove')
  .argument('[name]', 'Favorite name (for save/remove)')
  .argument('[url]', 'Endpoint URL (for save)')
  .option('-m, --method <method>', 'HTTP method', 'GET')
  .option('-b, --body <body>', 'Request body (JSON)')
  .action((action, name, url, options) => {
    const favorites = config.get('favorites') || {};

    if (action === 'list') {
      console.log(chalk.cyan('\n⭐ Saved Favorites:\n'));
      Object.entries(favorites).forEach(([key, fav]) => {
        console.log(chalk.green(`  ${key}`));
        console.log(chalk.gray(`    URL: ${fav.url}`));
        console.log(chalk.gray(`    Method: ${fav.method}`));
        if (fav.body) console.log(chalk.gray(`    Body: ${fav.body}`));
        console.log();
      });
    } else if (action === 'save') {
      if (!name || !url) {
        console.error(chalk.red('Error: name and url required for save'));
        return;
      }
      favorites[name] = { url, method: options.method, body: options.body };
      config.set('favorites', favorites);
      console.log(chalk.green(`✓ Saved favorite: ${name}`));
    } else if (action === 'remove') {
      delete favorites[name];
      config.set('favorites', favorites);
      console.log(chalk.green(`✓ Removed favorite: ${name}`));
    } else {
      console.error(chalk.red('Unknown action. Use: list, save, or remove'));
    }
  });

// History
program
  .command('history')
  .description('View command history')
  .option('-n, --number <n>', 'Number of entries', '10')
  .action((options) => {
    const history = config.get('history') || [];
    const recent = history.slice(-parseInt(options.number));

    console.log(chalk.cyan(`\n📜 Recent Commands (last ${recent.length}):\n`));
    recent.forEach((entry, i) => {
      const status = entry.success ? chalk.green('✓') : chalk.red('✗');
      const time = new Date(entry.timestamp).toLocaleString();
      console.log(`  ${status} ${chalk.gray(time)}`);
      console.log(`    ${entry.command}\n`);
    });
  });

// Discover
program
  .command('discover')
  .description('Discover endpoints on a service')
  .argument('<origin>', 'Service origin URL')
  .action((origin) => {
    console.log(chalk.yellow(`Discovering ${origin}...\n`));
    runAgentcash(`discover ${origin}`);
  });

// Fetch
program
  .command('fetch')
  .description('Make a paid API request')
  .argument('<url>', 'Endpoint URL')
  .option('-m, --method <method>', 'HTTP method', 'GET')
  .option('-b, --body <body>', 'Request body (JSON)')
  .action((url, options) => {
    let cmd = `fetch "${url}" -m ${options.method}`;
    if (options.body) {
      cmd += ` -b '${options.body}'`;
    }
    console.log(chalk.yellow('Making request...\n'));
    runAgentcash(cmd);
  });

// Use favorite
program
  .command('use')
  .description('Use a saved favorite')
  .argument('<name>', 'Favorite name')
  .action((name) => {
    const favorites = config.get('favorites') || {};
    const fav = favorites[name];

    if (!fav) {
      console.error(chalk.red(`Favorite "${name}" not found`));
      return;
    }

    let cmd = `fetch "${fav.url}" -m ${fav.method}`;
    if (fav.body) cmd += ` -b '${fav.body}'`;

    console.log(chalk.yellow(`Using favorite: ${name}\n`));
    runAgentcash(cmd);
  });

// Export
program
  .command('export')
  .description('Export configuration and history')
  .action(() => {
    const data = {
      favorites: config.get('favorites') || {},
      history: config.get('history') || [],
      exportedAt: new Date().toISOString()
    };
    console.log(JSON.stringify(data, null, 2));
  });

program.parse();
