// components/transaction-timeline.tsx
'use client'; 
import React from 'react';  // React
import { TxnEvent } from '@/lib/types'; 

type Props = {  
  events: TxnEvent[]; 
  transactionId?: string;
};

const colorFor = (type: string) => {  
  if (type.includes('Committed')) return 'text-green-400';  
  if (type.includes('Reversed')) return 'text-red-400'; 
  if (type.includes('FraudChecked')) return 'text-yellow-400';  
  if (type.includes('Initiated') || type.includes('FundsReserved')) return 'text-blue-400';  
  return 'text-gray-400';  
};

const TransactionTimeline: React.FC<Props> = ({ events, transactionId }) => {  
  const filtered = transactionId    
    ? events.filter((e) => e.transactionId === transactionId) 
    : events; 

  return (  
    <div className="space-y-4">
      {transactionId ? (
        <p className="text-sm font-medium text-gray-400 truncate">TXN ID: {transactionId}</p>
      ) : (
        <p className="text-sm font-medium text-gray-400">All Events</p>
      )}
      <div className="relative border-l border-gray-600 pl-4 pt-2">
        {filtered.map((event) => (
          <div key={event.id} className="mb-6 relative">
            <div className={`absolute w-3 h-3 rounded-full mt-1.5 -left-[18.5px] border border-gray-600 ${colorFor(event.type).replace('text', 'bg')}`}></div>
            <div className="flex justify-between items-start">
              <h3 className={`font-semibold ${colorFor(event.type)}`}>{event.type.replace('txn.', '')}</h3>
              <span className="text-xs text-gray-500">{new Date(event.ts).toLocaleTimeString()}</span>
            </div>
            <pre className="text-xs text-gray-300 bg-gray-700 p-2 rounded mt-1 overflow-x-auto">
              {JSON.stringify(event.payload, null, 2)}
            </pre>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-10 text-gray-500">
            <div className="mx-auto w-10 h-10 rounded-full border-2 border-gray-600 flex items-center justify-center mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-12a.75.75 0 00-1.5 0v4.19l-2.22 2.22a.75.75 0 101.06 1.06l2.41-2.41A1.5 1.5 0 0010.75 10V6z" clipRule="evenodd" />
              </svg>
            </div>
            <p>Waiting for event stream...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionTimeline;
