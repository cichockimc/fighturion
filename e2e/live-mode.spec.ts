import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { expect, test } from '@playwright/test';
import pkg from '../package.json' with { type: 'json' };
import { formatVersion } from '../src/version';

// Runs page.spec.ts the way the smoke job does, against a local stand-in for GitHub Pages
// whose cache still holds the old build: the bare URL returns the old page, a URL with a
// query string returns the new one.

const BASE = '/fighturion/';
const OLD_COMMIT = 'a'.repeat(40);
const NEW_COMMIT = 'b'.repeat(40);
const TYPES: Record<string, string> = { '.css': 'text/css', '.svg': 'image/svg+xml' };

type Spec = { title: string; ok: boolean };
type Suite = { specs?: Spec[]; suites?: Suite[] };

async function build(commit: string, { broken = false } = {}): Promise<string> {
  const html = await readFile('dist/index.html', 'utf8');
  const page = html.replace(
    /(data-testid="version">)[^<]*/,
    `$1${formatVersion(pkg.version, commit)}`,
  );
  return broken
    ? page.replace('</head>', '<style>main { min-width: 800px; }</style></head>')
    : page;
}

/** Returns the titles of the page tests that passed and failed. */
async function runPageTests(
  site: { oldPage: string; newPage: string; staleReplies?: number },
  outputDir: string,
) {
  let staleReplies = site.staleReplies ?? 0;
  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    if (url.pathname === BASE) {
      const stale = !url.search || staleReplies-- > 0;
      response.setHeader('content-type', 'text/html');
      response.end(stale ? site.oldPage : site.newPage);
      return;
    }
    try {
      const body = await readFile(join('dist', url.pathname.replace(BASE, '')));
      response.setHeader('content-type', TYPES[extname(url.pathname)] ?? 'text/plain');
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const { port } = server.address() as AddressInfo;
    const report = await new Promise<string>((resolve) => {
      execFile(
        process.execPath,
        ['node_modules/@playwright/test/cli.js', 'test', 'e2e/page.spec.ts', '--reporter=json', `--output=${outputDir}`],
        {
          env: { ...process.env, BASE_URL: `http://127.0.0.1:${port}${BASE}`, GITHUB_SHA: NEW_COMMIT },
          maxBuffer: 32 * 1024 * 1024,
        },
        (_error, stdout) => resolve(stdout), // a failing run is an expected result here
      );
    });
    const flatten = (suite: Suite): Spec[] => [
      ...(suite.specs ?? []),
      ...(suite.suites ?? []).flatMap(flatten),
    ];
    const specs = flatten(JSON.parse(report) as Suite);
    const titles = (ok: boolean) =>
      [...new Set(specs.filter((spec) => spec.ok === ok).map((spec) => spec.title))].sort();
    return { passed: titles(true), failed: titles(false) };
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

test('a broken new build fails even while the old page is still cached', async ({}, testInfo) => {
  const result = await runPageTests(
    { oldPage: await build(OLD_COMMIT), newPage: await build(NEW_COMMIT, { broken: true }) },
    testInfo.outputPath('page-tests'),
  );
  expect(result.failed).toContain('does not scroll sideways');
  expect(result.passed).toContain('shows the version that was built');
});

test('a good new build passes while a broken old page is still cached', async ({}, testInfo) => {
  const result = await runPageTests(
    {
      oldPage: await build(OLD_COMMIT, { broken: true }),
      newPage: await build(NEW_COMMIT),
      staleReplies: 2, // Pages has not switched over yet
    },
    testInfo.outputPath('page-tests'),
  );
  expect(result.failed).toEqual([]);
  expect(result.passed).toContain('does not scroll sideways');
});
