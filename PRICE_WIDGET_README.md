# Crypto Price Widget Integration

This document provides comprehensive documentation for the Chainlink-powered crypto price widget that integrates with the ENS Messenger chat system.

## Overview

The price widget provides:
- **Real-time crypto prices** from Chainlink oracles
- **8-hour auto-updates** with smart contract integration
- **Chat notifications** for price updates
- **Beautiful UI** with price change indicators
- **Multi-network support** (Ethereum, Polygon, Arbitrum, Optimism)

## Architecture

### Smart Contract (`PriceFeedContract.sol`)
- **Location**: `contracts/PriceFeedContract.sol`
- **Features**:
  - Chainlink price feed integration
  - Multi-pair support (BTC/USD, ETH/USD, BTC/ETH)
  - Automatic price updates
  - Access control and security
  - Gas-optimized operations

### React Components

#### `PriceWidget`
Main price display component with real-time updates.

```tsx
import { PriceWidget } from '@/components/PriceWidget'

function App() {
  return (
    <div>
      <PriceWidget />
    </div>
  )
}
```

#### `PriceSidebar`
Responsive sidebar component for desktop and mobile.

```tsx
import { PriceSidebar } from '@/components/PriceSidebar'

function Layout({ recipientAddress }) {
  return (
    <div className="flex">
      <main className="flex-1">
        {/* Chat content */}
      </main>
      <PriceSidebar recipientAddress={recipientAddress} />
    </div>
  )
}
```

#### `PriceMessageSender`
Automatically sends price updates to chat.

```tsx
import { PriceMessageSender } from '@/components/PriceMessageSender'

function Chat({ recipientAddress }) {
  return (
    <div>
      <ChatWindow />
      <PriceMessageSender
        recipientAddress={recipientAddress}
        enabled={true}
      />
    </div>
  )
}
```

### Hooks

#### `usePriceAutoUpdate`
Manages automatic price updates every 8 hours.

```tsx
import { usePriceAutoUpdate } from '@/hooks/usePriceAutoUpdate'

function PriceManager() {
  const autoUpdate = usePriceAutoUpdate()

  return (
    <div>
      <p>Next update: {autoUpdate.formatTimeRemaining(autoUpdate.timeUntilUpdate)}</p>
      <button onClick={autoUpdate.triggerUpdate}>
        Update Now
      </button>
      <button onClick={autoUpdate.toggleAutoUpdate}>
        {autoUpdate.isEnabled ? 'Disable' : 'Enable'} Auto-Update
      </button>
    </div>
  )
}
```

## Setup Instructions

### 1. Smart Contract Deployment

Deploy `PriceFeedContract.sol` to your target networks:

```bash
# Install dependencies
npm install -g hardhat

# Configure networks in hardhat.config.js
networks: {
  sepolia: { ... },
  polygon: { ... },
  arbitrum: { ... },
  optimism: { ... }
}

# Deploy to Sepolia
npx hardhat run scripts/deploy-price-feed.js --network sepolia

# Deploy to Polygon
npx hardhat run scripts/deploy-price-feed.js --network polygon
```

Update contract addresses in your configuration:

```typescript
// In your config file
export const PRICE_FEED_ADDRESSES = {
  [sepolia.id]: '0x...', // Your deployed contract
  [polygon.id]: '0x...',
  [arbitrum.id]: '0x...',
  [optimism.id]: '0x...'
}
```

### 2. Chainlink Price Feed Addresses

Update the price feed addresses in the contract constructor:

```solidity
// Sepolia testnet Chainlink feeds
_btcUsdFeed = 0x1b44F3514812d835EB1BDB0acB33d3fA3351Ee43;
_ethUsdFeed = 0x694AA1769357215DE4FAC081bf1f309aDC325306;
_btcEthFeed = 0xc59E3633BAAC79493d908e63626716e204A45Ed44;
```

### 3. Frontend Integration

```tsx
import { PriceWidget } from '@/components/PriceWidget'
import { PriceSidebar } from '@/components/PriceSidebar'
import { usePriceAutoUpdate } from '@/hooks/usePriceAutoUpdate'

function App() {
  const autoUpdate = usePriceAutoUpdate()

  return (
    <div className="flex h-screen">
      <main className="flex-1 p-4">
        <h1>ENS Messenger</h1>
        {/* Your chat components */}
      </main>

      <PriceSidebar />
    </div>
  )
}
```

## Features

### Real-Time Price Updates
- Fetches latest prices from Chainlink oracles
- Updates every 8 hours automatically
- Manual refresh capability
- Price change indicators (↗️ ↘️)

### Chat Integration
- Automatic price messages sent to chat
- Customizable message format
- Toggle on/off functionality
- Recipient-specific notifications

### Multi-Network Support
- Works on Ethereum mainnet and L2s
- Automatic network detection
- Optimized gas costs on L2s

### Responsive Design
- Desktop sidebar layout
- Mobile sheet overlay
- Adaptive UI components

## Message Format

Price messages are sent in this format:
```
📊 BTC: $43,250 | ETH: $2,680 | BTC/ETH: 16.12
```

## Configuration Options

### Auto-Update Settings
```typescript
const autoUpdate = usePriceAutoUpdate()

// Enable/disable auto-updates
autoUpdate.toggleAutoUpdate()

// Manual trigger
autoUpdate.triggerUpdate()

// Reset timer (for testing)
autoUpdate.resetTimer()
```

### Price Message Settings
```typescript
const priceMessages = usePriceMessageSender(recipientAddress, enabled)

// Toggle price messages
priceMessages.togglePriceMessages()
```

## Security Features

- **Oracle Security**: Uses Chainlink's decentralized oracles
- **Access Control**: Owner-only functions for configuration
- **Stale Price Protection**: Rejects outdated price data
- **Gas Limits**: Prevents excessive gas usage

## Performance Optimizations

- **Batch Updates**: Updates all price pairs in single transaction
- **Caching**: Local price storage to reduce API calls
- **Optimistic Updates**: Immediate UI feedback
- **Efficient Storage**: Gas-optimized contract storage

## Error Handling

The system includes comprehensive error handling:

- Network connection failures
- Oracle price fetch errors
- Contract interaction failures
- Invalid price data
- User permission issues

## Testing

### Unit Tests
```bash
npm run test:price-widget
```

### Integration Tests
```bash
npm run test:price-integration
```

### Manual Testing Checklist
- [ ] Price widget displays correctly
- [ ] Auto-update works every 8 hours
- [ ] Manual refresh functions
- [ ] Price changes show indicators
- [ ] Chat messages send correctly
- [ ] Mobile responsive design
- [ ] Network switching works
- [ ] Error states handled properly

## Troubleshooting

### Common Issues

**"Price feed not configured"**
- Ensure contract addresses are set in configuration
- Verify contract is deployed on current network

**"Auto-update not working"**
- Check if auto-update is enabled
- Verify wallet connection
- Check network compatibility

**"Price messages not sending"**
- Ensure recipient address is valid
- Check if price message sender is enabled
- Verify chat permissions

**"Stale price data"**
- Check oracle heartbeat settings
- Verify network connectivity
- Update price feeds manually

## API Reference

### PriceFeedContract Functions
- `updateAllPrices()`: Update all price pairs
- `getAllPrices()`: Get formatted price data
- `getPrice(bytes32 pairId)`: Get specific pair price
- `isPriceStale(bytes32 pairId)`: Check if price is stale

### Component Props

#### PriceWidget
```typescript
interface PriceWidgetProps {
  showAutoUpdate?: boolean
  compact?: boolean
  className?: string
}
```

#### PriceSidebar
```typescript
interface PriceSidebarProps {
  recipientAddress?: `0x${string}`
  className?: string
  showSettings?: boolean
}
```

#### PriceMessageSender
```typescript
interface PriceMessageSenderProps {
  recipientAddress: `0x${string}`
  enabled?: boolean
  messageFormat?: string
}
```

## Future Enhancements

- **More Price Pairs**: Add support for additional cryptocurrencies
- **Historical Data**: Price charts and historical analysis
- **Alerts**: Custom price alert notifications
- **Portfolio Tracking**: User portfolio value tracking
- **Price Predictions**: Integration with prediction markets
- **Multi-Exchange**: Support for multiple price sources

## Support

For issues or questions:
1. Check this documentation
2. Review browser console for errors
3. Test on different networks
4. Verify contract deployments
5. Check Chainlink oracle status

## License

This price widget is part of the ENS Messenger project.