const SALESFORCE_DOMAINS = [
  'salesforce.com',
  'force.com',
  'visualforce.com',
];

// --- Listen for login message from sidebar ---
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'login') {
    initiateSalesforceLogin().then(success => {
      sendResponse({success: success});
    });
    return true; // Indicates that the response is sent asynchronously
  }
});

async function initiateSalesforceLogin() {
  // IMPORTANT: Replace with your actual Salesforce Connected App details
  const CLIENT_ID = 'YOUR_SALESFORCE_CLIENT_ID';
  const SALESFORCE_HOST = 'https://login.salesforce.com'; // or your custom My Domain URL

  const redirectUri = chrome.identity.getRedirectURL(); // e.g., https://<extension-id>.chromiumapp.org/
  const authUrl = new URL(`${SALESFORCE_HOST}/services/oauth2/authorize`);
  authUrl.searchParams.append('client_id', CLIENT_ID);
  authUrl.searchParams.append('response_type', 'code');
  authUrl.searchParams.append('redirect_uri', redirectUri);
  authUrl.searchParams.append('scope', 'api refresh_token'); // Add scopes as needed
  authUrl.searchParams.append('prompt', 'login');

  try {
    const responseUrl = await chrome.identity.launchWebAuthFlow({
      url: authUrl.href,
      interactive: true
    });

    if (chrome.runtime.lastError || !responseUrl) {
      console.error("launchWebAuthFlow failed:", chrome.runtime.lastError.message);
      return false;
    }

    const url = new URL(responseUrl);
    const authCode = url.searchParams.get('code');

    if (authCode) {
      console.log('Authorization Code:', authCode);
      // In a real app, you would send this code to your backend to exchange for an access token.
      // For this scaffold, we'll simulate a successful login.
      await chrome.storage.local.set({ salesforce_token: `mock_token_for_code_${authCode}` });

      // Notify the sidebar that login was successful
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs.length > 0) {
        chrome.runtime.sendMessage({ type: 'login_success' });
      }
      return true;
    } else {
      console.error('Could not extract authorization code from response.');
      return false;
    }
  } catch (error) {
    console.error('Error during authentication:', error);
    return false;
  }
}


// --- Side Panel Logic ---
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (!tab.url) return;
  const url = new URL(tab.url);
  const hostname = url.hostname;

  const isSalesforcePage = SALESFORCE_DOMAINS.some(domain => hostname.endsWith(`.${domain}`) || hostname === domain);

  if (isSalesforcePage) {
    await chrome.sidePanel.setOptions({
      tabId,
      path: 'sidebar.html',
      enabled: true
    });
  } else {
    await chrome.sidePanel.setOptions({
      tabId,
      enabled: false
    });
  }
});

chrome.action.onClicked.addListener(async (tab) => {
    const { enabled } = await chrome.sidePanel.getOptions({ tabId: tab.id });
    if (enabled) {
        await chrome.sidePanel.open({ windowId: tab.windowId });
    }
});
