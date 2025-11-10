// components/transaction-form.tsx
'use client'; 
import React, { useState } from 'react';  
import { logger } from '@/lib/logger';  

type FormData = { 
  userId: string; 
  fromAccount: string;  
  toAccount: string;  
  amount: number;  
  currency: string;  
  description?: string;  
};

type Props = { 
  userId: string; 
  onTransactionInitiated: (transactionId: string) => void;  
  onUserIdChange?: (userId: string) => void;  
};

const TransactionForm: React.FC<Props> = ({ userId, onTransactionInitiated, onUserIdChange }) => {  
  const [formData, setFormData] = useState<FormData>({  
    userId, 
    fromAccount: 'ACC-001',   
    toAccount: 'ACC-002', 
    amount: 0.0,  
    currency: 'USD',  
    description: 'Payment for services',  
  });
  const [isLoading, setIsLoading] = useState(false);  
  const [error, setError] = useState<string | null>(null);  

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {  
    const { name, value, type } = e.target; 
    setFormData((prev) => ({  
      ...prev,  
      [name]: type === 'number' ? parseFloat(value) : value,  
    }));
  };

  const handleUserIdBlur = (e: React.FocusEvent<HTMLInputElement>) => { 
    if (onUserIdChange) onUserIdChange(e.target.value); 
  };

  const handleSubmit = async (e: React.FormEvent) => {  
    e.preventDefault(); 
    setIsLoading(true); 
    setError(null); 

    try {
      const normalized = { ...formData, userId: formData.userId.trim() }; 
      if (onUserIdChange) onUserIdChange(normalized.userId);  

      const response = await fetch('/api/transactions', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },  
        body: JSON.stringify(normalized),
      });

      if (!response.ok) { 
        const errorData = await response.json().catch(() => ({}));  
        throw new Error(errorData.error || errorData.message || 'Failed to initiate transaction');  
      }

      const result = await response.json(); 
      logger.info('Transaction initiated successfully:', result); 
      onTransactionInitiated(result.transactionId); 

      setFormData((prev) => ({ 
        ...prev, 
        fromAccount: 'ACC-001', 
        toAccount: 'ACC-002', 
        amount: 0.0,  
        description: 'Payment for services',  
      }));
    } catch (err: any) {  
      logger.error('Error initiating transaction:', err); 
      setError(err?.message || 'An unexpected error occurred.');  
    } finally { 
      setIsLoading(false); 
    } 
  };

  return (      
    <form onSubmit={handleSubmit} className="space-y-4">  
      <div>
        <label className="block text-sm font-medium text-gray-400">User ID</label>
        <input
          type="text"
          name="userId"
          value={formData.userId}
          onChange={handleChange}
          onBlur={handleUserIdBlur}
          className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring-blue-500 focus:border-blue-500"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-400">Currency</label>
        <select
          name="currency"
          value={formData.currency}
          onChange={handleChange}
          className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="ARS">ARS</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-400">From Account</label>
          <input
            type="text"
            name="fromAccount"
            value={formData.fromAccount}
            onChange={handleChange}
            className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400">To Account</label>
          <input
            type="text"
            name="toAccount"
            value={formData.toAccount}
            onChange={handleChange}
            className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-400">Amount</label>
        <input
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring-blue-500 focus:border-blue-500"
          step="0.01"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-400">Description (Optional)</label>
        <input
          type="text"
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {error && <p className="text-red-400 text-sm mt-3">{error}</p>}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 px-4 bg-blue-600 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 transition duration-150"
      >
        {isLoading ? 'Initiating Transaction...' : 'Initiate Transaction'}
      </button>
    </form>
  );
};

export default TransactionForm;
