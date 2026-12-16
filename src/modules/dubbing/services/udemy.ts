import { browser } from 'wxt/browser';

/** Reads the signed-in user's token. It is sent with the request and never stored. */
export async function readUdemyToken(pageUrl: string): Promise<string | undefined> {
  const cookie = await browser.cookies.get({ url: pageUrl, name: 'access_token' });
  return cookie?.value.replace(/^"|"$/g, '') || undefined;
}
