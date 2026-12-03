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
