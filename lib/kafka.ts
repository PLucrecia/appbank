// lib/kafka.ts
import { Kafka, Partitioners } from 'kafkajs'; 
import type { Producer, Consumer } from 'kafkajs';
import type { EventEnvelope, EventPayloads } from './types.ts'; 
import { logger } from './logger.ts'; 


const KAFKA_BROKERS = process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'];  
const KAFKA_CLIENT_ID = process.env.KAFKA_CLIENT_ID || 'banking-events-system'; 

const kafka = new Kafka({ clientId: KAFKA_CLIENT_ID, brokers: KAFKA_BROKERS });
export const producer: Producer = kafka.producer({    
  allowAutoTopicCreation: true, 
  createPartitioner: Partitioners.LegacyPartitioner, 
});

export const getConsumer = (groupId: string): Consumer => kafka.consumer({ groupId }); 

let producerConnected = false;  

export const connectKafka = async () => { 
  if (!producerConnected) { 
    await producer.connect(); 
    producerConnected = true; 
    logger.info('Productor de Kafka conectado.'); 
  }
};

export const disconnectKafka = async () => {  
  if (producerConnected) {  
    await producer.disconnect(); 
    producerConnected = false;  
    logger.info('Productor de Kafka desconectado.'); 
  }
};

export const publishEvent = async <T extends keyof EventPayloads>(topic: string, event: EventEnvelope<T>) => {  
  await connectKafka(); 
  await producer.send({ 
    topic,  
    messages: [ 
      {
        key: event.transactionId,
        value: JSON.stringify(event), 
      },
    ],
  });
};

