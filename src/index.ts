#!/usr/bin/env node

import { Command } from 'commander';
import { Connection, PublicKey } from '@solana/web3.js';
import { config } from 'dotenv';
import chalk from 'chalk';
import { seekAccounts } from './seekAccounts.js';

// Load environment variables
config();

const program = new Command();

program
  .name('seek-accounts')
  .description('Find all PDAs owned by a Solana program and analyze their lamports')
  .version('1.0.0')
  .argument('<programId>', 'Solana program ID to search for')
  .option('-o, --offset <offset>', 'Byte offset to filter accounts by data at that position')
  .option('-f, --filter <value>', 'String value to match at the specified offset')
  .option('-c, --cluster <cluster>', 'Solana cluster (mainnet-beta, devnet, testnet)', 'devnet')
  .option('-r, --rpc <url>', 'Custom RPC URL')
  .action(async (programId, options) => {
    try {
      // Validate program ID
      let programPublicKey: PublicKey;
      try {
        programPublicKey = new PublicKey(programId);
      } catch (error) {
        console.error(chalk.red('❌ Invalid program ID format'));
        process.exit(1);
      }

      // Get RPC URL from options or environment
      const rpcUrl = options.rpc || process.env.RPC_URL;
      if (!rpcUrl) {
        console.error(chalk.red('❌ RPC URL not provided. Set RPC_URL in .env or use --rpc option'));
        process.exit(1);
      }

      // Get cluster from options or environment
      const cluster = options.cluster || process.env.CLUSTER || 'devnet';

      console.log(chalk.blue('🔍 Seeking accounts...'));
      console.log(chalk.gray(`Program ID: ${programId}`));
      console.log(chalk.gray(`Cluster: ${cluster}`));
      console.log(chalk.gray(`RPC URL: ${rpcUrl}`));
      
      if (options.offset && options.filter) {
        console.log(chalk.gray(`Filter: offset ${options.offset}, value "${options.filter}"`));
      }
      console.log('');

      // Create connection
      const connection = new Connection(rpcUrl, 'confirmed');

      // Seek accounts
      const result = await seekAccounts(
        connection,
        programPublicKey,
        options.offset ? parseInt(options.offset) : undefined,
        options.filter
      );

      // Display results
      console.log(chalk.green(`✅ Found ${result.accounts.length} accounts`));
      console.log(chalk.green(`💰 Total lamports: ${result.totalLamports.toLocaleString()}`));
      console.log(chalk.green(`💎 Total SOL: ${(result.totalLamports / 1e9).toFixed(9)}`));
      console.log('');

      if (result.accounts.length > 0) {
        console.log(chalk.yellow('📋 Account Details:'));
        console.log(chalk.gray('─'.repeat(80)));
        
        result.accounts.forEach((account, index) => {
          const sol = (account.lamports / 1e9).toFixed(9);
          console.log(chalk.cyan(`${index + 1}.`));
          console.log(chalk.white(`   Address: ${account.address}`));
          console.log(chalk.white(`   Lamports: ${account.lamports.toLocaleString()}`));
          console.log(chalk.white(`   SOL: ${sol}`));
          if (account.dataLength) {
            console.log(chalk.white(`   Data Length: ${account.dataLength} bytes`));
          }
          console.log('');
        });
      }

    } catch (error) {
      console.error(chalk.red('❌ Error:'), error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program.parse();
