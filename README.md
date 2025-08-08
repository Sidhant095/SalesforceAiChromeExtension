# Salesforce AI Chrome Extension

This repository contains the source code for the Salesforce AI Chrome Extension, a conversational AI assistant designed to enhance productivity within the Salesforce ecosystem.

## Project Structure

- `manifest.json`: The core configuration file for the Chrome Extension. It defines permissions, scripts, and other metadata.
- `sidebar.html`: The HTML structure for the extension's side panel UI.
- `sidebar.css`: The stylesheet for the side panel UI.
- `sidebar.js`: The JavaScript logic for the side panel, handling user interactions and communication with the backend.
- `background.js`: The service worker that manages background tasks, such as enabling/disabling the side panel based on the current page.
- `images/`: A directory containing the extension's icons.

## Getting Started

### 1. Clone the Repository
Clone this repository to your local machine.

### 2. Configure Salesforce Authentication
This extension uses the Salesforce OAuth 2.0 Web Server flow to securely authenticate users. To make it work, you need to configure a **Connected App** in your Salesforce org.

1.  **Create a Connected App in Salesforce:**
    *   Go to `Setup > App Manager` and click `New Connected App`.
    *   Fill in the basic information (e.g., App Name: "Salesforce AI Extension").
    *   Under `API (Enable OAuth Settings)`, check `Enable OAuth Settings`.
    *   **Crucially, you must add the correct callback URL.** Go to `chrome://extensions` in your browser, find the loaded extension, and copy its ID. The callback URL will be `https://<your-extension-id>.chromiumapp.org/`. For example: `https://abcdefghijklmnopqrstuvwxyz.chromiumapp.org/`.
    *   Select the following OAuth Scopes:
        *   `Access and manage your data (api)`
        *   `Perform requests on your behalf at any time (refresh_token, offline_access)`
    *   Save the Connected App. It may take a few minutes to be ready.

2.  **Update the Client ID:**
    *   After saving, you will be given a `Consumer Key` (which is the `Client ID`).
    *   Open the `background.js` file in this project.
    *   Replace the placeholder value `YOUR_SALESFORCE_CLIENT_ID` with your actual Consumer Key.

### 3. Install the Extension in Chrome
1. Open Google Chrome and navigate to `chrome://extensions`.
2. Enable "Developer mode" (usually a toggle in the top-right corner).
3. Click `Load unpacked` and select the directory where you cloned this repository.
4. The Salesforce AI extension should now be installed. It will be active on any `*.salesforce.com` domains.
5. Click the "Login with Salesforce" button in the side panel to authenticate.

## Version 1.0 Scope

This version focuses on core functionalities:
- Conversational record creation and updates for Leads, Contacts, Accounts, and Opportunities.
- Data summarization.
- Email drafting and sending.
- Context-aware interactions and ambiguity resolution.
- Secure OAuth 2.0 authentication.
- All AI processing is handled by a backend service using Google's Gemini model.
- **Safety Constraint**: No `DELETE` operations are permitted.
