import { describe, expect, it } from 'vitest';
import { generateSimulatedReply } from '../lib/assistant/simulated';
import { createResearcherEvent, eventsToCsv, eventsToJson } from '../lib/events';
import {
  clearAll,
  listClearChatKeys,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from '../lib/storage';

describe('Storage namespace and clearAll()', () => {
  it('uses clearchat: namespace and removes only ClearChat keys on clearAll()', () => {
    window.localStorage.setItem('unrelated_app_key', 'keep-me');
    writeStorage(STORAGE_KEYS.userTerms, ['Project Aurora']);

    expect(listClearChatKeys()).toContain(STORAGE_KEYS.userTerms);
    expect(readStorage<string[]>(STORAGE_KEYS.userTerms, [])).toEqual(['Project Aurora']);

    const removedCount = clearAll();
    expect(removedCount).toBeGreaterThanOrEqual(1);
    expect(listClearChatKeys()).toEqual([]);
    expect(window.localStorage.getItem('unrelated_app_key')).toBe('keep-me');
  });
});

describe('Researcher event sanitization', () => {
  it('strips forbidden raw-message keys from metadata', () => {
    const evt = createResearcherEvent({
      participantId: 'P07',
      condition: 'clearchat',
      taskId: 'T1',
      eventType: 'message_sent',
      metadata: {
        flagCount: 3,
        categories: 'Identity|Contact',
        message: 'SECRET RAW TEXT SHOULD NEVER APPEAR',
        rawMessage: 'SECRET RAW TEXT',
        content: 'SECRET RAW TEXT',
      },
    });

    const json = eventsToJson([evt]);
    const csv = eventsToCsv([evt]);

    expect(json).not.toContain('SECRET RAW TEXT');
    expect(csv).not.toContain('SECRET RAW TEXT');
    expect(evt.metadata.flagCount).toBe(3);
  });
});

describe('Simulated assistant', () => {
  it('preserves placeholders in simulated appointment and complaint replies', () => {
    const reply1 = generateSimulatedReply(
      'Can you help me prepare questions for my appointment? Phone [PHONE_UK].'
    );
    expect(reply1).toContain('[PHONE_UK]');

    const reply2 = generateSimulatedReply(
      'Please draft a complaint letter to my bank for card [CARD].'
    );
    expect(reply2).toContain('[CARD]');
  });
});
