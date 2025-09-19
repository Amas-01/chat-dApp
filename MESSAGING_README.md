# L2 Message Contract Integration

This document provides comprehensive documentation for the Layer 2 off-chain message signing implementation for the ENS Messenger chat app.

## Overview

The implementation provides gas-efficient messaging using:
- **EIP-712 structured data signing** for off-chain message creation
- **Layer 2 batch processing** for cost-effective on-chain submission
- **ENS integration** for human-readable addressing
- **Real-time messaging** with optimistic updates

## Architecture

### Smart Contract (`L2MessageContract.sol`)
- **Location**: `contracts/L2MessageContract.sol`
- **Features**:
  - EIP-712 signature verification
  - Batch message processing (up to 50 messages per transaction)
  - Nonce-based replay protection
  - Rate limiting (1 message per minute per user)
  - ENS name resolution
  - Gas-optimized for L2 networks

### Frontend Hooks

#### `useMessageSigning`
Handles EIP-712 message signing with wallet integration.

```typescript
import { useMessageSigning } from '@/hooks/useMessageSigning'

function MessageComposer() {
  const messageSigning = useMessageSigning()

  const sendMessage = async (recipient: string, content: string, nonce: bigint) => {
    const signedMessage = await messageSigning.signMessageAsync(
      recipient as `0x${string}`,
      content,
      nonce
    )

    if (signedMessage) {
      // Message signed successfully
      console.log('Signed message:', signedMessage)
    }
  }

  return (
    <div>
      {messageSigning.isSigning && <p>Signing message...</p>}
      {messageSigning.error && <p>Error: {messageSigning.error}</p>}
    </div>
  )
}
```

#### `useMessageBatch`
Manages message queuing and batch submission.

```typescript
import { useMessageBatch } from '@/hooks/useMessageBatch'

function BatchManager() {
  const messageBatch = useMessageBatch()
  const stats = messageBatch.getBatchStats()

  return (
    <div>
      <p>Messages in queue: {stats.queueSize}/50</p>
      <button
        onClick={messageBatch.submitBatch}
        disabled={!stats.canSubmit}
      >
        Submit Batch
      </button>
      {messageBatch.isSubmitting && <p>Submitting batch...</p>}
    </div>
  )
}
```

#### `useL2Transaction`
Handles L2 network switching and transaction monitoring.

```typescript
import { useL2Transaction } from '@/hooks/useL2Transaction'

function NetworkSwitcher() {
  const l2Transaction = useL2Transaction()
  const availableL2s = l2Transaction.getAvailableL2s()

  const switchToPolygon = () => {
    l2Transaction.switchToL2(137) // Polygon chain ID
  }

  return (
    <div>
      <p>Current network: {l2Transaction.getL2Info()?.name || 'L1'}</p>
      {availableL2s.map(network => (
        <button
          key={network.id}
          onClick={() => l2Transaction.switchToL2(network.id)}
          disabled={!network.hasContract}
        >
          Switch to {network.name}
        </button>
      ))}
    </div>
  )
}
```

#### `useChatMessages`
Provides real-time message fetching and updates.

```typescript
import { useChatMessages } from '@/hooks/useChatMessages'

function ChatView({ recipientAddress }: { recipientAddress: `0x${string}` }) {
  const chatMessages = useChatMessages(recipientAddress)
  const conversation = chatMessages.getConversationMessages(recipientAddress)

  return (
    <div>
      {conversation.map(message => (
        <div key={message.id}>
          <p>{message.content}</p>
          <small>{new Date(Number(message.timestamp) * 1000).toLocaleString()}</small>
        </div>
      ))}
      {chatMessages.isLoading && <p>Loading messages...</p>}
    </div>
  )
}
```

#### `useENSResolution`
Handles ENS name resolution and validation.

```typescript
import { useENSResolution } from '@/hooks/useENSResolution'

function RecipientInput() {
  const [recipient, setRecipient] = useState('')
  const ensResolution = useENSResolution()

  useEffect(() => {
    if (recipient) {
      ensResolution.validateAndResolveRecipient(recipient)
    }
  }, [recipient])

  return (
    <div>
      <input
        value={recipient}
        onChange={(e) => setRecipient(e.target.value)}
        placeholder="Enter ENS name or address"
      />
      {ensResolution.isResolving && <p>Resolving...</p>}
      {ensResolution.resolvedAddress && (
        <p>Resolved to: {ensResolution.resolvedAddress}</p>
      )}
    </div>
  )
}
```

## Setup Instructions

### 1. Smart Contract Deployment

Deploy `L2MessageContract.sol` to your target L2 networks:

```bash
# Install dependencies
npm install -g hardhat

# Compile contract
npx hardhat compile

# Deploy to Polygon
npx hardhat run scripts/deploy.js --network polygon

# Deploy to Arbitrum
npx hardhat run scripts/deploy.js --network arbitrum

# Deploy to Optimism
npx hardhat run scripts/deploy.js --network optimism
```

Update the contract addresses in `src/config/messageContract.ts`:

```typescript
export const MESSAGE_CONTRACT_ADDRESSES = {
  [polygon.id]: '0x...', // Your deployed contract address
  [arbitrum.id]: '0x...',
  [optimism.id]: '0x...',
} as const
```

### 2. Environment Configuration

Update your `.env` file with RPC endpoints:

```env
VITE_POLYGON_RPC_URL=https://polygon-mainnet.g.alchemy.com/v2/YOUR_API_KEY
VITE_ARBITRUM_RPC_URL=https://arb-mainnet.g.alchemy.com/v2/YOUR_API_KEY
VITE_OPTIMISM_RPC_URL=https://opt-mainnet.g.alchemy.com/v2/YOUR_API_KEY
```

### 3. Wallet Integration

The implementation uses wagmi for wallet connectivity. Ensure your wallet supports EIP-712 signing (MetaMask, WalletConnect, etc.).

## Message Flow

1. **User composes message** → Frontend creates structured data
2. **EIP-712 signing** → Wallet signs message off-chain
3. **Message queuing** → Signed messages added to batch queue
4. **Batch submission** → Multiple messages submitted to L2 contract
5. **On-chain verification** → Contract validates signatures and stores messages
6. **Real-time updates** → Recipients receive messages via polling

## Security Features

- **Replay Protection**: Nonce-based prevention of duplicate messages
- **Rate Limiting**: 1 message per minute per user
- **Signature Verification**: EIP-712 signature validation on-chain
- **Timestamp Validation**: Messages must be within 1-hour window
- **ENS Validation**: Recipient addresses verified before messaging

## Gas Optimization

- **Batch Processing**: Up to 50 messages per transaction
- **L2 Networks**: Lower gas costs than mainnet
- **Off-chain Signing**: No gas cost for message creation
- **Efficient Storage**: Optimized data structures in contract

## Error Handling

The implementation includes comprehensive error handling:

- Network switching failures
- Signature validation errors
- Contract interaction failures
- ENS resolution failures
- Rate limiting notifications

## Testing

### Unit Tests
```bash
npm run test
```

### Integration Tests
```bash
npm run test:integration
```

### Manual Testing Checklist
- [ ] Connect wallet on L2 network
- [ ] Sign message with EIP-712
- [ ] Submit batch transaction
- [ ] Verify message delivery
- [ ] Test ENS name resolution
- [ ] Test cross-network messaging

## Troubleshooting

### Common Issues

**"Contract not deployed on chain"**
- Ensure contract addresses are updated in `messageContract.ts`
- Verify network configuration in wagmi config

**"Signature verification failed"**
- Check wallet compatibility with EIP-712
- Verify message data structure matches contract expectations

**"Rate limit exceeded"**
- Wait 1 minute between messages
- Consider batching multiple messages

**"ENS resolution failed"**
- Verify ENS name format (.eth suffix)
- Check ENS registry configuration in contract

## Performance Considerations

- **Batch Size**: Optimal batch size is 10-20 messages for gas efficiency
- **Polling Interval**: 30-second polling balances real-time updates with API limits
- **Message Pagination**: Loads 20 messages at a time to prevent UI lag
- **Optimistic Updates**: Immediate UI feedback before on-chain confirmation

## Future Enhancements

- **WebSocket Integration**: Replace polling with real-time WebSocket updates
- **Message Encryption**: Add end-to-end encryption for private messaging
- **File Attachments**: Support for image/file sharing
- **Group Messaging**: Multi-recipient message support
- **Message Reactions**: Like/reply functionality
- **Push Notifications**: Browser push notifications for new messages

## API Reference

### Message Structure
```typescript
interface SignedMessage {
  sender: `0x${string}`
  recipient: `0x${string}`
  content: string
  timestamp: bigint
  nonce: bigint
  signature: `0x${string}`
}
```

### Contract Functions
- `submitMessageBatch(Message[])`: Submit batch of signed messages
- `getMessages(address, uint256, uint256)`: Retrieve user messages with pagination
- `resolveENS(string)`: Resolve ENS name to address
- `getNonce(address)`: Get current user nonce

## Support

For issues or questions:
1. Check this documentation
2. Review error logs in browser console
3. Test with different wallets/networks
4. Check contract deployment status
5. Verify configuration settings

## License

This implementation is part of the ENS Messenger project.