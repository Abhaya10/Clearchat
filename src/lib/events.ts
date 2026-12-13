import type { AppCondition, PermittedEventType, ResearcherEvent } from '../types';

const FORBIDDEN_METADATA_KEYS = new Set([
  'message',
  'text',
  'rawText',
  'rawMessage',
  'content',
  'prompt',
  'draft',
  'detectedText',
  'term',
]);

/**
 * Sanitizes event metadata so raw chat message text or user strings
 * are never recorded in researcher event logs.
 */
export function sanitizeEventMetadata(
  metadata: Record<string, string | number | boolean>
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (FORBIDDEN_METADATA_KEYS.has(key)) {
      continue;
    }
    if (typeof value === 'string' && value.length > 80) {
      clean[key] = value.slice(0, 80);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export function createResearcherEvent(params: {
  participantId: string;
  condition: AppCondition;
  taskId: string | null;
  eventType: PermittedEventType;
  metadata?: Record<string, string | number | boolean>;
}): ResearcherEvent {
  return {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    participantId: params.participantId.trim() || 'UNASSIGNED',
    condition: params.condition,
    taskId: params.taskId,
    eventType: params.eventType,
    metadata: sanitizeEventMetadata(params.metadata ?? {}),
  };
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function eventsToCsv(events: ResearcherEvent[]): string {
  const headers = ['id', 'timestamp', 'participantId', 'condition', 'taskId', 'eventType', 'metadata'];
  const rows = events.map((evt) =>
    [
      escapeCsvCell(evt.id),
      escapeCsvCell(evt.timestamp),
      escapeCsvCell(evt.participantId),
      escapeCsvCell(evt.condition),
      escapeCsvCell(evt.taskId ?? ''),
      escapeCsvCell(evt.eventType),
      escapeCsvCell(JSON.stringify(evt.metadata)),
    ].join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function eventsToJson(events: ResearcherEvent[]): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      note: 'ClearChat researcher event log — excludes raw chat message content.',
      count: events.length,
      events,
    },
    null,
    2
  );
}
