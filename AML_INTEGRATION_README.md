# AML Integration for V-DEX

This document describes the AML (Anti-Money Laundering) integration that has been added to the V-DEX platform.

## Overview

The AML integration provides comprehensive wallet risk assessment capabilities, including:

- **Wallet Risk Assessment**: Check wallet addresses for compliance and risk factors
- **Real-time Monitoring**: Continuous monitoring of wallet activities
- **Gaming-Specific Analysis**: Specialized analysis for gaming and NFT activities
- **Admin Dashboard**: Comprehensive monitoring and management interface
- **Trading Integration**: Risk checks integrated into the trading workflow

## Features

### 1. AML Checker Component
- Full-featured wallet risk assessment tool
- Detailed risk flags and metadata
- Gaming activity analysis
- Real-time risk scoring

### 2. Quick AML Check
- Compact component for quick wallet validation
- Integrated into trading and wallet interfaces
- Instant risk assessment

### 3. AML Status Badge
- Visual risk level indicators
- Configurable display options
- Consistent styling across the platform

### 4. AML Admin Panel
- Comprehensive monitoring dashboard
- Risk statistics and analytics
- Recent check history
- Service status monitoring
- Configuration management

### 5. Sidebar AML Risk Check
- Collapsible AML risk check section in the main sidebar
- Quick wallet address validation
- Visual risk level indicators
- Always accessible from any page
- Smooth animations and responsive design

## Configuration

### Environment Variables

Add the following environment variables to your `.env` file:

```env
# AML Configuration
VITE_AML_API_URL=https://api.elliptic.co/v2
VITE_AML_API_KEY=your_aml_api_key_here
VITE_AML_API_SECRET=your_aml_api_secret_here
VITE_AML_TIMEOUT=5000
VITE_AML_RETRY_ATTEMPTS=3
VITE_AML_ENABLED=true
```

### Dependencies

The following dependencies have been added to `package.json`:

```json
{
  "dependencies": {
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "@types/uuid": "^9.0.7"
  }
}
```

## Usage

### 1. Basic AML Check

```tsx
import { AMLChecker } from '@/components/aml';

<AMLChecker 
  walletAddress="0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6"
  showDetails={true}
  onRiskAssessment={(assessment) => {
    console.log('Risk Level:', assessment.riskLevel);
    console.log('Risk Score:', assessment.riskScore);
  }}
/>
```

### 2. AML Status Badge

```tsx
import { AMLStatusBadge } from '@/components/aml';

<AMLStatusBadge 
  riskLevel="medium"
  riskScore={45}
  showScore={true}
  size="md"
/>
```

### 3. Using the AML Hook

```tsx
import { useAML } from '@/hooks/useAML';

const { status, checkWallet, isConfigured, isLoading, error } = useAML();

const handleCheck = async () => {
  const result = await checkWallet('0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6');
  if (result) {
    console.log('Risk Assessment:', result);
  }
};
```

### 4. Sidebar AML Risk Check

The AML risk check is now integrated into the main sidebar and is accessible from any page:

- **Location**: Main sidebar (collapsible section)
- **Features**: 
  - Direct access to AML Risk Check page
  - Visual risk level indicators
  - Risk level legend (Low/Medium/High)
- **Accessibility**: Always visible in the sidebar
- **Animation**: Smooth expand/collapse with Framer Motion

## Integration Points

### 1. Wallet Dashboard
- Full AML checker in the overview tab
- Direct access to AML Risk Check page
- Risk assessment integration with wallet management

### 2. Trading Page
- AML compliance information
- Direct access to AML Risk Check page
- Risk level guidelines for trading

### 3. AML Risk Check Page
- Dedicated AML Risk Assessment section
- Full AML checker with detailed analysis
- Risk level guide with color-coded indicators
- Comprehensive wallet analysis tools

### 4. Admin Panel
- Accessible at `/admin/aml`
- Comprehensive monitoring and management
- Service status and configuration

### 5. Sidebar Integration
- Always accessible AML risk check in the main sidebar
- Collapsible section with smooth animations
- Quick wallet validation from any page
- Visual risk indicators and legend

## Risk Assessment Details

### Risk Levels
- **Low Risk**: Score 0-39, Safe for trading
- **Medium Risk**: Score 40-69, Review required
- **High Risk**: Score 70-100, Trading restricted

### Risk Flags
- **Sanctioned**: Address appears on sanctions lists
- **Exchange**: Known exchange address
- **Mixer**: Potential mixing service usage
- **Dark Web**: Dark web marketplace activity
- **High Volume**: Unusually high transaction volume
- **New Wallet**: Recently created wallet
- **Gaming NFT**: High NFT gaming activity
- **Play-to-Earn**: Extensive play-to-earn activity
- **Gaming Token**: High gaming token transfers

### Gaming Analysis
The AML system includes specialized analysis for gaming activities:
- NFT transaction monitoring
- Gaming token transfer analysis
- Play-to-earn activity tracking
- Gaming platform identification
- Volume-based risk scoring

## API Integration

### Service Configuration
The AML service can be configured to work with different providers:

```typescript
const amlConfig: AMLConfig = {
  apiUrl: 'https://api.elliptic.co/v2',
  apiKey: 'your_api_key',
  apiSecret: 'your_api_secret',
  timeout: 5000,
  retryAttempts: 3,
  enabled: true,
};
```

### Simulation Mode
When no API key is configured, the service runs in simulation mode:
- Generates realistic risk assessments
- Simulates API delays
- Provides demo data for testing

## Error Handling

The AML integration includes comprehensive error handling:
- Network timeout management
- Retry logic with exponential backoff
- Graceful degradation when services are unavailable
- User-friendly error messages

## Security Considerations

- API keys are stored in environment variables
- No sensitive data is logged
- Request IDs are generated for tracking
- Secure HTTP client configuration

## Monitoring and Logging

- Comprehensive logging for all AML operations
- Performance metrics tracking
- Error rate monitoring
- Service health checks

## Future Enhancements

- Real-time risk monitoring
- Automated compliance reporting
- Integration with additional AML providers
- Machine learning-based risk scoring
- Custom risk rules and policies

## Support

For issues or questions regarding the AML integration:
1. Check the admin panel at `/admin/aml`
2. Review the service status and configuration
3. Check the browser console for error messages
4. Verify environment variable configuration

## License

This AML integration is part of the V-DEX platform and follows the same licensing terms.
