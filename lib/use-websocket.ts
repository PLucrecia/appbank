// lib/use-websocket.ts
'use client'; 
import { useState, useEffect, useRef, useCallback } from 'react'; 
import { TxnEvent } from './types'; 
import { logger } from './logger';  

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080/';

export const useWebSocket = (userId: string, transactionId?: string) => { 
  const [isConnected, setIsConnected] = useState(false);  
  const [allTimelineEvents, setAllTimelineEvents] = useState<TxnEvent[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  const connect = useCallback((id: string) => {
    const key = (id || '').trim();
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {  
      try { wsRef.current.close(); } catch {} 
    }

    const url = new URL(WS_URL); 
    url.searchParams.set('userId', key);  

    const ws = new WebSocket(url.toString()); 
    wsRef.current = ws; 

    ws.onopen = () => setIsConnected(true);

    ws.onmessage = (event) => { 
      try {
        const message = JSON.parse(event.data.toString());
        if (message.type === 'event') {
          setAllTimelineEvents((prev) => [...prev, message.data]);
        }
      } catch (e) {
        logger.error('Error parsing WS message', e);
      }
    };

    ws.onclose = () => setIsConnected(false);
    ws.onerror = (err) => { logger.error('WebSocket error', err); setIsConnected(false); };
  }, []);

  useEffect(() => {
    if (!userId) return;
    connect(userId);
    return () => { if (wsRef.current) { try { wsRef.current.close(); } catch {} } };
  }, [userId, connect]);

  const clearTimeline = () => setAllTimelineEvents([]);

  const filteredEvents = transactionId
    ? allTimelineEvents.filter((e) => e.transactionId === transactionId)
    : allTimelineEvents;

  return { isConnected, timelineEvents: filteredEvents, clearTimeline };
};
