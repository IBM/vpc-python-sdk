import semanticRelease, { getLogger, resolveConfig, resolveEnvCi } from '@semantic-release/core';

const { env, stdout, stderr } = process;
const cwd = process.cwd();
const noCi = process.argv.includes('--no-ci');
const envCi = resolveEnvCi({ cwd, env });
const logger = getLogger({ stdout, stderr });

if (envCi.isCi && envCi.isPr && !noCi) {
  logger.log('Pull request build: skipping release.');
  process.exit(0);
}

// core has no CI guards of its own, so only publish from CI or with --no-ci
const dryRun = process.argv.includes('--dry-run') || (!envCi.isCi && !noCi);
if (dryRun) logger.warn('Running in dry-run mode.');

const context = { cwd, env, envCi, logger, stdout, stderr };
const { options, plugins } = await resolveConfig(context, { dryRun }, { buildPlugins: true });
const result = await semanticRelease({ context: { ...context, options }, plugins });

if (!result) logger.log('No release published.');
