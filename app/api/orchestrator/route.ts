// app/orchestrator/route.ts
import { runOrchestratorLogic } from '../../../lib/orchestrator-logic.ts'; 
import { NextResponse } from 'next/server'; 

export const runOrchestrator = runOrchestratorLogic;

export function GET() { 
    return NextResponse.json({ 
        message: "El Orchestrator es un consumidor de Kafka de larga duración, no una ruta web.", 
    }, { status: 503 }); 
}
