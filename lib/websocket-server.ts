// lib/websocket-server.ts
import * as http from 'http';
import { WebSocketServer, WebSocket } from 'ws';  
import { getConsumer, connectKafka } from './kafka.ts'; 
import { logger } from './logger.ts'; 
import type { EventEnvelope, EventPayloads } from './types.ts'; 

const consumer = getConsumer('gateway-ws-group'); 
const TXN_EVENTS_TOPIC = 'txn.events';  


const subscriptions = new Map<string, Set<WebSocket>>();  
export const wss = new WebSocketServer({ noServer: true }); 


export const initWebSocketGateway = async (server: http.Server) => {  
  await connectKafka(); 

  server.on('upgrade', (request, socket, head) => { 
    wss.handleUpgrade(request, socket, head, (ws) => {  
      wss.emit('connection', ws, request);  
    });
  });

  wss.on('connection', (ws: WebSocket, req: http.IncomingMessage) => {  
    const url = new URL(req.url || '/', `http://${req.headers.host}`); 
    const key = url.searchParams.get('userId') || url.searchParams.get('transactionId');  

    if (key) {  
      if (!subscriptions.has(key)) subscriptions.set(key, new Set()); 
      subscriptions.get(key)?.add(ws);  
    } 

    ws.on('close', () => {  
      subscriptions.forEach((clients, currentKey) => {  
        if (clients.has(ws)) {  
          clients.delete(ws); 
          if (clients.size === 0) subscriptions.delete(currentKey);  
        } 
      });
    });
  });

  await consumer.connect();
  await consumer.subscribe({ topic: TXN_EVENTS_TOPIC, fromBeginning: false }); 

  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) return;

      try {
        const event: EventEnvelope<keyof EventPayloads> = JSON.parse(message.value.toString());  
        const keysToSend: string[] = [event.userId, event.transactionId].filter(Boolean) as string[];
        const messageToSend = JSON.stringify({ type: 'event', data: event });

        keysToSend.forEach(key => {
            const clients = subscriptions.get(key);
            clients?.forEach(client => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(messageToSend);
                }
            });
        });
      } catch (error) {
        logger.error('Error procesando mensaje de Kafka en Gateway WS', error);
      }
    },
  });
};
