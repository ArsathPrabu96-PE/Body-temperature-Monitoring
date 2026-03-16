/**
 * WebSocket Service for real-time temperature updates
 * Uses WebSocket to receive instant temperature updates from the backend
 */

import config from '../config';

// Get WebSocket URL from config - derive from API_BASE_URL
const getWebSocketUrl = () => {
  const apiUrl = config.API_BASE_URL;
  console.log('[WebSocket] Original API URL:', apiUrl);
  // Replace http/https with ws/wss and remove /api suffix
  const wsUrl = apiUrl.replace(/^http/, 'ws').replace('/api', '');
  const finalUrl = `${wsUrl}/ws`;
  console.log('[WebSocket] Connecting to:', finalUrl);
  return finalUrl;
};

// Get SSE URL from config
const getSseUrl = () => {
  const apiUrl = config.API_BASE_URL;
  // For SSE, we keep http (not ws) and just remove /api suffix
  const sseUrl = apiUrl.replace('/api', '');
  return `${sseUrl}/sse/temperature`;
};

class WebSocketService {
  constructor() {
    this.ws = null;
    this.sse = null;
    this.listeners = new Set();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.isConnected = false;
    this.useSSE = false; // Try WebSocket first, fall back to SSE
  }

  /**
   * Connect to WebSocket server
   */
  async connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return;
    }

    try {
      // First check if backend is available
      const apiUrl = config.API_BASE_URL.replace('/api', '');
      try {
        const healthResponse = await fetch(`${apiUrl}/health`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' }
        });
        if (!healthResponse.ok) {
          throw new Error('Backend health check failed');
        }
        console.log('[WebSocket] Backend health check passed');
      } catch (healthError) {
        console.warn('[WebSocket] Backend not available, falling back to SSE:', healthError.message);
        this.connectSSE();
        return;
      }

      const wsUrl = getWebSocketUrl();
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('[WebSocket] Connected to server');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.notifyListeners({ type: 'connected', status: 'connected' });
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('[WebSocket] Received:', data);
          this.notifyListeners(data);
        } catch (error) {
          console.error('[WebSocket] Failed to parse message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('[WebSocket] Error:', error);
        // Log more detailed error information
        if (error.target && error.target.readyState) {
          console.error('[WebSocket] ReadyState:', error.target.readyState);
          console.error('[WebSocket] URL:', getWebSocketUrl());
        }
        // If WebSocket fails, try SSE as fallback
        if (!this.useSSE) {
          console.log('[WebSocket] Falling back to SSE...');
          this.connectSSE();
        }
      };

      this.ws.onclose = () => {
        console.log('[WebSocket] Disconnected');
        this.isConnected = false;
        this.notifyListeners({ type: 'disconnected', status: 'disconnected' });
        this.attemptReconnect();
      };
    } catch (error) {
      console.error('[WebSocket] Connection failed:', error);
      this.connectSSE(); // Fall back to SSE
    }
  }

  /**
   * Connect using Server-Sent Events as fallback
   */
  async connectSSE() {
    if (this.sse && this.sse.readyState === 1) {
      return;
    }

    try {
      const sseUrl = getSseUrl();
      this.sse = new EventSource(sseUrl);

      this.sse.onopen = () => {
        console.log('[SSE] Connected to server');
        this.isConnected = true;
        this.useSSE = true;
        this.reconnectAttempts = 0;
        this.notifyListeners({ type: 'connected', status: 'connected', transport: 'sse' });
      };

      this.sse.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('[SSE] Received:', data);
          this.notifyListeners(data);
        } catch (error) {
          // Some messages might not be JSON
          console.log('[SSE] Received:', event.data);
        }
      };

      this.sse.onerror = (error) => {
        console.error('[SSE] Error:', error);
        this.isConnected = false;
        this.notifyListeners({ type: 'disconnected', status: 'disconnected' });
        
        // Only attempt SSE reconnect if we haven't exceeded max attempts
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          setTimeout(() => {
            this.reconnectAttempts++;
            this.connectSSE();
          }, this.reconnectDelay);
        }
      };

      // Listen for specific event types
      this.sse.addEventListener('temperature', (event) => {
        try {
          const data = JSON.parse(event.data);
          this.notifyListeners({ ...data, eventType: 'temperature' });
        } catch (error) {
          console.error('[SSE] Failed to parse temperature event:', error);
        }
      });

      this.sse.addEventListener('heartbeat', (event) => {
        console.log('[SSE] Heartbeat received');
      });

      this.sse.addEventListener('connected', (event) => {
        try {
          const data = JSON.parse(event.data);
          this.notifyListeners({ ...data, eventType: 'connected' });
        } catch (error) {
          console.error('[SSE] Failed to parse connected event:', error);
        }
      });
    } catch (error) {
      console.error('[SSE] Connection failed:', error);
    }
  }

  /**
   * Attempt to reconnect to WebSocket server
   */
  async attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('[WebSocket] Max reconnection attempts reached');
      // Try SSE as last resort
      this.connectSSE();
      return;
    }

    this.reconnectAttempts++;
    console.log(`[WebSocket] Reconnecting... Attempt ${this.reconnectAttempts}`);

    setTimeout(() => {
      if (!this.useSSE) {
        this.connect();
      } else {
        this.connectSSE();
      }
    }, this.reconnectDelay);
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.sse) {
      this.sse.close();
      this.sse = null;
    }
    this.isConnected = false;
  }

  /**
   * Subscribe to temperature updates
   */
  subscribe(channel = 'default') {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'subscribe',
        channel: channel
      }));
    }
  }

  /**
   * Add a listener for real-time updates
   */
  addListener(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Notify all listeners of new data
   */
  notifyListeners(data) {
    this.listeners.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('[WebSocket] Listener error:', error);
      }
    });
  }

  /**
   * Check if connected
   */
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      transport: this.useSSE ? 'sse' : 'websocket'
    };
  }
}

// Create singleton instance
const websocketService = new WebSocketService();

export default websocketService;
