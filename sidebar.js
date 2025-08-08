document.addEventListener('DOMContentLoaded', () => {
  const authContainer = document.getElementById('auth-container');
  const chatContainer = document.getElementById('chat-container');
  const loginButton = document.getElementById('login-button');
  const logoutButton = document.getElementById('logout-button');

  const userInput = document.getElementById('user-input');
  const sendButton = document.getElementById('send-button');
  const micButton = document.getElementById('mic-button');
  const messageArea = document.getElementById('message-area');

  // Check initial auth state
  chrome.storage.local.get(['salesforce_token'], (result) => {
    if (result.salesforce_token) {
      showChatUI();
    } else {
      showLoginUI();
    }
  });

  loginButton.addEventListener('click', () => {
    // Send message to background script to initiate login
    chrome.runtime.sendMessage({ type: 'login' });
  });

  logoutButton.addEventListener('click', () => {
    chrome.storage.local.remove('salesforce_token', () => {
      showLoginUI();
      // Clear chat messages
      messageArea.innerHTML = '';
    });
  });

  // Listen for messages from the background script (e.g., successful login)
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'login_success') {
      showChatUI();
    }
  });

  function showLoginUI() {
    authContainer.style.display = 'block';
    chatContainer.style.display = 'none';
  }

  function showChatUI() {
    authContainer.style.display = 'none';
    chatContainer.style.display = 'flex';
    appendMessage("Welcome back! How can I help you?", 'assistant');
  }

  // --- Chat functionality ---
  sendButton.addEventListener('click', sendMessage);
  userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  micButton.addEventListener('click', () => {
    alert('Voice input will be enabled in a future version.');
    // TODO: Implement Web Speech API for voice input
  });

  function sendMessage() {
    const text = userInput.value.trim();
    if (text === '') return;

    appendMessage(text, 'user');
    userInput.value = '';
    userInput.focus();

    // Mock AI response
    setTimeout(() => {
      mockAIResponse(text);
    }, 1000);
  }

  function appendMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', type);

    const p = document.createElement('p');
    p.textContent = text;
    messageDiv.appendChild(p);

    messageArea.appendChild(messageDiv);
    messageArea.scrollTop = messageArea.scrollHeight;
  }

  function mockAIResponse(userText) {
    let response = "I'm sorry, I can't process that request right now. This is a mocked response.";

    if (userText.toLowerCase().includes("create a new lead")) {
        response = "I can do that. To create the lead, I need a name, company, and email.";
    } else if (userText.toLowerCase().includes("jane doe")) {
        response = "Got it. I have created a new lead for Jane Doe at Innovate Corp. [Link to new record]";
    }

    appendMessage(response, 'assistant');
  }
});
