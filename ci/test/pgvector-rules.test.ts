import { expect, test } from 'bun:test';

test('pgvector integration runs on relevant default-branch pushes and remains manual on MRs', async () => {
  const config = Bun.YAML.parse(
    await Bun.file('.gitlab-ci.yml').text(),
  ) as Record<
    string,
    {
      rules: Array<{
        if: string;
        changes?: string[];
        when?: string;
        allow_failure?: boolean;
      }>;
    }
  >;
  const rules = config['pgvector-objects-integration'].rules;
  const push = rules.find(
    (rule) =>
      rule.if ===
      '$CI_PIPELINE_SOURCE == "push" && $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH',
  );
  expect(push?.changes).toEqual(
    expect.arrayContaining([
      'compose.yaml',
      '.gitlab-ci.yml',
      'packages/db/**/*',
      'apps/api/test/retrieval.integration.test.ts',
    ]),
  );
  expect(
    rules.find(
      (rule) => rule.if === '$CI_PIPELINE_SOURCE == "merge_request_event"',
    ),
  ).toMatchObject({ when: 'manual', allow_failure: true });
  expect(
    rules.some((rule) => rule.if === '$CI_PIPELINE_SOURCE == "schedule"'),
  ).toBe(true);
});

type Service = {
  name: string;
  alias?: string;
  variables?: Record<string, string>;
};

async function pgvectorService(): Promise<Service> {
  const config = Bun.YAML.parse(
    await Bun.file('.gitlab-ci.yml').text(),
  ) as Record<string, { services?: Service[] }>;
  const service = config['pgvector-objects-integration'].services?.find(
    (candidate) => candidate.alias === 'pgvector',
  );
  if (!service)
    throw new Error('pgvector-objects-integration has no pgvector service');
  return service;
}

// Issue #19: the runner pool starts every container as uid 1000, and the image's
// /var/lib/postgresql is owned by uid 999 with mode 755, so the default PGDATA
// cannot be created and the service exits 1 before it logs anything.
test('pgvector service keeps PGDATA where a non-root uid can create it', async () => {
  const pgdata = (await pgvectorService()).variables?.PGDATA;
  expect(pgdata).toBeString();
  expect(pgdata?.startsWith('/tmp/')).toBe(true);
});

test('pgvector service image matches the Compose image', async () => {
  const compose = Bun.YAML.parse(await Bun.file('compose.yaml').text()) as {
    services: Record<string, { image: string }>;
  };
  const composeImage = compose.services['postgres-pgvector'].image;
  expect(
    (await pgvectorService()).name.endsWith(`/dockerhub-proxy/${composeImage}`),
  ).toBe(true);
});
