/** Generated from plugins/builtin-web.json by pnpm run sync:builtins. */
export const BUILTIN_WEB_BUNDLES = [
  '@deepseek-ai/dsh-base',
  '@deepseek-ai/dsh-web-app',
  '@local/dsh-market-analysis',
  '@local/dsh-amazon-ads-workbench',
  '@local/dsh-erp',
  '@oldaai/dsh-content-studio',
  '@local/dsh-platform-workbench',
  '@orld/dsh-agent-team',
  '@nanmicoder/dsh-agent-teams',
  '@orld/dsh-automation',
  '@local/dsh-case-center',
  'ecommerce-agent-router',
  '@local/dsh-free-research',
  '@local/dsh-listing-agent',
  '@orld/dsh-mcp-manager',
  '@local/dsh-global-instructions',
  '@local/dsh-project-center',
  '@local/dsh-skill-manager',
  '@local/dsh-selection-agent',
  '@local/dsh-prompt-optimizer',
  '@deepseek-ai/dsh-experimental-auto-review',
  '@deepseek-ai/dsh-experimental-agent-team-profile',
  '@deepseek-ai/dsh-experimental-tool-worktree',
  '@deepseek-ai/dsh-experimental-terminal-bundle',
  '@deepseek-ai/dsh-experimental-cot-translation-bundle',
  '@deepseek-ai/dsh-experimental-session-search',
  '@olda/dsh-creator-workbench',
  '@local/dsh-olda-business-skills',
  '@olda/dsh-mail',
] as const

/** Business package versions supplied by this application installation. */
export const BUILTIN_WEB_PACKAGES = [
  {
    name: '@local/dsh-amazon-ads-workbench',
    version: '0.2.0-olda.5+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-case-center',
    version: '0.1.1-olda.3+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-erp',
    version: '1.0.1-olda.6+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-free-research',
    version: '0.1.0+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-global-instructions',
    version: '0.2.0-olda.1+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-listing-agent',
    version: '0.2.9+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-market-analysis',
    version: '0.4.12+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-platform-workbench',
    version: '0.1.5-olda.beta.1',
  },
  {
    name: '@local/dsh-project-center',
    version: '0.1.3-olda.2+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-prompt-optimizer',
    version: '1.0.0-olda.1.native.1+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-selection-agent',
    version: '1.1.8+dsh.0.3.0-beta.1',
  },
  {
    name: '@local/dsh-skill-manager',
    version: '1.0.0-olda.2+dsh.0.3.0-beta.1',
  },
  {
    name: '@nanmicoder/dsh-agent-teams',
    version: '0.1.23-olda.native.1+dsh.0.3.0-beta.1',
  },
  {
    name: '@oldaai/dsh-content-studio',
    version: '0.1.4-olda.28.native.1+dsh.0.3.0-beta.1',
  },
  {
    name: '@orld/dsh-agent-team',
    version: '1.0.0-olda.2+dsh.0.3.0-beta.1',
  },
  {
    name: '@orld/dsh-automation',
    version: '1.0.0-olda.2+dsh.0.3.0-beta.1',
  },
  {
    name: '@orld/dsh-mcp-manager',
    version: '1.1.1-olda.1+dsh.0.3.0-beta.1',
  },
  {
    name: 'ecommerce-agent-router',
    version: '0.4.2+dsh.0.3.0-beta.1',
  },
  {
    name: '@olda/dsh-creator-workbench',
    version: '1.2.1-olda.9.beta.1',
  },
  {
    name: '@local/dsh-olda-business-skills',
    version: '0.1.7-olda.beta.1',
  },
  {
    name: '@olda/dsh-mail',
    version: '0.2.3-olda.6+dsh.0.3.0-beta.1',
  },
] as const

/** Initial data folders for a newly created Web profile; existing patches are retained. */
export const BUILTIN_WEB_PROFILE_DEFAULTS = [
  {
    id: 'local-project-center',
    config: {
      projectsRoot: '$DSH_HOME/oldaai-data/projects',
      maxFileMb: 20,
    },
    packageName: '@local/dsh-project-center',
  },
  {
    id: 'ecommerce-agent-router',
    config: {
      enabled: true,
      labelModel: 'qwen3.5:9b-q4_K_M',
      ollamaBaseUrl: 'http://127.0.0.1:11434',
      stateDirectory: '$DSH_HOME/oldaai-data/agent-router',
    },
    packageName: 'ecommerce-agent-router',
  },
  {
    id: '@oldaai/dsh-content-studio',
    packageName: '@oldaai/dsh-content-studio',
    config: {
      dataDir: '$DSH_HOME/oldaai-data',
    },
  },
] as const
