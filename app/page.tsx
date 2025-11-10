// app/page.tsx
'use client'; 
import { useState } from 'react'; 
import TransactionForm from '@/components/transaction-form';  
import TransactionTimeline from '@/components/transaction-timeline';  
import ConnectionStatus from '@/components/connection-status';  
import { useWebSocket } from '@/lib/use-websocket'; 


const DEFAULT_USER_ID = 'user-123'; 

export default function Home() { 
  const [currentTxnId, setCurrentTxnId] = useState<string | undefined>(undefined);
  const [currentUserId, setCurrentUserId] = useState(DEFAULT_USER_ID);

  const { isConnected, timelineEvents, clearTimeline } = useWebSocket(currentUserId, currentTxnId);

  const handleTransactionInitiated = (transactionId: string) => { 
    setCurrentTxnId(transactionId);
  };

  const handleClear = () => {
    setCurrentTxnId(undefined);
    clearTimeline();
  };

  return (
    <main className="flex min-h-screen flex-col p-8 md:p-12 bg-gray-900 text-white">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Banking Events System
          </h1>
          <p className="text-gray-400 text-sm">Real-time transaction processing with Kafka</p>
        </div>
        <ConnectionStatus isConnected={isConnected} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
          <h2 className="text-xl font-semibold mb-1 text-white">New Transaction</h2>
          <p className="text-gray-400 mb-4">Initiate a new banking transaction</p>

          <TransactionForm
            userId={currentUserId}
            onTransactionInitiated={handleTransactionInitiated}
            onUserIdChange={(id) => { setCurrentUserId(id); setCurrentTxnId(undefined); }}
          />

          <div className="flex justify-between items-center mt-6">
            <button
              onClick={() => setCurrentTxnId(undefined)}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition"
              aria-label="View All Events"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span>View All Events</span>
            </button>

            <button
              onClick={handleClear}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              aria-label="Clear"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-9H4a1 1 0 00-1 1v2a1 1 0 001 1h16a1 1 0 001-1v-2a1 1 0 00-1-1zm-1-4v4" />
              </svg>
              <span>Clear</span>
            </button>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg shadow-xl">
          <h2 className="text-xl font-semibold mb-1 text-white">Transaction Timeline</h2>
          <p className="text-gray-400 mb-4">
            {currentTxnId ? `Showing events for Transaction ID: ${currentTxnId.substring(0, 8)}...` : 'Real-time event stream'}
          </p>
          <TransactionTimeline events={timelineEvents} transactionId={currentTxnId} />
        </div>
      </div>
    </main>
  );
}
