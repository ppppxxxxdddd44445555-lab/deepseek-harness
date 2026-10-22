/** Resolve a display provider without assigning a business purpose to an account.
 * @param {object} account - Saved account returned by the mail owner.
 * @returns {string} Provider label for navigation.
 */
export function accountProvider(account) {
  const domain = account.email.split('@').at(-1).toLowerCase();
  if (account.oauthProvider === 'microsoft' || ['outlook.com','hotmail.com','live.com','msn.com'].includes(domain)) return 'Outlook';
  if (account.oauthProvider === 'google' || ['gmail.com','googlemail.com'].includes(domain)) return 'Gmail';
  if (['qq.com','foxmail.com'].includes(domain)) return 'QQ';
  if (['163.com','126.com','yeah.net'].includes(domain)) return '163';
  return domain;
}
/** Group accounts for display while preserving every account and its within-provider order.
 * @param {object[]} accounts - Independent saved accounts.
 * @returns {object[]} Provider groups, with Outlook and Gmail first.
 */
export function groupMailAccounts(accounts) {
  const groups = new Map();
  for (const account of accounts) {
    const provider = accountProvider(account);
    if (!groups.has(provider)) groups.set(provider, {provider, accounts: []});
    groups.get(provider).accounts.push(account);
  }
  const priority = provider => provider === 'Outlook' ? 0 : provider === 'Gmail' ? 1 : 2;
  return [...groups.values()].sort((a,b) => priority(a.provider)-priority(b.provider));
}
/** Include the address so two accounts with the same display name remain distinguishable.
 * @param {object} account - Saved mail account.
 * @returns {string} Visible account identity.
 */
export function accountIdentity(account) { return accountProvider(account) + ' · ' + (account.name || account.email); }
/** Choose the explicitly selected active account, or the first available account.
 * @param {object[]} accounts - Active accounts available to the composer.
 * @param {string|undefined} selected - Account selected in navigation.
 * @returns {string} Sending account id.
 */
export function preferredComposeAccount(accounts, selected) { return (accounts.find(account => account.id === selected) || accounts[0]).id; }
