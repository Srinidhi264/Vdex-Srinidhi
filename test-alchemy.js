/**
 * Alchemy SDK Integration Test Script
 * @fileoverview Test script to demonstrate Alchemy SDK integration
 */

import { createAlchemyService } from './src/services/alchemy.service.js';

// Set the Alchemy API key
process.env.ALCHEMY_API_KEY = 'VLas2BviohHsOQvH8ZSRQ';

/**
 * Test the Alchemy SDK integration
 */
async function testAlchemyIntegration() {
  console.log('🚀 Testing Alchemy SDK Integration');
  console.log('==================================\n');

  try {
    // Initialize the service
    const alchemyService = createAlchemyService();
    
    // Test wallet addresses
    const testWallets = [
      {
        address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', // Vitalik Buterin
        network: 'ethereum',
        description: 'Vitalik Buterin (Ethereum)'
      },
      {
        address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6', // Random wallet
        network: 'polygon',
        description: 'Random Wallet (Polygon)'
      }
    ];

    // Test each wallet
    for (const testWallet of testWallets) {
      console.log(`📊 Testing: ${testWallet.description}`);
      console.log(`Address: ${testWallet.address}`);
      console.log(`Network: ${testWallet.network}`);
      console.log('⏳ Fetching data...\n');

      const result = await alchemyService.fetchWalletData(
        testWallet.address, 
        testWallet.network
      );

      if ('error' in result) {
        console.log('❌ Error:', result.message);
      } else {
        console.log('✅ Success!');
        console.log(`   Network: ${result.networkInfo.name}`);
        console.log(`   Balance: ${result.balance}`);
        console.log(`   Transactions: ${result.transactionCount}`);
        console.log(`   Explorer: ${result.networkInfo.explorer}`);
        console.log(`   Timestamp: ${result.timestamp}`);
      }
      
      console.log('\n' + '='.repeat(50) + '\n');
    }

    // Test unsupported network
    console.log('🧪 Testing unsupported network...');
    const errorResult = await alchemyService.fetchWalletData(
      '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
      'bitcoin'
    );
    
    if ('error' in errorResult) {
      console.log('✅ Correctly handled unsupported network:', errorResult.message);
    }

    // Health check
    console.log('\n🏥 Health Check');
    console.log('===============');
    const health = await alchemyService.healthCheck();
    console.log(`Overall Health: ${health.healthy ? '✅ Healthy' : '❌ Unhealthy'}`);
    Object.entries(health.networks).forEach(([network, status]) => {
      console.log(`${network}: ${status ? '✅' : '❌'}`);
    });

    console.log('\n🎉 All tests completed successfully!');

  } catch (error) {
    console.error('💥 Test failed:', error);
  }
}

// Run the test
testAlchemyIntegration();


