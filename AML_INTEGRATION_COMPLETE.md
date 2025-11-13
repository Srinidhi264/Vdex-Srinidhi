# AML Integration Documentation

## Overview

This document provides comprehensive documentation for the AML (Anti-Money Laundering) integration in the V-DEX application. The integration includes both backend services and frontend components for wallet risk assessment.

## Architecture

### Backend Architecture
- **Node.js + Express**: REST API server
- **Redis**: Caching layer for AML results
- **PostgreSQL (Supabase)**: Database for screening logs
- **Elliptic API**: External AML provider
- **Winston**: Logging system
- **Jest**: Testing framework

### Frontend Architecture
- **React + TypeScript**: Frontend framework
- **Shadcn UI**: Component library
- **React Query**: Data fetching and caching
- **Error Boundaries**: Error handling
- **Memo Optimization**: Performance optimization

## Setup Instructions

### 1. Environment Configuration

Create a `.env` file in the project root with the following variables:

```bash
# Server Configuration
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:8080

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# AML Provider Configuration (Elliptic)
AML_API_URL=https://api.elliptic.co/v2
AML_API_KEY=your-elliptic-api-key
AML_API_SECRET=your-elliptic-api-secret
AML_TIMEOUT=5000
AML_RETRY_ATTEMPTS=3
AML_ENABLED=true

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Database Configuration (Supabase)
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Logging Configuration
LOG_LEVEL=info
LOG_FILE_PATH=logs/
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

Run the Supabase migration to create the wallet_screenings table:

```bash
npx supabase db push
```

### 4. Redis Setup

Install and start Redis:

```bash
# macOS
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis

# Docker
docker run -d -p 6379:6379 redis:alpine
```

### 5. Start Services

```bash
# Start backend server
npm run server:dev

# Start frontend development server
npm run dev
```

## API Endpoints

### AML Endpoints

#### POST /api/aml/check-wallet
Check a wallet address for AML risk.

**Request:**
```json
{
  "address": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "screening": {
      "address": "0x742d35cc6634c0532925a3b8d4c9db96c4b4d8b6",
      "riskLevel": "low",
      "riskScore": 23,
      "flags": [],
      "metadata": {
        "walletType": "hot",
        "network": "ethereum",
        "transactionCount": 150,
        "volume24h": 5000,
        "balance": 2.5
      },
      "timestamp": "2024-01-16T10:30:00Z"
    },
    "riskAssessment": {
      "riskLevel": "low",
      "riskScore": 23,
      "confidence": 0.8,
      "flags": [],
      "metadata": { ... }
    }
  },
  "timestamp": "2024-01-16T10:30:00Z",
  "requestId": "uuid-here"
}
```

#### GET /api/aml/history
Get user's wallet screening history.

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

#### GET /api/aml/stats
Get screening statistics.

#### GET /api/aml/screening/:address
Get specific wallet screening by address.

#### GET /api/aml/health
Health check endpoint.

## Frontend Components

### AMLChecker Component

A comprehensive wallet risk assessment component.

```tsx
import { AMLChecker } from '@/components/aml';

<AMLChecker
  showDetails={true}
  onRiskAssessment={(riskLevel, riskScore) => {
    console.log(`Risk: ${riskLevel}, Score: ${riskScore}`);
  }}
  placeholder="Enter wallet address..."
/>
```

### AMLQuickCheck Component

A compact component for quick risk checks.

```tsx
import { AMLQuickCheck } from '@/components/aml';

<AMLQuickCheck
  onRiskAssessment={(riskLevel, riskScore) => {
    // Handle risk assessment
  }}
  placeholder="Wallet address..."
/>
```

### AMLStatusBadge Component

Display risk level with visual indicators.

```tsx
import { AMLStatusBadge } from '@/components/aml';

<AMLStatusBadge
  riskLevel="low"
  riskScore={23}
  showScore={true}
  size="sm"
/>
```

## Error Handling

### Error Boundaries

All AML components are wrapped with error boundaries for graceful error handling:

```tsx
import ErrorBoundary from '@/components/aml/ErrorBoundary';

<ErrorBoundary
  onError={(error, errorInfo) => {
    console.error('AML Error:', error, errorInfo);
  }}
>
  <AMLChecker />
</ErrorBoundary>
```

### Backend Error Handling

The backend includes comprehensive error handling:

- **Validation Errors**: 400 Bad Request
- **Authentication Errors**: 401 Unauthorized
- **Rate Limiting**: 429 Too Many Requests
- **External API Errors**: 502 Bad Gateway
- **Server Errors**: 500 Internal Server Error

## Caching Strategy

### Redis Caching

- **Cache Key**: `vdex:aml:{wallet_address}`
- **TTL**: 1 hour (configurable)
- **Cache Strategy**: Write-through with fallback

### Frontend Caching

- **React Query**: Automatic caching of API responses
- **Memo Optimization**: Component-level memoization
- **Local Storage**: User preferences and settings

## Performance Optimization

### Backend Optimizations

1. **Connection Pooling**: Redis and database connections
2. **Request Batching**: Multiple operations in single request
3. **Compression**: Gzip compression for responses
4. **Rate Limiting**: Prevent abuse and ensure fair usage

### Frontend Optimizations

1. **Memo Components**: Prevent unnecessary re-renders
2. **Lazy Loading**: Load components on demand
3. **Error Boundaries**: Isolate error impacts
4. **Debounced Input**: Reduce API calls

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure

```
src/__tests__/
├── setup.ts                 # Test setup
├── services/
│   └── aml.service.test.ts  # AML service tests
├── controllers/
│   └── aml.controller.test.ts # Controller tests
└── utils/
    └── validation.test.ts   # Utility tests
```

## Security Considerations

### API Security

1. **Authentication**: JWT-based authentication
2. **Rate Limiting**: Prevent abuse
3. **Input Validation**: Sanitize all inputs
4. **CORS**: Configured for specific origins
5. **Helmet**: Security headers

### Data Security

1. **Encryption**: Sensitive data encryption
2. **Audit Logging**: All operations logged
3. **Access Control**: Role-based permissions
4. **Data Retention**: Configurable retention policies

## Monitoring and Logging

### Logging Levels

- **ERROR**: System errors and failures
- **WARN**: Warning conditions
- **INFO**: General information
- **DEBUG**: Detailed debugging information

### Log Files

- `logs/error.log`: Error logs only
- `logs/combined.log`: All logs
- `logs/app.log`: Application logs

### Metrics

- **API Response Times**: Track performance
- **Error Rates**: Monitor system health
- **Cache Hit Rates**: Optimize caching
- **Rate Limit Hits**: Monitor usage patterns

## Deployment

### Production Checklist

1. **Environment Variables**: Set production values
2. **SSL Certificates**: Configure HTTPS
3. **Database Migrations**: Run all migrations
4. **Redis Configuration**: Production Redis setup
5. **Logging**: Configure production logging
6. **Monitoring**: Set up monitoring and alerts

### Docker Deployment

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "run", "server"]
```

## Troubleshooting

### Common Issues

1. **Redis Connection Failed**
   - Check Redis server status
   - Verify connection parameters
   - Check firewall settings

2. **AML API Errors**
   - Verify API credentials
   - Check API rate limits
   - Monitor API status

3. **Database Connection Issues**
   - Check Supabase connection
   - Verify database credentials
   - Check network connectivity

### Debug Mode

Enable debug mode for detailed logging:

```bash
LOG_LEVEL=debug npm run server:dev
```

## API Rate Limits

### Default Limits

- **General API**: 100 requests per 15 minutes
- **AML Endpoints**: 50 requests per 15 minutes
- **Strict Operations**: 10 requests per hour

### Rate Limit Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642248000
```

## Support and Maintenance

### Lifecycle Management

1. **Dependency Updates**: Regular security updates
2. **API Versioning**: Backward compatibility
3. **Database Migrations**: Schema evolution
4. **Cache Invalidation**: Data consistency

### Performance Monitoring

1. **Response Times**: Track API performance
2. **Memory Usage**: Monitor resource usage
3. **Error Rates**: Track system reliability
4. **Cache Performance**: Optimize caching strategy

## Contributing

### Code Standards

1. **TypeScript**: Strict type checking
2. **ESLint**: Code quality rules
3. **Prettier**: Code formatting
4. **Jest**: Test coverage requirements

### Pull Request Process

1. **Tests**: All tests must pass
2. **Linting**: No ESLint errors
3. **Documentation**: Update relevant docs
4. **Review**: Code review required

## License

This AML integration is part of the V-DEX project and follows the same licensing terms.

