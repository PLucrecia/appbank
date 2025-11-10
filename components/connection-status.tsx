// components/connection-status.tsx
'use client'; 
import React from 'react';  

type Props = {  
  isConnected: boolean; 
};

const ConnectionStatus: React.FC<Props> = ({ isConnected }) => {
  const bg = isConnected ? 'bg-green-600' : 'bg-red-600'; 
  const dot = isConnected ? 'bg-white' : 'bg-red-200';
  const label = isConnected ? 'Connected' : 'Disconnected'; 

  return (
    <div className={`inline-flex items-center gap-2 ${bg} text-white px-3 py-1 rounded-full text-sm`}>  
      <span className={`inline-block w-2.5 h-2.5 rounded-full ${dot}`} />
      <span>{label}</span>
    </div>
  );
};

export default ConnectionStatus;
