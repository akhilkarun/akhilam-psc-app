import { generateUuidV4 } from '../../../services/secureSessionStorage';

function validateNoteInput(title: string, body: string): string | null {
  const cleanTitle = title.trim();
  const cleanBody = body.trim();
  if (!cleanTitle || !cleanBody) return 'Please enter both a note title and content.';
  if (cleanTitle.length > 200) return 'Note title is too long.';
  return null;
}

describe('Personal note validation & Unicode handling', () => {
  it('rejects empty and whitespace-only inputs', () => {
    expect(validateNoteInput('', '')).not.toBeNull();
    expect(validateNoteInput('   ', 'Valid content')).not.toBeNull();
    expect(validateNoteInput('Valid title', '   \n  ')).not.toBeNull();
  });

  it('rejects overly long titles', () => {
    expect(validateNoteInput('A'.repeat(201), 'Body')).toBe('Note title is too long.');
  });

  it('accepts Malayalam UTF-8 and special characters', () => {
    expect(
      validateNoteInput(
        'കേരള നവോത്ഥാനം — Sree Narayana Guru (1856)',
        'ശ്രീനാരായണ ഗുരു: "ഒരു ജാതി, ഒരു മതം, ഒരു ദൈവം മനുഷ്യന്" & Article 14–32.',
      ),
    ).toBeNull();
  });

  it('generates valid v4 UUIDs for offline idempotency', () => {
    const id1 = generateUuidV4();
    const id2 = generateUuidV4();
    expect(id1).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    expect(id1).not.toBe(id2);
  });
});
