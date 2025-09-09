# Seek Accounts

A CLI tool to find all Program Derived Accounts (PDAs) owned by a Solana program and analyze their lamports.

## Features

- 🔍 Find all accounts owned by a specific Solana program
- 💰 Calculate total lamports across all accounts
- 🎯 Filter accounts by data at specific byte offsets
- 📊 Display detailed account information
- 🌐 Support for different Solana clusters (mainnet, devnet, testnet)

## Installation

```bash
cd seek_accounts
npm install
npm run build
```

## Configuration

1. Copy the environment template:
```bash
cp env.example .env
```

2. Edit `.env` with your configuration:
```env
CLUSTER=devnet
RPC_URL=https://api.devnet.solana.com
```

## Usage

### Basic Usage
Find all accounts owned by a program:
```bash
npm start <PROGRAM_ID>
```

### With Data Filtering
Filter accounts by data at a specific byte offset:
```bash
npm start <PROGRAM_ID> --offset <OFFSET> --filter <VALUE>
```

### Examples

1. **Find all accounts for a program:**
```bash
npm start 11111111111111111111111111111112
```

2. **Filter accounts with specific data at offset 0:**
```bash
npm start 11111111111111111111111111111112 --offset 0 --filter "MyToken"
```

3. **Use custom RPC URL:**
```bash
npm start 11111111111111111111111111111112 --rpc https://api.mainnet-beta.solana.com
```

4. **Specify cluster:**
```bash
npm start 11111111111111111111111111111112 --cluster mainnet-beta
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev <PROGRAM_ID>

# Build for production
npm run build

# Run built version
npm start <PROGRAM_ID>
```

## Output

The tool displays:
- Total number of accounts found
- Total lamports across all accounts
- Total SOL equivalent
- Detailed list of each account with:
  - Account address
  - Lamports
  - SOL equivalent
  - Data length (if available)

## Parameters

- `<PROGRAM_ID>`: The Solana program ID to search for (required)
- `--offset, -o`: Byte offset to filter accounts by data at that position
- `--filter, -f`: String value to match at the specified offset
- `--cluster, -c`: Solana cluster (mainnet-beta, devnet, testnet)
- `--rpc, -r`: Custom RPC URL

## Notes

- Only accounts with non-zero lamports are included in the results
- Data filtering is case-sensitive
- The tool uses the `confirmed` commitment level for reliable results
- Large programs may take some time to process all accounts
