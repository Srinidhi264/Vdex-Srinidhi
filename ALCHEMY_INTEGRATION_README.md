# Alchemy SDK Integration for AML Risk Check System

## Overview

This document provides comprehensive documentation for the Alchemy SDK integration into the V-DEX AML risk check system. The integration fetches real wallet data from multiple blockchain networks to enhance risk assessments.

## Features

### ✅ **Core Functionality**
- **Multi-Network Support**: Ethereum, Polygon, Arbitrum, Optimism
- **Real Wallet Data**: Current balance and transaction count
- **Dynamic Network Selection**: Human-readable network names
- **Production-Ready**: Comprehensive error handling and logging
- **Caching Integration**: Redis caching for performance optimization

### ✅ **API Integration**
- **Alchemy SDK**: Official Alchemy SDK for blockchain data
- **Environment Configuration**: Secure API key management
- **Network Mapping**: Automatic network detection and mapping
- **Error Handling**: Graceful fallbacks and error responses

## Setup Instructions

### 1. Install Dependencies

```bash
npm install alchemy-sdk
```

### 2. Environment Configuration

Set the Alchemy API key in your environment:

```bash
# .env file
ALCHEMY_API_KEY=VLas2BviohHsOQvH8ZSRQ
```

### 3. Import and Use

```typescript
import { createAlchemyService } from './src/services/alchemy.service';

// Initialize the service
const alchemyService = createAlchemyService();

// Fetch wallet data
const result = await alchemyService.fetchWalletData(
  '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  'ethereum'
);
```

## API Reference

### `fetchWalletData(walletAddress, networkName)`

Fetches comprehensive wallet data from the specified blockchain network.

#### Parameters
- `walletAddress` (string): The wallet address to fetch data for
- `networkName` (string): The blockchain network name

#### Supported Networks
- `ethereum`: Ethereum Mainnet
- `polygon`: Polygon Mainnet  
- `arbitrum`: Arbitrum One
- `optimism`: Optimism Mainnet

#### Returns
```typescript
interface WalletData {
  network: string;
  wallet: string;
  balance: string;           // e.g., "1.007231 ETH"
  transactionCount: number;
  networkInfo: {
    name: string;           // e.g., "Ethereum"
    symbol: string;         // e.g., "ETH"
    explorer: string;       // e.g., "https://etherscan.io"
  };
  timestamp: string;        // ISO timestamp
}
```

#### Error Response
```typescript
interface ErrorResponse {
  error: true;
  message: string;
  network?: string;
  wallet?: string;
}
```

## Usage Examples

### Basic Usage

```typescript
import { createAlchemyService } from './src/services/alchemy.service';

const alchemyService = createAlchemyService();

// Fetch Ethereum wallet data
const ethData = await alchemyService.fetchWalletData(
  '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  'ethereum'
);

if ('error' in ethData) {
  console.error('Error:', ethData.message);
} else {
  console.log('Balance:', ethData.balance);
  console.log('Transactions:', ethData.transactionCount);
}
```

### Multi-Network Testing

```typescript
const networks = ['ethereum', 'polygon', 'arbitrum', 'optimism'];
const walletAddress = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';

for (const network of networks) {
  const result = await alchemyService.fetchWalletData(walletAddress, network);
  
  if ('error' in result) {
    console.log(`${network}: Error - ${result.message}`);
  } else {
    console.log(`${network}: ${result.balance}, ${result.transactionCount} txns`);
  }
}
```

### Error Handling

```typescript
const result = await alchemyService.fetchWalletData(address, network);

if ('error' in result) {
  // Handle error
  switch (result.message) {
    case 'Invalid wallet address format':
      // Show validation error
      break;
    case 'Unsupported network':
      // Show network selection error
      break;
    default:
      // Show generic error
      break;
  }
} else {
  // Process successful result
  console.log('Wallet data:', result);
}
```

## Integration with AML System

### Enhanced Risk Assessment

The Alchemy integration enhances the AML risk assessment by providing:

1. **Real Balance Data**: Actual wallet balances for risk calculation
2. **Transaction History**: Real transaction counts for activity analysis
3. **Network-Specific Data**: Network-specific risk factors
4. **Real-Time Data**: Up-to-date wallet information

### Risk Flags Generated

Based on real wallet data, the system generates:

- **High Volume Flag**: For wallets with >1000 transactions
- **New Wallet Flag**: For wallets with <10 transactions  
- **High Balance Flag**: For wallets with significant balances
- **Network-Specific Flags**: Based on network characteristics

### Risk Score Calculation

Real wallet data contributes to risk scoring:

- **Transaction Count Risk**: 0-25 points based on activity level
- **Balance Risk**: 0-10 points based on balance amount
- **Network Risk**: Additional points for specific networks
- **Combined Score**: Integrated with existing AML scoring

## Performance Optimization

### Caching Strategy

- **Redis Integration**: Cached results for 1 hour
- **Network-Specific Caching**: Separate cache keys per network
- **Fallback Handling**: Graceful degradation when cache fails

### Error Handling

- **Network Failures**: Automatic fallback to simulation mode
- **API Rate Limits**: Built-in retry logic with exponential backoff
- **Invalid Addresses**: Comprehensive validation and error messages

## Testing

### Manual Testing

```bash
# Test the integration
node test-alchemy-simple.js
```

### Expected Output

```
🚀 Testing Alchemy SDK Direct Integration
==========================================

📊 Testing wallet: 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
🌐 Network: Ethereum Mainnet
⏳ Fetching data...

✅ Wallet Data Retrieved Successfully!
=====================================
Wallet: 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
Balance: 1.007231 ETH
Transaction Count: 1584
Raw Balance (Wei): 1007231054304438990

🔄 Testing Polygon network...
Polygon Balance: 487.458661 MATIC
Polygon Transaction Count: 1

🎉 All tests completed successfully!
```

## Security Considerations

### API Key Management

- **Environment Variables**: Secure API key storage
- **Key Rotation**: Support for API key updates
- **Access Logging**: Comprehensive audit trails

### Data Privacy

- **No Data Storage**: Real wallet data not permanently stored
- **Cache Expiration**: Automatic cache cleanup
- **Secure Transmission**: HTTPS-only API calls

## Monitoring and Logging

### Logging Levels

- **INFO**: Successful data fetches and operations
- **WARN**: Non-critical errors and fallbacks
- **ERROR**: Critical failures and exceptions
- **DEBUG**: Detailed operation information

### Metrics Tracked

- **API Response Times**: Performance monitoring
- **Success/Failure Rates**: Reliability metrics
- **Cache Hit Rates**: Caching effectiveness
- **Network Usage**: Per-network statistics

## Troubleshooting

### Common Issues

1. **API Key Errors**
   - Verify `ALCHEMY_API_KEY` is set correctly
   - Check API key permissions and limits

2. **Network Errors**
   - Verify network connectivity
   - Check Alchemy service status

3. **Invalid Addresses**
   - Ensure addresses are valid Ethereum format
   - Check address checksums

### Debug Mode

Enable debug logging:

```bash
LOG_LEVEL=debug npm run server:dev
```

## Future Enhancements

### Planned Features

1. **Transaction History**: Detailed transaction analysis
2. **Token Holdings**: ERC-20 token balance fetching
3. **NFT Analysis**: NFT ownership and activity
4. **DeFi Integration**: DeFi protocol interaction analysis
5. **Cross-Chain Analysis**: Multi-chain wallet correlation

### Performance Improvements

1. **Batch Requests**: Multiple wallet queries in single request
2. **WebSocket Integration**: Real-time data updates
3. **Advanced Caching**: Smarter cache invalidation strategies
4. **Load Balancing**: Multiple API endpoint support

## Support

### Documentation

- **Alchemy SDK Docs**: https://docs.alchemy.com/
- **Network Support**: https://docs.alchemy.com/reference/supported-networks
- **API Reference**: https://docs.alchemy.com/reference/alchemy-sdk-quickstart

### Contact

For issues or questions regarding the Alchemy integration:
- Check the logs for detailed error information
- Verify API key and network configuration
- Test with the provided example scripts

---

**Last Updated**: January 16, 2024  
**Version**: 1.0.0  
**Alchemy SDK Version**: Latest


