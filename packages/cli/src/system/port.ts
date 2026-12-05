import { CliError } from '../errors.js';

export function developmentPort(value: string | number): number {
  const port = Number(value);
  if (!/^\d+$/.test(String(value)) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new CliError('--port must be an integer between 1 and 65535.');
  }
  return port;
}
