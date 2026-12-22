// Public SNC Labs projects. Every statement here is taken from the project's own README
// on its main branch; update both together. Used for the static project pages, the home
// page's crawlable project links, sitemap.xml and llms.txt.
export const SITE = 'https://snclabs.github.io';
export const ORG = 'https://github.com/snclabs';

export const projects = [
  {
    slug: 'ctxvault',
    name: 'CtxVault',
    title: 'CtxVault — context chunk store for LLM apps, addresses in your own database',
    version: '0.2.0',
    language: 'Go',
    license: 'Apache-2.0',
    tagline: 'Context chunk store with address mapping in the database you already run.',
    taglineKo: '컨텍스트를 조각으로 나눠 로컬에 저장하고, 주소만 쓰고 계신 DB에 매핑하는 저장소입니다.',
    description: 'CtxVault splits a context (a prompt, a document, a conversation log, any bytes) into chunks, keeps every chunk on local disk under its SHA-256 content address, and writes only the addresses to your database: Oracle, PostgreSQL, MySQL, MariaDB, SQL Server, SQLite, Redis, MongoDB, Cassandra, DynamoDB, Elasticsearch and more. Clients talk to it over HTTP or HTTPS.',
    descriptionKo: 'CtxVault는 프롬프트, 문서, 대화 기록 같은 컨텍스트를 조각으로 나누어 각 조각을 내용 주소(SHA-256)로 로컬 디스크에 저장하고, DB에는 주소만 기록합니다. Oracle, PostgreSQL, MySQL, MariaDB, SQL Server, SQLite, Redis, MongoDB, Cassandra, DynamoDB, Elasticsearch 등을 지원합니다.',
    keywords: ['LLM context storage', 'content-addressed storage', 'prompt storage', 'RAG document store', 'agent memory', 'Oracle', 'PostgreSQL', 'MongoDB', 'Redis', 'Go'],
    features: [
      'A database row holds a 56-character address, not kilobytes of text, so large contexts do not bloat tables, replication or backups.',
      'Identical chunks are stored once: the address is the SHA-256 of the bytes.',
      'Every read is verified against its address; a damaged file is reported, never served.',
      'Tables, collections, indexes and keys are named for each database and created when missing.',
      'Multi-node: nodes fetch missing chunks from each other by address and verify them.',
      'Docker, Compose, Helm, systemd, launchd and Windows service setups are included.',
    ],
    uses: [
      'LLM applications that keep long prompts, system instructions or tool output',
      'Conversation and agent memory',
      'RAG document stores (one chunk per paragraph)',
      'Teams with a mandated database such as Oracle or SQL Server',
    ],
    notFor: 'It is a storage layer: it does not embed, rank or search text by meaning.',
    quickstart: 'sh scripts/build.sh\ndist/host/ctxvault init --dir ./vault\ndist/host/ctxvault serve --config ./vault/ctxvault.yaml',
    docs: [
      ['API', 'docs/api.md'], ['Configuration', 'docs/configuration.md'], ['Databases', 'docs/databases.md'],
      ['Drivers', 'docs/drivers.md'], ['Operations', 'docs/operations.md'], ['Changelog', 'CHANGELOG.md'],
    ],
  },
  {
    slug: 'script-mesh',
    name: 'ScriptMesh',
    title: 'ScriptMesh — MCP server that replays the script pipelines your AI runs',
    version: '0.2.0',
    language: 'Go',
    license: 'Apache-2.0',
    tagline: 'A map of the script pipelines your AI runs, so the AI does not have to plan the same work twice.',
    taglineKo: 'AI가 실행하는 스크립트 파이프라인의 지도. 같은 일을 AI가 두 번 계획하지 않게 합니다.',
    description: 'ScriptMesh records which shell scripts an AI ran for which request, keeps them as a graph of pipelines with a branch for each outcome, and from then on runs the part of a request the graph knows by itself. The AI is only needed where the graph ends. It connects to AI agents as an MCP server.',
    descriptionKo: 'ScriptMesh는 어떤 요청에 어떤 셸 스크립트가 실행됐는지 기록해서 결과별 분기를 가진 파이프라인 그래프로 저장하고, 그 뒤로는 그래프가 아는 구간을 AI 없이 직접 실행합니다. AI는 새 요청이나 새 상황에서만 필요합니다. MCP 서버로 AI 에이전트에 연결합니다.',
    keywords: ['MCP server', 'AI agent', 'script pipeline', 'token saving', 'workflow replay', 'shell automation', 'Go'],
    features: [
      'Known steps of a request are replayed without the AI; new situations are handed back to the AI and learned.',
      'Failures are told apart by more than the exit code, so a repair learned for one failure is not replayed for another.',
      'A step runs without the AI only after it was seen promote_after times (2 by default).',
      'Destructive-looking scripts (rm -rf, git push --force, DROP TABLE, kubectl delete) never run without an explicit go-ahead.',
      'Secrets are cut out of step outputs before they are returned or stored.',
      'Standard library only, no dependencies; builds for Linux, macOS and Windows.',
    ],
    uses: [
      'AI coding agents that repeat the same build, test or deploy steps',
      'Reducing the tokens spent re-planning known work',
      'Seeing the pipelines an AI runs as a Mermaid diagram',
    ],
    notFor: 'ScriptMesh runs scripts with the rights of the user who started it. It is not a sandbox.',
    quickstart: 'scriptmesh run "make a report"\nscriptmesh exec <run-id> -- "echo data > report.txt"\nscriptmesh finish <run-id>\nscriptmesh explain "make a report"',
    docs: [['How it works', 'docs/how-it-works.md'], ['MCP tools', 'docs/mcp.md'], ['Changelog', 'CHANGELOG.md']],
  },
  {
    slug: 'splice-cache',
    name: 'SpliceCache',
    title: 'SpliceCache — dependency-aware semantic cache server for AI inference',
    version: '0.1.0',
    language: 'Go',
    license: 'Apache-2.0',
    tagline: 'Compute once. Reuse the parts. A dependency-aware semantic cache server for AI inference.',
    taglineKo: '한 번 계산하고, 부분을 다시 씁니다. AI 추론을 위한 의존성 인식 시맨틱 캐시 서버입니다.',
    description: 'SpliceCache is a standalone cache server that breaks questions into reusable tasks, validates shared conditions, and computes only what changed. A later question that needs some of the same results reuses them, and a change to one source row removes only the results that read that row.',
    descriptionKo: 'SpliceCache는 질문을 재사용할 수 있는 작업으로 나누고, 공유되는 조건을 검증한 뒤, 바뀐 부분만 계산하는 독립 실행형 캐시 서버입니다. 원본 데이터의 행 하나가 바뀌면 그 행을 읽은 결과만 제거합니다.',
    keywords: ['semantic cache', 'LLM cache', 'AI inference cache', 'partial result reuse', 'cache invalidation', 'RESP', 'Go'],
    features: [
      'Written in Go with the standard library only: no third-party modules.',
      'Two static binaries, splicecache-server and splicecache-cli, for Linux, macOS and Windows on amd64 and arm64.',
      'HTTP JSON API (port 7410), optional RESP2 listener (7411) and a diagnostics listener (7412).',
      'Row-level invalidation: a change to one source row removes only the results that read it.',
      'Isolation between tenants, access groups and namespaces.',
      'Demo mode runs in memory with no configuration; standard mode persists to a store server.',
    ],
    uses: [
      'Cost and quote assistants over prices per region, product and plan',
      'Spend and usage Q&A over rate cards and contracts',
      'Comparing documents such as incident reports, policies and contracts',
      'Read-only tool calls in AI agents',
    ],
    notFor: 'Not the right tool for one-off or creative generation where no part repeats, for actions with side effects, or as a general-purpose key-value store.',
    quickstart: 'sh scripts/build.sh\nexport PATH="$PWD/dist/linux-amd64:$PATH"\nsplicecache-server --mode demo',
    docs: [
      ['Architecture', 'docs/architecture.md'], ['Operations', 'docs/operations'], ['Acceptance record', 'docs/evidence/acceptance.md'],
      ['Roadmap', 'ROADMAP.md'], ['Changelog', 'CHANGELOG.md'],
    ],
  },
];

export const pageUrl = (project) => `${SITE}/${project.slug}/`;
export const repoUrl = (project) => `${ORG}/${project.slug}`;
