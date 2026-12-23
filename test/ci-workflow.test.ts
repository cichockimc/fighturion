import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

type Job = {
  needs?: string | string[];
  permissions?: Record<string, string>;
  concurrency?: unknown;
};
type Workflow = {
  concurrency?: { group: string; 'cancel-in-progress'?: unknown; queue?: string };
  permissions: Record<string, string>;
  jobs: Record<string, Job>;
};

const workflow = parse(readFileSync('.github/workflows/ci.yml', 'utf8')) as Workflow;

/** The lock a whole run holds. Undefined when runs are free to overlap. */
function runLock(ref: string): string | undefined {
  const context: Record<string, string> = { 'github.workflow': 'CI', 'github.ref': ref };
  return workflow.concurrency?.group.replace(/\$\{\{\s*(.+?)\s*\}\}/g, (_, name: string) => {
    const value = context[name];
    if (value === undefined) throw new Error(`This test cannot evaluate "${name}"`);
    return value;
  });
}

describe('CI workflow', () => {
  it('holds one lock from the tests to the live check on main', () => {
    expect(runLock('refs/heads/main')).toBeDefined();
    expect(workflow.jobs.deploy?.needs).toBe('test');
    expect(workflow.jobs.smoke?.needs).toBe('deploy');
  });

  it('never cancels a run, waiting or in progress', () => {
    expect(workflow.concurrency?.['cancel-in-progress'] ?? false).toBe(false);
    expect(workflow.concurrency?.queue).toBe('max');
  });

  it('has no second lock on a job that could drop a waiting deployment', () => {
    const locked = Object.keys(workflow.jobs).filter((id) => workflow.jobs[id]?.concurrency);
    expect(locked).toEqual([]);
  });

  it('lets separate pull requests run side by side', () => {
    const locks = ['refs/pull/1/merge', 'refs/pull/2/merge', 'refs/heads/main'].map(runLock);
    expect(new Set(locks).size).toBe(3);
  });

  it('gives write access to the deploy job only', () => {
    expect(workflow.permissions).toEqual({ contents: 'read' });
    expect(workflow.jobs.deploy?.permissions).toEqual({ pages: 'write', 'id-token': 'write' });
    expect(workflow.jobs.test?.permissions).toBeUndefined();
    expect(workflow.jobs.smoke?.permissions).toBeUndefined();
  });
});
