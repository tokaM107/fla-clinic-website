import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Pool, type QueryResultRow } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly pool = new Pool({
    database: process.env.PGDATABASE ?? 'fla_clinic',
    connectionTimeoutMillis: 5000,
  });

  async onModuleInit() {
    this.pool.on('error', () =>
      this.logger.error('Idle PostgreSQL connection lost'),
    );
    await this.pool.query('SELECT 1');
    this.logger.log('PostgreSQL connected');
  }

  async query<T extends QueryResultRow>(sql: string, values: unknown[] = []) {
    const result = await this.pool.query<T>(sql, values);
    return result.rows;
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
