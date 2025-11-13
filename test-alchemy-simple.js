/**
 * Simple Alchemy SDK Test
 * @fileoverview Simple test to verify Alchemy SDK integration
 */

import { Alchemy, Network } from 'alchemy-sdk';

// Set the Alchemy API key
const ALCHEMY_API_KEY = 'VLas2BviohHsOQvH8ZSRQ';

/**
 * Test the Alchemy SDK directly
 */
async function testAlchemyDirect() {
  console.log('🚀 Testing Alchemy SDK Direct Integration');
  console.log('==========================================\n');

  try {
    // Initialize Alchemy for Ethereum mainnet
    const config = {
      apiKey: ALCHEMY_API_KEY,
      network: Network.ETH_MAINNET,
    };

    const alchemy = new Alchemy(config);
    
    // Test wallet address (Vitalik Buterin's wallet)
    const testWallet = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
    
    console.log(`📊 Testing wallet: ${testWallet}`);
    console.log('🌐 Network: Ethereum Mainnet');
    console.log('⏳ Fetching data...\n');

    // Fetch wallet balance
    const balance = await alchemy.core.getBalance(testWallet, 'latest');
    const balanceInEth = parseFloat(balance.toString()) / Math.pow(10, 18);
    
    // Fetch transaction count
    const transactionCount = await alchemy.core.getTransactionCount(testWallet, 'latest');
    
    // Display results
    console.log('✅ Wallet Data Retrieved Successfully!');
    console.log('=====================================');
    console.log(`Wallet: ${testWallet}`);
    console.log(`Balance: ${balanceInEth.toFixed(6)} ETH`);
    console.log(`Transaction Count: ${transactionCount}`);
    console.log(`Raw Balance (Wei): ${balance.toString()}`);
    
    // Test with different networks
    console.log('\n🔄 Testing Polygon network...');
    
    const polygonConfig = {
      apiKey: ALCHEMY_API_KEY,
      network: Network.MATIC_MAINNET,
    };
    
    const polygonAlchemy = new Alchemy(polygonConfig);
    const polygonBalance = await polygonAlchemy.core.getBalance(testWallet, 'latest');
    const polygonTransactionCount = await polygonAlchemy.core.getTransactionCount(testWallet, 'latest');
    const polygonBalanceInMatic = parseFloat(polygonBalance.toString()) / Math.pow(10, 18);
    
    console.log(`Polygon Balance: ${polygonBalanceInMatic.toFixed(6)} MATIC`);
    console.log(`Polygon Transaction Count: ${polygonTransactionCount}`);
    
    console.log('\n🎉 All tests completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`✅ Ethereum: ${balanceInEth.toFixed(6)} ETH, ${transactionCount} txns`);
    console.log(`✅ Polygon: ${polygonBalanceInMatic.toFixed(6)} MATIC, ${polygonTransactionCount} txns`);
    
  } catch (error) {
    console.error('💥 Test failed:', error);
  }
}

// Run the test
testAlchemyDirect();


