import '@testing-library/jest-dom/vitest';
import { beforeEach } from 'vitest';
import { clearAll } from '../lib/storage';

beforeEach(() => {
  clearAll();
});
