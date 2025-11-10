// scripts/ensure-topics.ts
import * as dotenv from 'dotenv'; 
import { Kafka, logLevel } from 'kafkajs'; 

dotenv.config();  

const brokers = (process.env.KAFKA_BROKERS || 'localhost:9092') 
  .split(',') 
  .map((b) => b.trim()) 
  .filter(Boolean); 
const clientId = process.env.KAFKA_CLIENT_ID || 'banking-events-system-admin';  

async function main() { 
  const kafka = new Kafka({ clientId, brokers, logLevel: logLevel.ERROR }); 
  const admin = kafka.admin();  
  await admin.connect();  
  try { 
    const topics = [  
      { topic: 'txn.events', numPartitions: 1, replicationFactor: 1 }, 
      { topic: 'txn.commands', numPartitions: 1, replicationFactor: 1 },  
      { topic: 'txn.dlq', numPartitions: 1, replicationFactor: 1 }, 
    ];

    const created = await admin.createTopics({ topics, waitForLeaders: true });
    console.log(created ? 'Topics creados' : 'Topics ya existían');
  } finally {
    await admin.disconnect();
  }
}

main().catch((err) => { 
  console.error('Error asegurando topics:', err);
  process.exit(1);  
});

