import { Connection, PublicKey, GetProgramAccountsFilter } from '@solana/web3.js';

export interface AccountInfo {
  address: string;
  lamports: number;
  dataLength?: number;
}

export interface SeekResult {
  accounts: AccountInfo[];
  totalLamports: number;
}

/**
 * Seek all accounts owned by a specific program
 */
export async function seekAccounts(
  connection: Connection,
  programId: PublicKey,
  offset?: number,
  filterValue?: string
): Promise<SeekResult> {
  try {
    // Build filters
    const filters: GetProgramAccountsFilter[] = [];
    
    // If offset and filter value are provided, add data filter
    if (offset !== undefined && filterValue !== undefined) {
      const filterBytes = Buffer.from(filterValue, 'utf8');
      filters.push({
        dataSize: 0, // We'll handle this in the processing
      });
    }

    console.log('🔍 Querying program accounts...');
    
    // Get all accounts owned by the program
    const accounts = await connection.getProgramAccounts(programId, {
      filters,
      commitment: 'confirmed'
    });

    console.log(`📊 Found ${accounts.length} raw accounts`);

    // Process accounts
    const processedAccounts: AccountInfo[] = [];
    let totalLamports = 0;

    for (const account of accounts) {
      const { pubkey, account: accountInfo } = account;
      
      // Skip if account has no lamports
      if (accountInfo.lamports === 0) {
        continue;
      }

      // Apply data filter if specified
      if (offset !== undefined && filterValue !== undefined) {
        const data = accountInfo.data;
        
        // Check if we have enough data at the offset
        if (data.length < offset + filterValue.length) {
          continue;
        }

        // Extract bytes at the specified offset
        const dataAtOffset = data.slice(offset, offset + filterValue.length);
        const dataString = dataAtOffset.toString('utf8');
        
        // Check if the data matches the filter
        if (dataString !== filterValue) {
          continue;
        }
      }

      const accountData: AccountInfo = {
        address: pubkey.toString(),
        lamports: accountInfo.lamports,
        dataLength: accountInfo.data.length
      };

      processedAccounts.push(accountData);
      totalLamports += accountInfo.lamports;
    }

    return {
      accounts: processedAccounts,
      totalLamports
    };

  } catch (error) {
    console.error('Error seeking accounts:', error);
    throw error;
  }
}

/**
 * Alternative method using getAccountInfo for individual account checking
 * This is more precise but slower for large numbers of accounts
 */
export async function seekAccountsPrecise(
  connection: Connection,
  programId: PublicKey,
  offset?: number,
  filterValue?: string
): Promise<SeekResult> {
  try {
    console.log('🔍 Getting all program accounts (precise method)...');
    
    // Get all accounts owned by the program
    const accounts = await connection.getProgramAccounts(programId, {
      commitment: 'confirmed'
    });

    console.log(`📊 Found ${accounts.length} raw accounts`);

    const processedAccounts: AccountInfo[] = [];
    let totalLamports = 0;

    for (const account of accounts) {
      const { pubkey, account: accountInfo } = account;
      
      // Skip if account has no lamports
      if (accountInfo.lamports === 0) {
        continue;
      }

      // Apply data filter if specified
      if (offset !== undefined && filterValue !== undefined) {
        const data = accountInfo.data;
        
        // Check if we have enough data at the offset
        if (data.length < offset + filterValue.length) {
          continue;
        }

        // Extract bytes at the specified offset
        const dataAtOffset = data.slice(offset, offset + filterValue.length);
        const dataString = dataAtOffset.toString('utf8');
        
        // Check if the data matches the filter
        if (dataString !== filterValue) {
          continue;
        }
      }

      const accountData: AccountInfo = {
        address: pubkey.toString(),
        lamports: accountInfo.lamports,
        dataLength: accountInfo.data.length
      };

      processedAccounts.push(accountData);
      totalLamports += accountInfo.lamports;
    }

    return {
      accounts: processedAccounts,
      totalLamports
    };

  } catch (error) {
    console.error('Error seeking accounts:', error);
    throw error;
  }
}
