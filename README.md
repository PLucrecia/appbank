Este proyecto es un sistema bancario que simula transferencias entre cuentas usando una arquitectura basada en eventos. La comunicación principal se hace a través de Kafka, que actúa como bus de mensajes. Además, hay un servicio orquestador que coordina los pasos internos de cada transacción, y un Gateway WebSocket que permite que el frontend reciba actualizaciones en tiempo real.

El frontend está hecho en Next.js y muestra un formulario para realizar una transferencia. Cuando el usuario carga los datos y confirma, esa solicitud se convierte en un comando que se envía hacia Kafka. El orquestador escucha esos comandos, toma las decisiones sobre qué hacer y va publicando eventos de estado. Por ejemplo, puede indicar que la transacción fue iniciada, que los fondos fueron reservados o que hubo un error. Cada cambio de estado también se publica en Kafka. El Gateway WebSocket reenvía esos eventos hacia el navegador, lo que permite ver la transacción avanzar en tiempo real sin necesidad de recargar la página.

Los tópicos principales utilizados en Kafka son tres: txn.commands, donde se publican las solicitudes de transacción; txn.events, donde el orquestador emite los cambios de estado; y txn.dlq, que sirve como cola de mensajes que fallaron y no se pudieron procesar.

Para ejecutar el proyecto, primero se instalan las dependencias con npm install. Después se levanta Kafka utilizando Docker con docker compose up -d. Si es necesario, se pueden crear los tópicos con el script ensure-topics.ts. Luego se inicia el Gateway WebSocket con npm run ws:start, y por último se levanta el frontend con npm run dev. La aplicación se puede abrir en el navegador en http://localhost:3000.

El archivo .env.local debe indicar la dirección del WebSocket y la del broker Kafka. Un ejemplo básico es:
NEXT_PUBLIC_WS_URL=ws://127.0.0.1:8080/
KAFKA_BROKERS=127.0.0.1:9092
KAFKA_CLIENT_ID=nextjs-appbank
PORT=8080.

El propósito del proyecto es comprender cómo se coordinan procesos distribuidos usando el patrón Saga con orquestación, cómo se manejan actualizaciones de estado en tiempo real mediante WebSockets, y cómo Kafka permite desacoplar servicios y asegurar el flujo de mensajes. Es un prototipo académico, creado como práctica para la materia Programación Avanzada, y no está orientado a producción, sino a entender los conceptos de orquestación, mensajería y eventos en sistemas distribuidos.