// lib/orchestrator-logic.ts
import { getConsumer, publishEvent, connectKafka } from './kafka.ts';
import { logger } from './logger.ts';   
import type { EventEnvelope, EventPayloads, TxnCommand, FundsReservedPayload, FraudCheckedPayload, CommittedPayload, ReversedPayload, NotifiedPayload } from './types.ts';
import { v4 as uuidv4 } from 'uuid';

const TXN_COMMANDS_TOPIC = 'txn.commands';
const TXN_EVENTS_TOPIC = 'txn.events';
const TXN_DLQ_TOPIC = 'txn.dlq';


const simulateFraudCheck = (amount: number): 'LOW' | 'HIGH' => (amount > 1000 || Math.random() < 0.2) ? 'HIGH' : 'LOW';

const emitEvent = async <T extends keyof EventPayloads>(type: T, transactionId: string, userId: string, payload: EventPayloads[T], correlationId?: string) => { 
    const event: EventEnvelope<T> = { id: uuidv4(), type, version: 1, ts: Date.now(), transactionId, userId, payload, correlationId } as EventEnvelope<T>;
    await publishEvent(TXN_EVENTS_TOPIC, event);
    logger.info(`Evento ${type} publicado para TXN: ${transactionId}`);
    return event;
};

export const runOrchestratorLogic = async () => { 
    const consumer = getConsumer('orchestrator-group'); 
    await connectKafka();
    await consumer.connect();
    await consumer.subscribe({ topic: TXN_COMMANDS_TOPIC, fromBeginning: false });

    await consumer.run({
        eachMessage: async ({ message }) => {
            if (!message.value) return;
            const command = JSON.parse(message.value.toString()) as TxnCommand;
            const { transactionId, userId, payload, id: correlationId } = command;
            const { amount } = payload; 
            
            logger.info(`Comando recibido: ${command.type} para TXN: ${transactionId}`);

            try {   
                await emitEvent('txn.FundsReserved', transactionId, userId, { ok: true, holdId: uuidv4(), amount: amount } as FundsReservedPayload, correlationId);
                
                const risk = simulateFraudCheck(amount);
                await emitEvent('txn.FraudChecked', transactionId, userId, { risk } as FraudCheckedPayload, correlationId);
            
                if (risk === 'LOW') {
                    await emitEvent('txn.Committed', transactionId, userId, { ledgerTxId: uuidv4() } as CommittedPayload, correlationId);   
                    await emitEvent('txn.Notified', transactionId, userId, { channels: ['email', 'push'] } as NotifiedPayload, correlationId);  
                } else { 
                    await emitEvent('txn.Reversed', transactionId, userId, { reason: 'Riesgo alto detectado por antifraude simulado' } as ReversedPayload, correlationId);  
                    await emitEvent('txn.Notified', transactionId, userId, { channels: ['email'] } as NotifiedPayload, correlationId); 
                }
            } catch (error) {
                logger.error(`Error en el Orchestrator para TXN: ${transactionId}`, error); 
                const errorEvent: EventEnvelope<'txn.Error'> = { id: uuidv4(), type: 'txn.Error', version: 1, ts: Date.now(), transactionId, userId,    
                    payload: { message: `Fallo: ${error instanceof Error ? error.message : String(error)}`, step: 'Orchestrator Processing', originalPayload: command },   
                    correlationId, 
                } as EventEnvelope<'txn.Error'>; 
                await publishEvent(TXN_DLQ_TOPIC, errorEvent);
            }
        },
    });
};

