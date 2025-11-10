// run-orchestrator.ts
import * as dotenv from 'dotenv';   
import { runOrchestratorLogic as runOrchestrator } from './lib/orchestrator-logic.ts'; 
import { disconnectKafka } from './lib/kafka.ts';   
import { logger } from './lib/logger.ts';   

dotenv.config();    

async function main() { 
    logger.info('Iniciando el Orchestrator de Transacciones (Proceso Standalone)...');  
    try {  
        await runOrchestrator();   
        process.on('SIGINT', async () => { 
            logger.warn('Señal SIGINT recibida. Desconectando de Kafka...');   
            await disconnectKafka();    
            process.exit(0);   
        }); 
    } catch (error) {  
        logger.error('Fallo grave al iniciar el Orchestrator:', error);
        process.exit(1);    
    }   
}

main(); 
