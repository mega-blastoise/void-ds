// @void-ds/mcp: the Void DS MCP server as a library (SPEC-AGENTIC §6).
//
//   import { serveStdio } from '@void-ds/mcp';
//   await serveStdio();                               // or serveHttp('127.0.0.1:7431')
//
//   import { createVoidMcpServer } from '@void-ds/mcp';
//   const reply = await createVoidMcpServer().dispatch(jsonRpcMessage);
//
// The protocol layer is hand-rolled (src/rpc): MCP is JSON-RPC 2.0 plus a
// handful of methods, and this server needs no more than those.
export { createVoidMcpServer, overviewText, componentText, ruleText, SECTIONS, type VoidMcpOptions } from './server';
export { McpServer, ResourceTemplate, PROTOCOL_VERSIONS, type ToolResult, type ToolAnnotations, type ResourceItem, type ResourceContents, type PromptResult, type ServerInfo } from './rpc/mcp';
export { ErrorCode, RpcError, type JsonRpcId, type JsonRpcRequest, type JsonRpcResponse, type JsonRpcError } from './rpc/jsonrpc';
export { listenStdio } from './rpc/stdio';
export { serveHttp, handleHttp, parseListen } from './http';
export { serveStdio, main } from './main';
export { search, words, type Hit, type Kind } from './search';
export { compareVersions, migrationsBetween } from './semver';
export { DATA, type Rule as KnowledgeRule, type PrevFragment } from './data';
export { AgentLog, AGENT_LOG_DEFAULT, FIELDS as AGENT_LOG_FIELDS, gapOf, voidImports, WEAK_COVERAGE, WEAK_SCORE, type AgentLogEvent } from './agent-log';
export { choose, chooseReport } from './choose';
export { paginate, PAGE_CHARS } from './page';
