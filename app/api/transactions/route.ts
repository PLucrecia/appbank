// app/api/transactions/route.ts
import { NextRequest, NextResponse } from 'next/server'; 
import { v4 as uuidv4 } from 'uuid'; 
import { publishEvent, connectKafka } from '@/lib/kafka'; 
import { logger } from '@/lib/logger'; 
import { EventEnvelope, TransactionInitiatedPayload } from '@/lib/types';   

const TXN_COMMANDS_TOPIC = 'txn.commands'; 
export async function POST(req: NextRequest) {
  await connectKafka();  

  try {
    const { fromAccount, toAccount, amount, currency, userId } = await req.json();

    if (!userId || !amount || amount <= 0) { 
      return NextResponse.json( 
        { error: 'Faltan campos o el monto es inválido.' },
        { status: 400 } 
      );
    }

    const transactionId = uuidv4(); 
    const payload: TransactionInitiatedPayload = { 
      fromAccount, 
      toAccount, 
      amount, 
      currency, 
      userId,
    };

    const command: EventEnvelope<'txn.TransactionInitiated'> = { 
      id: uuidv4(), 
      type: 'txn.TransactionInitiated', 
      version: 1, 
      ts: Date.now(), 
      transactionId, 
      userId, 
      payload, 
    } as EventEnvelope<'txn.TransactionInitiated'>;

    await publishEvent(TXN_COMMANDS_TOPIC, command);

    return NextResponse.json({ transactionId }, { status: 202 });
  } catch (error) { 
    logger.error('Error al iniciar la transacción', error); 
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}

