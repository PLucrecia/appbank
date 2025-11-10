// app/api/ws/route.ts
import { NextResponse } from 'next/server'; 

export function GET() { 
    return NextResponse.json({  
        error: "Esta ruta es para WebSocket Upgrade. Conéctese a NEXT_PUBLIC_WS_URL.",
    }, { status: 400 });   
}