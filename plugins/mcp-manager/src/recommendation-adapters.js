// Each adapter returns a standard MCP config object. Future API wrappers belong
// in a separate module or MCP process, never in the browser or in evaluated JSON.
export const recommendationAdapters = new Map();
export const recommendationTemplates = new Map([
  ['sellersprite-http', values => ({ url: 'https://mcp.sellersprite.com/mcp', headers: { 'secret-key': values.apiKey } })],
  ['zhenghe-http', values => ({ url: 'https://mcp.zhenghedata.com/mcp', headers: { Authorization: `Bearer ${values.apiKey}` } })],
  ['similarweb-http', values => ({ url: 'https://mcp.similarweb.com', headers: { 'api-key': values.apiKey } })],
  ['google-trends-http', values => ({ url: 'https://mcp.serpapi.com/mcp', headers: { Authorization: `Bearer ${values.apiKey}` } })],
  ['http-bearer', (values) => ({
    url: values.url,
    headers: values.token ? { Authorization: `Bearer ${values.token}` } : {},
  })],
  ['sif-http', values => ({
    url: 'https://mcp.sif.com/mcp', headers: { 'secret-key': values.apiKey },
  })],
  ['fastmoss-http', values => ({
    url: 'https://mcp.fastmoss.com/mcp', headers: { Authorization: `Bearer ${values.apiKey}` },
  })],
  ['feishu-stdio', values => ({
    command: 'npx', args: ['-y', '@larksuiteoapi/lark-mcp', 'mcp', '--token-mode', 'tenant_access_token'],
    env: { APP_ID: values.appId, APP_SECRET: values.appSecret },
  })],
  ['dingtalk-stdio', values => ({
    command: 'npx', args: ['-y', 'dingtalk-mcp@latest'],
    env: {
      DINGTALK_Client_ID: values.clientId, DINGTALK_Client_Secret: values.clientSecret,
      ACTIVE_PROFILES: values.profiles?.trim() || 'dingtalk-contacts,dingtalk-calendar',
      ...(values.robotCode?.trim() ? { ROBOT_CODE: values.robotCode.trim() } : {}),
    },
  })],
  ['wecom-bot-stdio', values => ({
    command: 'npx', args: ['-y', '@futuretea/wecom-bot-mcp-server@latest'],
    env: { WECOM_MCP_WECOM_BOT_KEY: values.botKey },
  })],
]);
