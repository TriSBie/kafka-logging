import type { Producer, Kafka } from 'kafkajs';
import type { Logger } from 'pino';

export interface KafkaLogMessage {
  readonly timestamp: string;
  readonly level: 'debug' | 'info' | 'warn' | 'error';
  readonly message: string;
  readonly service: string;
  // Correlation ID is used to track the request through the system
  readonly correlationId?: string;
  // Context is used to add additional context to the log message
  readonly context?: Record<string, unknown>;
}

/**
 * Lightweight producer wrapper dedicated to log messages.
 */
export class KafkaLogProducer {
  private readonly kafka: Kafka;
  private readonly producer: Producer;
  private readonly topic: string;
  private readonly logger: Logger;

  constructor(params: { kafka: Kafka; topic: string; logger: Logger }) {
    this.kafka = params.kafka;
    this.topic = params.topic;
    this.logger = params.logger;
    // create a producer with allowAutoTopicCreation: true - this will automatically create the topic if it doesn't exist
    this.producer = this.kafka.producer({ allowAutoTopicCreation: true });
  }

  /**
   * Connect producer if not connected.
   */
  async connect(): Promise<void> {
    await this.producer.connect();
  }

  /**
   * Send a log record to Kafka. Fire-and-forget semantics with internal retries.
   */
  async sendLog(entry: KafkaLogMessage): Promise<void> {
    try {
      await this.producer.send({
        topic: this.topic,
        messages: [
          {
            key: entry.correlationId ?? undefined,
            value: JSON.stringify(entry),
          },
        ],
      });
    } catch (err) {
      this.logger.warn({ err }, 'failed to produce log message');
    }
  }

  /**
   * Disconnect the producer.
   */
  async disconnect(): Promise<void> {
    await this.producer.disconnect();
  }
}


