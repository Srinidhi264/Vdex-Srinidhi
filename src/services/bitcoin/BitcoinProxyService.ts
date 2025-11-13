/**
 * BITCOIN PROXY SERVICE
 * Handles CORS issues by using proxy endpoints
 */

export class BitcoinProxyService {
  private static instance: BitcoinProxyService;

  private constructor() {}

  public static getInstance(): BitcoinProxyService {
    if (!BitcoinProxyService.instance) {
      BitcoinProxyService.instance = new BitcoinProxyService();
    }
    return BitcoinProxyService.instance;
  }

  /**
   * Broadcast transaction using CORS proxy
   */
  async broadcastTransaction(rawTransaction: string, networkId: string): Promise<string> {
    try {
      console.log('🔍 Broadcasting via proxy:', rawTransaction.substring(0, 100) + '...');

      const isTestnet = networkId === 'bitcoin-testnet';
      
      // Use CORS proxy to avoid CORS issues
      const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
      const targetUrl = isTestnet 
        ? 'https://blockstream.info/testnet/api/tx'
        : 'https://blockstream.info/api/tx';

      const response = await fetch(proxyUrl + targetUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: rawTransaction
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Proxy broadcast failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const result = await response.text();
      console.log('✅ Transaction broadcasted via proxy:', result);
      return result;
    } catch (error) {
      console.error('Error broadcasting via proxy:', error);
      throw new Error(`Failed to broadcast via proxy: ${error.message}`);
    }
  }
}
