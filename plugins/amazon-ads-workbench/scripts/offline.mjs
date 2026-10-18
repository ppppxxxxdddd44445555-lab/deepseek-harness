export function makeOfflinePreview(html, theme, runtime, client) {
  const inline = source => source.replaceAll('</script', '<\\/script');
  return html.replace('<link rel="stylesheet" href="/host-theme.css">', () => '<style>' + theme + '</style>')
    .replace('<script src="/runtime.js"></script>', () => '<script>window.__dshAdsOffline=true;</script><script>' + inline(runtime) + '</script>')
    .replace('<script src="/client.js"></script>', () => '<script>' + inline(client) + '</script>');
}
