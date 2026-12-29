/** The shell's own CSS renders the loading logo without waiting for the app
 * stylesheet. Enable the preloaded stylesheet before React replaces the shell.
 * In development Vite injects CSS itself; there is no marked link. */
export function waitForEntryStylesheet(link: HTMLLinkElement | null): Promise<void> {
  if (!link) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      link.removeEventListener('load', finish);
      link.removeEventListener('error', fail);
    };
    const finish = () => {
      cleanup();
      link.media = 'all';
      resolve();
    };
    // Retry a failed transfer once with the existing edge cache bypass.
    // Keep a slow but still progressing download intact.
    const fail = () => {
      if (link.href && link.dataset.retrying !== 'true') {
        link.dataset.retrying = 'true';
        delete link.dataset.loadFailed;
        const retry = new URL(link.href);
        retry.searchParams.set('arvica-retry', '1');
        link.href = retry.href;
        return;
      }
      cleanup();
      reject(new Error('Application stylesheet unavailable'));
    };
    link.addEventListener('load', finish, { once: true });
    link.addEventListener('error', fail);
    // Same-origin CSS may already have finished while the JS was downloading.
    if (link.sheet) finish();
    else if (link.dataset?.loadFailed) fail();
  });
}
