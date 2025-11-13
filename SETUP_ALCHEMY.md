# Setting Up Alchemy RPC URLs for V-DEX

## 🚀 Quick Setup

### 1. Get Alchemy API Key
1. Go to [Alchemy](https://www.alchemy.com/)
2. Sign up/Login
3. Create a new app
4. Copy your API key

### 2. Configure Environment Variables
Create a `.env` file in your project root:

```bash
# Alchemy API Key
VITE_ALCHEMY_API_KEY=your_actual_alchemy_api_key_here

# Supabase (if not already configured)
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Supported Networks

#### ✅ Ethereum Networks
- **Mainnet**: `ethereum` (Chain ID: 1)
- **Sepolia**: `ethereum-sepolia` (Chain ID: 11155111) - **RECOMMENDED FOR TESTING**
- **Goerli**: `ethereum-goerli` (Chain ID: 5)

#### ✅ Polygon Networks
- **Mainnet**: `polygon` (Chain ID: 137)
- **Mumbai**: `polygon-mumbai` (Chain ID: 80001) - **RECOMMENDED FOR TESTING**

#### ✅ Arbitrum Networks
- **Mainnet**: `arbitrum` (Chain ID: 42161)
- **Sepolia**: `arbitrum-sepolia` (Chain ID: 421614) - **RECOMMENDED FOR TESTING**

#### ✅ BSC Networks
- **Mainnet**: `bsc` (Chain ID: 56)
- **Testnet**: `bsc-testnet` (Chain ID: 97)

## 🔧 Manual RPC URL Override

If you want to use custom RPC URLs instead of Alchemy:

1. **Edit** `src/config/alchemy.ts`
2. **Replace** the RPC URLs with your preferred providers
3. **Update** the `getRpcUrl` function

## 📱 Testing Recommendations

### For Development/Testing:
- Use **Sepolia** testnet (free ETH from faucets)
- Use **Mumbai** testnet (free MATIC from faucets)
- Use **BSC Testnet** (free tBNB from faucets)

### For Production:
- Use **Ethereum Mainnet** (real ETH)
- Use **Polygon Mainnet** (real MATIC)
- Use **BSC Mainnet** (real BNB)

## 🚨 Important Notes

1. **Never commit your API keys** to version control
2. **Use testnets first** before mainnet
3. **Alchemy provides 300M compute units/month** for free
4. **BSC doesn't use Alchemy** - uses public RPC endpoints

## 🔍 Troubleshooting

### Common Issues:
1. **"Invalid API Key"**: Check your Alchemy API key
2. **"Network not supported"**: Verify network ID in config
3. **"RPC Error"**: Check if network is down or rate limited

### Support:
- [Alchemy Documentation](https://docs.alchemy.com/)
- [Ethereum Testnet Faucets](https://ethereum.org/en/developers/docs/networks/)
- [V-DEX Issues](https://github.com/your-repo/issues)
