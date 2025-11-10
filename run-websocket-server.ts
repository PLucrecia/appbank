// run-websocket-server.ts
import * as dotenv from 'dotenv';   
import * as http from 'http';   
import { initWebSocketGateway } from './lib/websocket-server.ts';   
import { logger } from './lib/logger.ts';   
import { disconnectKafka } from './lib/kafka.ts';  

dotenv.config();   

const WS_PORT = parseInt(process.env.PORT || '8080', 10);  

async function main() { 
    logger.info(`Iniciando el Gateway WebSocket en el puerto ${WS_PORT}...`);   
    
    const server = http.createServer((req, res) => {       
        res.writeHead(200, { 'Content-Type': 'text/plain' });       
        res.end('WebSocket Gateway Running\n');    
    });

    await initWebSocketGateway(server); 
    
    server.listen(WS_PORT, () => {      
    
        logger.info(`Servidor Gateway WS (HTTP/WS) escuchando en http://localhost:${WS_PORT}`);     
    }); 

    process.on('SIGINT', async () => {  
        logger.warn('Señal SIGINT recibida. Cerrando conexiones...');   
        server.close(async () => {  
            await disconnectKafka();    
            logger.info('Gateway WS y Kafka desconectados. Saliendo.');   
            process.exit(0);    
        });
    });
}

main().catch(error => {  
    logger.error('Fallo grave al iniciar el Gateway WS:', error);  
    process.exit(1);    
});
