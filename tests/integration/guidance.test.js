const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../..');

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

describe('Cross-agent development guidance', () => {
  const adapters = [
    '.cursor/rules/sdd-workflow.mdc',
    '.cursor/rules/test-first.mdc',
    '.cursor/rules/small-prs.mdc',
    '.cursor/skills/sync-repo/SKILL.md',
    '.agents/skills/sync-repo/SKILL.md',
  ];

  test('canonical and portable guidance entry points exist', () => {
    expect(exists('CONVENTIONS.md')).toBe(true);
    expect(exists('AGENTS.md')).toBe(true);
    expect(exists('workflows/sync-repo.md')).toBe(true);

    const conventions = read('CONVENTIONS.md');
    const agents = read('AGENTS.md');

    expect(conventions).toMatch(/SDD Workflow for Agents/);
    expect(agents).toMatch(/\(CONVENTIONS\.md\)/);
    expect(agents).toMatch(/specs\//);
    expect(agents).toMatch(/tech-plans\//);
    expect(agents).toMatch(/tests\//);
    expect(agents).toMatch(/workflows\//);
  });

  test('supported adapters identify the canonical policy and preserve core expectations', () => {
    for (const adapter of adapters) {
      const content = read(adapter);

      expect(content).toMatch(/CONVENTIONS\.md/);
      expect(content).toMatch(/approval|Active|explicit/i);
      expect(content).toMatch(/test|validation/i);
      expect(content).toMatch(/focused|small|reviewable/i);
    }

    expect(read('.cursor/rules/sdd-workflow.mdc')).toMatch(/AGENTS\.md/);
    expect(read('.cursor/skills/sync-repo/SKILL.md')).toMatch(/workflows\/sync-repo\.md/);
    expect(read('.agents/skills/sync-repo/SKILL.md')).toMatch(/workflows\/sync-repo\.md/);
  });

  test('the shared workflow requires explicit intent and documents safe execution', () => {
    const workflow = read('workflows/sync-repo.md');
    const skill = read('.cursor/skills/sync-repo/SKILL.md');
    const script = read('.cursor/skills/sync-repo/scripts/sync-repo.sh');

    expect(workflow).toMatch(/explicit(?:ly)? (?:request|invoke|intent)/i);
    expect(workflow).toMatch(/dirty|clean.*working tree/i);
    expect(workflow).toMatch(/fetch.*prune/i);
    expect(workflow).toMatch(/switch|checkout/i);
    expect(workflow).toMatch(/pull/i);
    expect(workflow).toMatch(/git branch -d/);
    expect(workflow).toMatch(/main|master/);
    expect(workflow).toMatch(/force|`-D`/i);
    expect(workflow).toMatch(/current branch/i);
    expect(workflow).toMatch(/deleted branches|skipped branches|remaining branches/i);

    expect(skill).toMatch(/disable-model-invocation:\s*true/);
    expect(skill).toMatch(/Do not auto-invoke/i);
    expect(script).toMatch(/git fetch --prune origin/);
    expect(script).toMatch(/git branch -d/);
    expect(script).toMatch(/working tree has uncommitted changes/);
    expect(script).toMatch(/protected branch|current branch/i);
  });
});
