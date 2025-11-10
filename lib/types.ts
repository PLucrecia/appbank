// lib/types.ts
export type TransactionInitiatedPayload = { 
  fromAccount: string; toAccount: string; amount: number;  
  currency: string; userId: string; 
};
export type FundsReservedPayload = { ok: true; holdId: string; amount: number; };
export type FraudCheckedPayload = { risk: 'LOW' | 'HIGH'; }; 
export type CommittedPayload = { ledgerTxId: string; };
export type ReversedPayload = { reason: string; }; 
export type NotifiedPayload = { channels: string[] }; 
export type EventPayloads = { 
  'txn.TransactionInitiated': TransactionInitiatedPayload;  
  'txn.FundsReserved': FundsReservedPayload;  
  'txn.FraudChecked': FraudCheckedPayload;  
  'txn.Committed': CommittedPayload;  
  'txn.Reversed': ReversedPayload;  
  'txn.Notified': NotifiedPayload;  
  'txn.Error': { message: string; step: string; originalPayload: any; } ;
};

export type EventEnvelope<T extends keyof EventPayloads> = {  
  id: string; 
  type: T;
  version: 1;
  ts: number;
  transactionId: string;
  userId: string;
  payload: EventPayloads[T];
  correlationId?: string;
};

export type TxnCommand = EventEnvelope<'txn.TransactionInitiated'>;
export type TxnEvent = Exclude<EventEnvelope<keyof EventPayloads>, TxnCommand | EventEnvelope<'txn.Error'>>;

