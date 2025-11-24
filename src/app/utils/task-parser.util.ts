import { Task } from '../types';

export function parseTasks(text: string): Task[] {
  if (!text?.trim()) return [];

  // Irrelevant case
  if (text.trim() === 'Irrelevant Prompt') {
    return [];
  }

  // Split by 10 equal signs
  const blocks = text
    .split(/={10,}/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  const tasks: Task[] = [];

  blocks.forEach((block, index) => {
    const lines = block
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    let summary = '';
    const descLines: string[] = [];
    let mode: 'none' | 'summary' | 'description' = 'none';

    for (const line of lines) {
      // Section detection
      if (/^-+\s*summary[:]?$/i.test(line)) {
        mode = 'summary';
        continue;
      }
      if (/^-+\s*description[:]?$/i.test(line)) {
        mode = 'description';
        continue;
      }

      // Summary (first non-header line)
      if (mode === 'summary' && !summary) {
        summary = line.replace(/^-+\s*/, '').trim();
        continue;
      }

      // Description (keep bullet formatting)
      if (mode === 'description' && line.startsWith('-')) {
        descLines.push(line);
      }
    }

    tasks.push({
      taskNumber: index + 1,
      summary,
      description: descLines.join('\n'),
    });
  });

  return tasks;
}
