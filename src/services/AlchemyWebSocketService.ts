import { ALCHEMY_CONFIG } from '@/config/alchemy';

// Types for WebSocket messages
interface WebSocketMessage {
  jsonrpc: string;
  id?: number;
  method?: string;
  params?: any;
  result?: any;
  error?: any;
}

interface NewBlockEvent {
  number: string;
  hash: string;
  parentHash: string;
  timestamp: string;
  transactions: string[];
}

interface BalanceUpdateEvent {
  networkId: string;
  blockNumber: string;
  walletAddresses: string[];
  timestamp: string;
}

// Event handler type
type EventHandler = (data: any) => void;

// ✅ Alchemy WebSocket Service for Real-Time Blockchain Events
export class AlchemyWebSocketService {
  private connections = new Map<string, WebSocket>();
  private subscriptions = new Map<string, Set<string>>(); // networkId -> Set<walletAddresses>
  private eventHandlers = new Map<string, EventHandler[]>();
  private reconnectTimers = new Map<string, number>();
  private isDestroyed = false;

  constructor() {
    console.log('AlchemyWebSocketService initialized');
  }

  // ✅ Subscribe to new blocks for a specific network
  public subscribeToNetwork(networkId: string, walletAddresses: string[]) {
    if (!ALCHEMY_CONFIG.supportsWebSocket(networkId)) {
      console.warn(`Network ${networkId} doesn't support WebSocket`);
      return;
    }

    console.log(`Subscribing to ${networkId} for wallets:`, walletAddresses);

    // Store subscription
    this.subscriptions.set(networkId, new Set(walletAddresses));

    // Connect to WebSocket if not already connected
    this.connectToNetwork(networkId);
  }

  // ✅ Unsubscribe from a network
  public unsubscribeFromNetwork(networkId: string) {
    console.log(`Unsubscribing from ${networkId}`);
    
    // Remove subscription
    this.subscriptions.delete(networkId);
    
    // Close connection
    this.disconnectFromNetwork(networkId);
  }

  // ✅ Connect to Alchemy WebSocket for specific network
  private connectToNetwork(networkId: string) {
    if (this.connections.has(networkId)) {
      console.log(`Already connected to ${networkId}`);
      return;
    }

    const wsUrl = ALCHEMY_CONFIG.getWebSocketRpcUrl(networkId);
    if (!wsUrl) {
      console.error(`No WebSocket URL for network ${networkId}`);
      return;
    }

    console.log(`Connecting to ${networkId} WebSocket:`, wsUrl);

    try {
      const ws = new WebSocket(wsUrl);
      this.connections.set(networkId, ws);

      ws.onopen = () => {
        console.log(`WebSocket connected to ${networkId}`);
        this.subscribeToNewHeads(networkId);
      };

      ws.onmessage = (event) => {
        this.handleMessage(networkId, event.data);
      };

      ws.onclose = (event) => {
        console.log(`WebSocket disconnected from ${networkId}:`, event.code, event.reason);
        this.connections.delete(networkId);
        
        if (!this.isDestroyed && this.subscriptions.has(networkId)) {
          this.scheduleReconnect(networkId);
        }
      };

      ws.onerror = (error) => {
        console.error(`WebSocket error on ${networkId}:`, error);
      };

    } catch (error) {
      console.error(`Failed to connect to ${networkId}:`, error);
    }
  }

  // ✅ Disconnect from network
  private disconnectFromNetwork(networkId: string) {
    const ws = this.connections.get(networkId);
    if (ws) {
      ws.close();
      this.connections.delete(networkId);
    }

    // Clear reconnect timer
    const timer = this.reconnectTimers.get(networkId);
    if (timer) {
      clearTimeout(timer);
      this.reconnectTimers.delete(networkId);
    }
  }

  // ✅ Subscribe to newHeads (new blocks) for a network
  private subscribeToNewHeads(networkId: string) {
    const ws = this.connections.get(networkId);
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.error(`WebSocket not ready for ${networkId}`);
      return;
    }

    const message: WebSocketMessage = {
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_subscribe',
      params: ['newHeads']
    };

    ws.send(JSON.stringify(message));
    console.log(`Subscribed to newHeads for ${networkId}`);
  }

  // ✅ Handle incoming WebSocket messages
  private handleMessage(networkId: string, data: string) {
    try {
      const message: WebSocketMessage = JSON.parse(data);
      
      if (message.method === 'eth_subscription' && message.params) {
        // This is a subscription notification
        const subscriptionId = message.params.subscription;
        const result = message.params.result;
        
        if (result && result.number) {
          // This is a new block
          this.handleNewBlock(networkId, result);
        }
      } else if (message.result && typeof message.result === 'string') {
        // This is the subscription confirmation
        console.log(`Subscription confirmed for ${networkId}:`, message.result);
      } else if (message.error) {
        console.error(`WebSocket error for ${networkId}:`, message.error);
      }
    } catch (error) {
      console.error(`Error parsing WebSocket message for ${networkId}:`, error);
    }
  }

  // ✅ Handle new block event
  private handleNewBlock(networkId: string, block: NewBlockEvent) {
    console.log(`New block on ${networkId}:`, block.number);

    // Check if any of our wallets might be affected
    const walletAddresses = Array.from(this.subscriptions.get(networkId) || []);
    
    if (walletAddresses.length === 0) {
      return; // No wallets to check
    }

    // For now, we'll fetch balances for all wallets on this network
    // In a more sophisticated implementation, we could check transaction logs
    // to see if any of our wallets were actually involved in transactions
    this.emit('new_block', {
      networkId,
      blockNumber: block.number,
      walletAddresses,
      timestamp: new Date().toISOString()
    });

    console.log(`Triggering balance update for ${walletAddresses.length} wallets on ${networkId}`);
  }

  // ✅ Schedule reconnection with exponential backoff
  private scheduleReconnect(networkId: string) {
    const timer = this.reconnectTimers.get(networkId);
    if (timer) {
      clearTimeout(timer);
    }

    const delay = Math.min(1000 * Math.pow(2, 0), 30000); // Start with 1 second, max 30 seconds
    
    const newTimer = setTimeout(() => {
      console.log(`Attempting to reconnect to ${networkId}`);
      this.connectToNetwork(networkId);
    }, delay);

    this.reconnectTimers.set(networkId, newTimer);
  }

  // ✅ Event emitter pattern
  public on(event: string, handler: EventHandler) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  public off(event: string, handler: EventHandler) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    const handlers = this.eventHandlers.get(event) || [];
    handlers.forEach(handler => {
      try {
        handler(data);
      } catch (error) {
        console.error(`Error in event handler for ${event}:`, error);
      }
    });
  }

  // ✅ Get connection status for a network
  public isConnected(networkId: string): boolean {
    const ws = this.connections.get(networkId);
    return ws !== undefined && ws.readyState === WebSocket.OPEN;
  }

  // ✅ Get all connected networks
  public getConnectedNetworks(): string[] {
    return Array.from(this.connections.keys()).filter(networkId => 
      this.isConnected(networkId)
    );
  }

  // ✅ Destroy all connections
  public destroy() {
    console.log('Destroying AlchemyWebSocketService');
    this.isDestroyed = true;

    // Close all connections
    this.connections.forEach((ws, networkId) => {
      ws.close();
    });
    this.connections.clear();

    // Clear all timers
    this.reconnectTimers.forEach(timer => clearTimeout(timer));
    this.reconnectTimers.clear();

    // Clear subscriptions and handlers
    this.subscriptions.clear();
    this.eventHandlers.clear();
  }
}

// ✅ Singleton instance
let alchemyWsInstance: AlchemyWebSocketService | null = null;

export const getAlchemyWebSocketService = (): AlchemyWebSocketService => {
  if (!alchemyWsInstance) {
    alchemyWsInstance = new AlchemyWebSocketService();
  }
  return alchemyWsInstance;
};

export const destroyAlchemyWebSocketService = () => {
  if (alchemyWsInstance) {
    alchemyWsInstance.destroy();
    alchemyWsInstance = null;
  }
};
