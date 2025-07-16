// src/utils/logger.ts
export class TestLogger {
  private static instance: TestLogger;
  private testName: string = '';

  private constructor() {}

  static getInstance(): TestLogger {
    if (!TestLogger.instance) {
      TestLogger.instance = new TestLogger();
    }
    return TestLogger.instance;
  }

  setTestName(name: string): void {
    this.testName = name;
  }

  private formatMessage(level: string, message: string): string {
    const timestamp = new Date().toISOString();
    const testInfo = this.testName ? `[${this.testName}] ` : '';
    return `${timestamp} ${level} ${testInfo}${message}`;
  }

  info(message: string): void {
    console.log(this.formatMessage('ℹ️  INFO', message));
  }

  success(message: string): void {
    console.log(this.formatMessage('✅ SUCCESS', message));
  }

  warning(message: string): void {
    console.warn(this.formatMessage('⚠️  WARNING', message));
  }

  error(message: string): void {
    console.error(this.formatMessage('❌ ERROR', message));
  }

  debug(message: string): void {
    if (process.env.DEBUG) {
      console.log(this.formatMessage('🔍 DEBUG', message));
    }
  }

  step(message: string): void {
    console.log(this.formatMessage('🔄 STEP', message));
  }
}

// Export a singleton instance
export const logger = TestLogger.getInstance();