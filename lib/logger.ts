// lib/logger.ts
const log = (level: string, message: string, data?: any) => {
  const timestamp = new Date().toISOString(); 
  console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, data || '');  
};

export const logger = { 
  info: (message: string, data?: any) => log('info', message, data),    
  error: (message: string, data?: any) => log('error', message, data),  
  warn: (message: string, data?: any) => log('warn', message, data),   
};