// Name: TurboForge Studio
// ID: turboforge
// Description: Tạo extension custom ngay trong TurboWarp với trợ lý AI BeaBea 🐾
// By: TurboWS Team
// License: MIT
(function (Scratch) {
  'use strict';

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('TurboForge must run as an unsandboxed extension');
  }

  // ==========================================
  // 1. RESOURCES & ICONS
  // ==========================================
  var LOGO_URL = 'https://editor.turboshare.org.uk/assets/Turbo-IDE-Dewc6i7p.png';
  var EXT_ICON_URL = 'https://files.catbox.moe/xfh3x0.png';
  var BEABEA_AVATAR = 'https://raw.githubusercontent.com/danvPR/workshop/refs/heads/main/Assets/BeaBea.jpg';

  var ICONS = {
    close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    trash: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
    send: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>',
    stop: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>',
    play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>',
    download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
    copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    sun: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line></svg>',
    moon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    magic: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5 4 4"></path><path d="M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13"></path><path d="m8 6 2-2"></path><path d="m18 16 2-2"></path><path d="m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17"></path></svg>',
    undo: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"></path><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"></path></svg>',
    edit: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>',
    settings: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
    puzzle: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h2z"></path><path d="M2 12a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2z"></path><path d="M22 12a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h2z"></path><path d="M12 22a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2z"></path></svg>'
  };

  // ==========================================
  // 2. LOCALIZATION (VI / EN)
  // ==========================================
  var TRANSLATIONS = {
    vi: {
      title: 'TurboForge Studio',
      openStudio: 'Mở TurboForge Studio',
      tabGeneral: 'Cài đặt Ext',
      tabBlocks: 'Khối lệnh',
      tabAI: 'AI BeaBea 🐾',
      tabAiSettings: 'Cấu hình AI',
      tabExport: 'Xuất & Nạp',
      tabExtManager: 'Quản lý Ext',
      extId: 'Mã định danh (ID)',
      extName: 'Tên hiển thị',
      extColor: 'Màu chủ đạo',
      addBlockBtn: 'Thêm khối thủ công',
      aiProvider: 'Dịch vụ AI (Provider)',
      aiModel: 'Model',
      aiApiKey: 'API Key ($1)',
      aiApiKeyOptional: 'API Key (tùy chọn)',
      apiKeyMissing: 'Provider "$1" yêu cầu API Key. Hãy nhập trong tab Cấu hình AI.',
      customModelPlaceholder: 'Model ID tùy chỉnh (tùy chọn)',
      customEndpoint: 'Endpoint URL ($1)',
      customProviderName: 'Tên Custom Provider',
      testConnection: 'Kiểm tra kết nối',
      testSuccess: 'Kết nối thành công!',
      testFailed: 'Kết nối thất bại: $1',
      aiThinking: 'BeaBea đang suy nghĩ',
      reasoningStreamTitle: '🧠 Luồng suy nghĩ',
      reasoningEmptyText: 'Luồng suy nghĩ của BeaBea sẽ xuất hiện ở đây khi AI đang reasoning...',
      loadIntoEditor: 'Nạp vào TurboWarp',
      copyCode: 'Sao chép mã',
      downloadFile: 'Tải file JS',
      noBlocks: 'Chưa có khối lệnh nào',
      aiPromptPlaceholder: 'Trò chuyện, gửi ý tưởng hoặc nhờ BeaBea tạo/sửa khối lệnh...',
      welcomeAiMsg: 'Hế lô bạn nha! ✨ Mình là **BeaBea** 🐾, trợ lý thiết kế extension của bạn trong TurboForge. Hiện tại tiện ích đang có **$1** khối lệnh. Hôm nay bạn muốn tạo extension gì? Cứ chia sẻ nhé! 🌸',
      actionAccept: 'Chấp nhận thay đổi',
      actionRevise: 'Chưa ưng, sửa lại chút',
      actAdd: 'Đề xuất: THÊM khối mới',
      actUpdate: 'Đề xuất: CẬP NHẬT khối',
      actDelete: 'Đề xuất: XÓA khối',
      actSettings: 'Đề xuất: CẬP NHẬT CÀI ĐẶT',
      undoBtn: 'Hoàn tác',
      editAiBtn: 'Sửa với BeaBea',
      editManualBtn: 'Sửa thủ công',
      saveBlockBtn: 'Lưu khối lệnh',
      cancelBtn: 'Hủy',
      clearChatBtn: 'Xóa chat',
      stopBtn: 'Dừng',
      diffMsg: 'Sẽ cập nhật cấu hình và mã thực thi của khối lệnh.'
    },
    en: {
      title: 'TurboForge Studio',
      openStudio: 'Open TurboForge Studio',
      tabGeneral: 'Ext Settings',
      tabBlocks: 'Blocks',
      tabAI: 'BeaBea AI',
      tabAiSettings: 'AI Config',
      tabExport: 'Export & Inject',
      tabExtManager: 'Extensions',
      extId: 'Identifier (ID)',
      extName: 'Display Name',
      extColor: 'Theme Color',
      addBlockBtn: 'Add Block Manually',
      aiProvider: 'AI Provider',
      aiModel: 'Model',
      aiApiKey: 'API Key ($1)',
      aiApiKeyOptional: 'API Key (optional)',
      apiKeyMissing: 'Provider "$1" requires an API Key. Set it in AI Config.',
      customModelPlaceholder: 'Custom Model ID (optional)',
      customEndpoint: 'Endpoint URL ($1)',
      customProviderName: 'Custom Provider Name',
      testConnection: 'Test Connection',
      testSuccess: 'Connection successful!',
      testFailed: 'Connection failed: $1',
      aiThinking: 'BeaBea is thinking',
      reasoningStreamTitle: '🧠 Thinking stream',
      reasoningEmptyText: "BeaBea's thinking stream will appear here when AI is reasoning...",
      loadIntoEditor: 'Inject to TurboWarp',
      copyCode: 'Copy Code',
      downloadFile: 'Download JS',
      noBlocks: 'No custom blocks added yet',
      aiPromptPlaceholder: 'Chat, brainstorm or ask BeaBea to create/edit blocks...',
      welcomeAiMsg: 'Hi there! ✨ I am **BeaBea** 🐾, your extension co-creator in TurboForge! Your extension currently has **$1** block(s). What would you like to build today?',
      actionAccept: 'Accept changes',
      actionRevise: 'Revise',
      actAdd: 'Proposal: ADD new block',
      actUpdate: 'Proposal: UPDATE block',
      actDelete: 'Proposal: DELETE block',
      actSettings: 'Proposal: UPDATE SETTINGS',
      undoBtn: 'Undo',
      editAiBtn: 'Edit with BeaBea',
      editManualBtn: 'Edit manually',
      saveBlockBtn: 'Save Block',
      cancelBtn: 'Cancel',
      clearChatBtn: 'Clear Chat',
      stopBtn: 'Stop',
      diffMsg: 'Will update the block definition and execution logic.'
    }
  };

  function safeGet(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function safeSet(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }
  function getLocale() {
    try {
      var loc = (Scratch.vm && Scratch.vm.getLocale ? Scratch.vm.getLocale() : (navigator.language || 'en'));
      return String(loc).toLowerCase().indexOf('vi') === 0 ? 'vi' : 'en';
    } catch (e) { return 'en'; }
  }
  function t(key, a1) {
    var lang = getLocale();
    var str = (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.en[key] || key;
    if (a1 !== undefined) str = String(str).split('$1').join(String(a1));
    return str;
  }

  // ==========================================
  // 3. STATE, PERSISTENCE & PROVIDERS
  // ==========================================
  var defaultExtData = {
    id: 'customTools',
    name: 'Công cụ Tùy chỉnh',
    color: '#d9383a',
    blocks: [
      {
        opcode: 'calculateBmi',
        type: 'REPORTER',
        text: 'tính BMI cân nặng [WEIGHT] chiều cao [HEIGHT]',
        args: { WEIGHT: '60', HEIGHT: '1.7' },
        code: 'var w = Number(args.WEIGHT) || 0;\nvar h = Number(args.HEIGHT) || 1;\nreturn (w / (h * h)).toFixed(2);'
      }
    ]
  };

  var extData = defaultExtData;
  try {
    var savedExt = localStorage.getItem('turboforge_ext_data');
    if (savedExt) {
      var parsedExt = JSON.parse(savedExt);
      if (parsedExt && Array.isArray(parsedExt.blocks)) extData = parsedExt;
    }
  } catch (e) {}

  function persistExtData() {
    try { localStorage.setItem('turboforge_ext_data', JSON.stringify(extData)); } catch (e) {}
  }

  var historyStack = [];
  function pushHistory() {
    try {
      historyStack.push(JSON.parse(JSON.stringify(extData)));
      if (historyStack.length > 25) historyStack.shift();
    } catch (e) {}
  }
  function undoHistory() {
    if (historyStack.length > 0) {
      extData = historyStack.pop();
      persistExtData();
      return true;
    }
    return false;
  }

  var chatHistory = [];
  try {
    var savedChat = localStorage.getItem('turboforge_chat_history');
    if (savedChat) {
      var parsedChat = JSON.parse(savedChat);
      if (Array.isArray(parsedChat)) chatHistory = parsedChat.slice(-60);
    }
  } catch (e) {}
  function persistChat() {
    try { localStorage.setItem('turboforge_chat_history', JSON.stringify(chatHistory.slice(-60))); } catch (e) {}
  }

  var PROVIDERS = {
    pollinations: {
      id: 'pollinations',
      name: 'Pollinations (Miễn phí / Default)',
      format: 'openai',
      requiresKey: false,
      endpoint: 'https://text.pollinations.ai/openai',
      models: ['openai', 'qwen-coder', 'mistral', 'deepseek']
    },
    openai: {
      id: 'openai',
      name: 'OpenAI (GPT)',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.openai.com/v1/chat/completions',
      models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1', 'o3-mini']
    },
    anthropic: {
      id: 'anthropic',
      name: 'Anthropic (Claude)',
      format: 'anthropic',
      requiresKey: true,
      endpoint: 'https://api.anthropic.com/v1/messages',
      models: ['claude-3-7-sonnet-latest', 'claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest']
    },
    gemini: {
      id: 'gemini',
      name: 'Google Gemini',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash']
    },
    deepseek: {
      id: 'deepseek',
      name: 'DeepSeek',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.deepseek.com/v1/chat/completions',
      models: ['deepseek-chat', 'deepseek-reasoner']
    },
    groq: {
      id: 'groq',
      name: 'Groq',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768']
    },
    openrouter: {
      id: 'openrouter',
      name: 'OpenRouter',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      models: ['anthropic/claude-3.5-sonnet', 'openai/gpt-4o-mini', 'google/gemini-2.5-flash', 'deepseek/deepseek-chat']
    },
    xai: {
      id: 'xai',
      name: 'xAI (Grok)',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.x.ai/v1/chat/completions',
      models: ['grok-3-mini', 'grok-3', 'grok-2-latest']
    },
    mistral: {
      id: 'mistral',
      name: 'Mistral AI',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.mistral.ai/v1/chat/completions',
      models: ['mistral-small-latest', 'codestral-latest', 'mistral-large-latest']
    },
    ollama: {
      id: 'ollama',
      name: 'Ollama (Local)',
      format: 'openai',
      requiresKey: false,
      endpoint: 'http://localhost:11434/v1/chat/completions',
      models: ['qwen2.5-coder:7b', 'llama3.2', 'deepseek-r1:8b']
    },
    custom: {
      id: 'custom',
      name: 'Custom Provider (OpenAI-Compatible)',
      format: 'openai',
      requiresKey: false,
      endpoint: '',
      models: []
    }
  };

  var currentProvider = safeGet('turboforge_ai_prov', 'pollinations');
  if (!PROVIDERS[currentProvider]) currentProvider = 'pollinations';
  var currentModel = safeGet('turboforge_ai_model', 'openai');
  var providerApiKeys = {};
  var providerEndpoints = {};
  var providerCustomModels = {};
  try { providerApiKeys = JSON.parse(safeGet('turboforge_api_keys', '{}')) || {}; } catch (e) {}
  try { providerEndpoints = JSON.parse(safeGet('turboforge_endpoints', '{}')) || {}; } catch (e) {}
  try { providerCustomModels = JSON.parse(safeGet('turboforge_custom_models', '{}')) || {}; } catch (e) {}
  var customProviderName = safeGet('turboforge_custom_provider_name', 'My Custom AI');

  function getProviderKey(pid) { return String(providerApiKeys[pid] || '').trim(); }
  function setProviderKey(pid, val) {
    providerApiKeys[pid] = String(val || '').trim();
    safeSet('turboforge_api_keys', JSON.stringify(providerApiKeys));
  }
  function getProviderEndpoint(pid) {
    var custom = String(providerEndpoints[pid] || '').trim();
    return custom || (PROVIDERS[pid] && PROVIDERS[pid].endpoint) || '';
  }
  function setProviderEndpoint(pid, val) {
    providerEndpoints[pid] = String(val || '').trim();
    safeSet('turboforge_endpoints', JSON.stringify(providerEndpoints));
  }
  function getActiveModel(pid) {
    var customM = String(providerCustomModels[pid] || '').trim();
    if (customM) return customM;
    return currentModel || (PROVIDERS[pid] && PROVIDERS[pid].models[0]) || 'openai';
  }

  var isThinking = false;
  var abortController = null;
  var currentTheme = safeGet('turboforge_theme', 'dark');
  var activeTab = 'ai';
  var editingBlockIndex = -1;
  var turboForgeWindow = null;
  var cssInjected = false;
  var reasoningStream = [];
  var reasoningPaneCollapsed = false;

  function sanitizeId(s) {
    s = String(s || '').replace(/[^a-zA-Z0-9_]/g, '');
    if (!s) s = 'ext' + Math.floor(Math.random() * 10000);
    if (/^[0-9]/.test(s)) s = 'ext' + s;
    return s;
  }

  // ==========================================
  // 4. MARKDOWN & PARSING
  // ==========================================
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function inlineFormat(str) {
    if (!str) return '';
    var s = escHtml(str);
    s = s.replace(/`([^`]+)`/g, '<code class="chat-inline-code">$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    return s;
  }
  function renderMarkdown(content) {
    if (!content) return '';
    var text = String(content).replace(/<action>[\s\S]*?<\/action>/gi, '').trim();
    var codeBlocks = [];
    text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, function (m, lang, code) {
      var id = '__CODE_BLOCK_' + codeBlocks.length + '__';
      codeBlocks.push({ lang: lang, code: code });
      return id;
    });
    var tableRegex = /((?:^[ \t]*\|.+?\|[ \t]*\r?\n){2,}(?:^[ \t]*\|.+?\|[ \t]*(?:\r?\n|$))*)/gm;
    text = text.replace(tableRegex, function (block) {
      var lines = block.trim().split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      if (lines.length < 2) return block;
      function cellsOf(line) { return line.replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); }); }
      var headers = cellsOf(lines[0]);
      var seps = cellsOf(lines[1]);
      var isSep = seps.length > 0 && seps.every(function (s) { return /^:?-{1,}:?$/.test(s); });
      if (!isSep) return block;
      var html = '<div class="tf-table-wrap"><table class="tf-chat-table"><thead><tr>';
      headers.forEach(function (h) { html += '<th>' + inlineFormat(h) + '</th>'; });
      html += '</tr></thead><tbody>';
      for (var i = 2; i < lines.length; i++) {
        var cells = cellsOf(lines[i]);
        html += '<tr>';
        for (var c = 0; c < headers.length; c++) html += '<td>' + inlineFormat(cells[c] || '') + '</td>';
        html += '</tr>';
      }
      return html + '</tbody></table></div>';
    });
    var polls = [];
    text = text.replace(/<poll\s+title="([^"]*)">([\s\S]*?)<\/poll>/gi, function (m, title, inner) {
      var id = '__POLL_' + polls.length + '__';
      var opts = [];
      try { opts = JSON.parse(inner.trim()); } catch (e) { opts = []; }
      polls.push({ title: title, opts: opts });
      return id;
    });
    var lines = String(text).split('\n');
    var out = [];
    lines.forEach(function (line) {
      var tr = line.trim();
      if (/^__CODE_BLOCK_\d+__$/.test(tr) || /^__POLL_\d+__$/.test(tr)) { out.push(tr); return; }
      if (tr.indexOf('<div class="tf-table-wrap') === 0 || tr.indexOf('<tr>') === 0 || tr.indexOf('</table>') === 0) { out.push(line); return; }
      if (tr.indexOf('### ') === 0) { out.push('<h5>' + inlineFormat(tr.slice(4)) + '</h5>'); return; }
      if (tr.indexOf('## ') === 0) { out.push('<h4>' + inlineFormat(tr.slice(3)) + '</h4>'); return; }
      if (tr.indexOf('# ') === 0) { out.push('<h3>' + inlineFormat(tr.slice(2)) + '</h3>'); return; }
      if (tr.indexOf('> ') === 0) { out.push('<blockquote class="chat-quote">' + inlineFormat(tr.slice(2)) + '</blockquote>'); return; }
      if (tr.indexOf('- ') === 0 || tr.indexOf('* ') === 0) { out.push('<div class="chat-li"><span class="chat-dot">\u2022</span> ' + inlineFormat(tr.slice(2)) + '</div>'); return; }
      var num = tr.match(/^(\d+)\.\s+(.*)$/);
      if (num) { out.push('<div class="chat-li"><span class="chat-num">' + num[1] + '.</span> ' + inlineFormat(num[2]) + '</div>'); return; }
      if (tr === '') { out.push('<div style="height:6px"></div>'); return; }
      out.push('<div>' + inlineFormat(tr) + '</div>');
    });
    var result = out.join('');
    codeBlocks.forEach(function (item, idx) {
      var html = '<div class="chat-code-container"><div class="chat-code-header"><span>' + escHtml(item.lang || 'javascript') + '</span></div><pre class="tf-chat-code-block"><code>' + escHtml(item.code) + '</code></pre></div>';
      result = result.split('__CODE_BLOCK_' + idx + '__').join(html);
    });
    polls.forEach(function (p, idx) {
      var html = '<div class="tf-poll-card"><div class="tf-poll-title">' + escHtml(p.title) + '</div><div class="tf-poll-opts">';
      p.opts.forEach(function (o) { html += '<button class="tf-btn tf-btn-secondary poll-opt" data-poll="' + escHtml(o) + '">' + escHtml(o) + '</button>'; });
      result = result.split('__POLL_' + idx + '__').join(html + '</div></div>');
    });
    return result;
  }

  function extractAction(content) {
    var m = String(content || '').match(/<action>([\s\S]*?)<\/action>/);
    if (!m) return null;
    try {
      var clean = m[1].replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(clean);
    } catch (e) { return null; }
  }

  function parseAiReply(text) {
    var raw = String(text == null ? '' : text);
    var trimmed = raw.trim();
    if (trimmed.charAt(0) === '[' || trimmed.charAt(0) === '{') {
      try {
        var obj = JSON.parse(trimmed);
        if (obj && typeof obj === 'object') {
          if (obj.error) {
            var errMsg = typeof obj.error === 'string' ? obj.error : (obj.error.message || JSON.stringify(obj.error));
            throw new Error(errMsg);
          }
          if (obj.type === 'message' && Array.isArray(obj.content)) {
            var anthText = '', anthReason = '';
            obj.content.forEach(function (blk) {
              if (blk && blk.type === 'text') anthText += (blk.text || '');
              else if (blk && blk.type === 'thinking') anthReason += (blk.thinking || '');
            });
            return { content: anthText, reasoning: anthReason };
          }
          if (Array.isArray(obj.choices) && obj.choices[0] && obj.choices[0].message) obj = obj.choices[0].message;
          var content = typeof obj.content === 'string' ? obj.content : (typeof obj.text === 'string' ? obj.text : '');
          var reasoning = typeof obj.reasoning === 'string' ? obj.reasoning : (typeof obj.reasoning_content === 'string' ? obj.reasoning_content : '');
          if (content || reasoning) return { content: content, reasoning: reasoning };
        }
      } catch (e) {
        if (e && e.message && trimmed.indexOf('"error"') !== -1) throw e;
      }
    }
    return { content: raw, reasoning: '' };
  }

  // ==========================================
  // 5. AI BEABEA
  // ==========================================
  function buildSystemPrompt() {
    var lang = getLocale() === 'vi' ? 'Vietnamese' : 'English';
    return 'You are BeaBea, a sweet friendly AI co-creator inside TurboForge for TurboWarp.\n' +
      'Reply in ' + lang + '. Be cute, use emojis. Address user as "ban" (VI) / "you" (EN), yourself as "minh/BeaBea".\n' +
      'WORKFLOW: brainstorm first with MARKDOWN TABLES. Ask block type (COMMAND/REPORTER/BOOLEAN/HAT), args, defaults.\n' +
      'Polls: <poll title="...">["A","B"]</poll>.\n' +
      'ONLY attach ONE <action> when user confirmed or gave exact spec.\n' +
      'CURRENT EXTENSION: ' + JSON.stringify(extData) + '\n' +
      'ACTION SPEC:\n' +
      '- ADD: <action>{"type":"ADD_BLOCK","data":{"opcode":"...","type":"COMMAND|REPORTER|BOOLEAN|HAT","text":"...","args":{"ARG":"default"},"code":"..."}}</action>\n' +
      '- UPDATE: <action>{"type":"UPDATE_BLOCK","target":"opcode","data":{...}}</action>\n' +
      '- DELETE: <action>{"type":"DELETE_BLOCK","target":"opcode"}</action>\n' +
      '- SETTINGS: <action>{"type":"UPDATE_SETTINGS","data":{"id":"...","name":"...","color":"..."}}</action>\n' +
      'Write clean JS for code body (you can access args.ARG_NAME and Scratch.vm). Max ONE action per reply.';
  }

  function callAI(messages) {
    abortController = new AbortController();
    var pid = PROVIDERS[currentProvider] ? currentProvider : 'pollinations';
    var prov = PROVIDERS[pid];
    var useModel = getActiveModel(pid);
    var apiKey = getProviderKey(pid);
    var endpoint = getProviderEndpoint(pid);

    if (prov.requiresKey && !apiKey) {
      return Promise.reject(new Error(t('apiKeyMissing', prov.name)));
    }
    if (!endpoint) {
      return Promise.reject(new Error('Missing Endpoint URL for ' + prov.name));
    }

    var headers = { 'Content-Type': 'application/json' };
    var body;

    if (prov.format === 'anthropic') {
      headers['x-api-key'] = apiKey;
      headers['anthropic-version'] = '2023-06-01';
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
      var sysParts = [];
      var anthMsgs = [];
      messages.forEach(function (m) {
        if (m.role === 'system') sysParts.push(m.content);
        else anthMsgs.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content });
      });
      body = { model: useModel, max_tokens: 4096, system: sysParts.join('\n\n'), messages: anthMsgs };
    } else {
      if (apiKey) headers.Authorization = 'Bearer ' + apiKey;
      if (pid === 'openrouter') {
        headers['HTTP-Referer'] = window.location.origin || 'https://turbowarp.org';
        headers['X-Title'] = 'TurboForge Studio';
      }
      body = { model: useModel, messages: messages };
      if (pid === 'pollinations') body.seed = Math.floor(Math.random() * 2147483647);
    }

    return fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body),
      signal: abortController.signal
    }).then(function (res) {
      return res.text().then(function (text) {
        if (!res.ok) {
          var detail = '';
          try {
            var errObj = JSON.parse(text);
            detail = (errObj.error && (errObj.error.message || errObj.error)) || text.slice(0, 200);
          } catch (e) { detail = text.slice(0, 200); }
          throw new Error(prov.name + ' HTTP ' + res.status + (detail ? ': ' + detail : ''));
        }
        return text;
      });
    }).then(function (text) {
      return parseAiReply(text);
    });
  }

  function sendChatMessage(userText) {
    chatHistory.push({ role: 'user', content: userText });
    persistChat();
    var messages = [{ role: 'system', content: buildSystemPrompt() }].concat(
      chatHistory.slice(-20).map(function (m) { return { role: m.role, content: m.content }; })
    );
    var reasoningStartTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return callAI(messages).then(function (parsed) {
      if (parsed.reasoning) {
        reasoningStream.push({ text: parsed.reasoning, timestamp: reasoningStartTime, source: currentProvider, streaming: false });
      }
      chatHistory.push({ role: 'assistant', content: parsed.content, reasoning: parsed.reasoning });
      persistChat();
      return parsed.content;
    });
  }

  function applyAction(act) {
    pushHistory();
    if (act.type === 'ADD_BLOCK') {
      extData.blocks.push(act.data);
      activeTab = 'blocks';
    } else if (act.type === 'UPDATE_BLOCK') {
      var idx = -1;
      for (var i = 0; i < extData.blocks.length; i++) if (extData.blocks[i].opcode === act.target) idx = i;
      if (idx >= 0) extData.blocks[idx] = act.data;
      else extData.blocks.push(act.data);
      activeTab = 'blocks';
    } else if (act.type === 'DELETE_BLOCK') {
      extData.blocks = extData.blocks.filter(function (b) { return b.opcode !== act.target; });
      activeTab = 'blocks';
    } else if (act.type === 'UPDATE_SETTINGS') {
      if (act.data.id) extData.id = sanitizeId(act.data.id);
      if (act.data.name) extData.name = String(act.data.name);
      if (act.data.color) extData.color = String(act.data.color);
      activeTab = 'general';
    }
    persistExtData();
  }

  // ==========================================
  // 6. COMPILER
  // ==========================================
  function inferArgType(defVal) {
    if (typeof defVal === 'number') return 'Scratch.ArgumentType.NUMBER';
    if (typeof defVal === 'boolean') return 'Scratch.ArgumentType.BOOLEAN';
    if (typeof defVal === 'string' && /^#[0-9a-fA-F]{6}$/.test(defVal)) return 'Scratch.ArgumentType.COLOR';
    return 'Scratch.ArgumentType.STRING';
  }

  function buildExtensionCode() {
    var blocksSrc = extData.blocks.map(function (b) {
      var argKeys = Object.keys(b.args || {});
      var argSrc = argKeys.map(function (k) {
        var val = b.args[k];
        var argType = (b.argTypes && b.argTypes[k]) ? ('Scratch.ArgumentType.' + b.argTypes[k]) : inferArgType(val);
        return JSON.stringify(k) + ': { type: ' + argType + ', defaultValue: ' + JSON.stringify(val) + ' }';
      }).join(',\n              ');
      var safeOp = sanitizeId(b.opcode || 'block');
      return '{\n            opcode: ' + JSON.stringify(safeOp) + ',\n            blockType: Scratch.BlockType.' + (b.type || 'COMMAND') + ',\n            text: ' + JSON.stringify(b.text || safeOp) + ',\n            arguments: {\n              ' + argSrc + '\n            }\n          }';
    }).join(',\n          ');
    var methodsSrc = extData.blocks.map(function (b) {
      var safeOp = sanitizeId(b.opcode || 'block');
      return '    ' + safeOp + '(args) {\n' + (b.code || '') + '\n    }';
    }).join('\n');
    return '(function(Scratch) {\n' +
      "  'use strict';\n" +
      "  if (!Scratch.extensions.unsandboxed) throw new Error('Unsandboxed extension required');\n" +
      '  class CustomExtension {\n' +
      '    getInfo() {\n' +
      '      return {\n' +
      '        id: ' + JSON.stringify(sanitizeId(extData.id)) + ',\n' +
      '        name: ' + JSON.stringify(extData.name) + ',\n' +
      '        color1: ' + JSON.stringify(extData.color) + ',\n' +
      '        blocks: [\n          ' + blocksSrc + '\n        ]\n' +
      '      };\n' +
      '    }\n' +
      methodsSrc + '\n' +
      '  }\n' +
      '  Scratch.extensions.register(new CustomExtension());\n' +
      '})(Scratch);';
  }

  // ==========================================
  // 7. STUDIO UI (MISTWARP WINDOW SYSTEM)
  // ==========================================
  var CSS_TEXT = '';
  CSS_TEXT += '.tf-window{width:100%;height:100%;display:flex;flex-direction:column;background:var(--tf-win,#14151b);color:var(--tf-text,#f0f0f5);overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}';
  CSS_TEXT += '.theme-dark{--tf-win:#14151b;--tf-text:#f0f0f5;--tf-head:#191a22;--tf-line:rgba(255,255,255,.08);--tf-input:#181922;--tf-card:#1c1e28;--tf-code:#0c0d12;--tf-codetx:#60ec96;--tf-mut:#8b8e9d;--tf-bot:#1c1e28;--tf-reason:#101218}';
  CSS_TEXT += '.theme-light{--tf-win:#ffffff;--tf-text:#1a1b21;--tf-head:#f5f6fa;--tf-line:rgba(0,0,0,.09);--tf-input:#ffffff;--tf-card:#f2f4f8;--tf-code:#f1f3f9;--tf-codetx:#15803d;--tf-mut:#676b7b;--tf-bot:#f1f3f9;--tf-reason:#e8ebf3}';
  CSS_TEXT += '.tf-header{height:48px;padding:0 16px;display:flex;justify-content:space-between;align-items:center;background:var(--tf-head);border-bottom:1px solid var(--tf-line);flex-shrink:0}';
  CSS_TEXT += '.tf-tabs{display:flex;padding:0 14px;gap:6px;background:var(--tf-head);border-bottom:1px solid var(--tf-line);flex-shrink:0;overflow-x:auto}';
  CSS_TEXT += '.tf-tab-btn{padding:9px 12px;background:transparent;border:none;color:var(--tf-mut);cursor:pointer;font-size:12.5px;border-radius:6px;transition:all .15s;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}';
  CSS_TEXT += '.tf-tab-btn:hover{background:var(--tf-line)}.tf-tab-btn.active{color:#d9383a;font-weight:600;background:var(--tf-line)}';
  CSS_TEXT += '.tf-content{flex:1;padding:16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:var(--tf-win);min-height:0}';
  CSS_TEXT += '.tf-content input,.tf-content select,.tf-content textarea{width:100%;background:var(--tf-input);border:1px solid var(--tf-line);border-radius:8px;padding:8px 11px;color:var(--tf-text);font-size:13px;box-sizing:border-box}';
  CSS_TEXT += '.tf-content input:focus,.tf-content select:focus,.tf-content textarea:focus{outline:none;border-color:#d9383a;box-shadow:0 0 0 2px rgba(217,56,58,.15)}';
  CSS_TEXT += '.tf-btn{background:#d9383a;color:#fff;border:none;border-radius:8px;padding:7px 13px;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:all .15s}';
  CSS_TEXT += '.tf-btn:hover{filter:brightness(1.1)}.tf-btn:disabled{opacity:.5;cursor:not-allowed}';
  CSS_TEXT += '.tf-btn-secondary{background:var(--tf-card);color:var(--tf-text);border:1px solid var(--tf-line)}';
  CSS_TEXT += '.tf-btn-secondary:hover{background:var(--tf-line)}';
  CSS_TEXT += '.tf-icon-btn{width:30px;height:30px;border-radius:8px;background:transparent;border:none;color:var(--tf-mut);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:all .15s}';
  CSS_TEXT += '.tf-icon-btn:hover{background:var(--tf-line);color:var(--tf-text)}';
  CSS_TEXT += '.tf-chat-messages{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:10px;min-height:0;padding-right:4px}';
  CSS_TEXT += '.tf-chat-row{display:flex;gap:10px;max-width:94%;animation:tfFadeIn .2s ease-out}.tf-chat-row-user{align-self:flex-end}';
  CSS_TEXT += '@keyframes tfFadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}';
  CSS_TEXT += '.tf-avatar{width:32px;height:32px;border-radius:50%;border:1.5px solid #d9383a;flex-shrink:0;object-fit:cover}';
  CSS_TEXT += '.tf-bubble{padding:10px 14px;border-radius:14px;font-size:13px;line-height:1.6;color:var(--tf-text);max-width:100%;word-wrap:break-word;box-shadow:0 1px 3px rgba(0,0,0,.08)}';
  CSS_TEXT += '.tf-bubble-user{background:#d9383a;color:#fff;border-bottom-right-radius:4px}.tf-bubble-bot{background:var(--tf-bot);border:1px solid var(--tf-line);border-bottom-left-radius:4px}';
  CSS_TEXT += '.tf-chat-code-block{background:var(--tf-code);color:var(--tf-codetx);padding:10px 12px;border-radius:0 0 8px 8px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:12px;overflow-x:auto;margin:0}';
  CSS_TEXT += '.chat-code-container{margin:8px 0;border-radius:8px;overflow:hidden;border:1px solid var(--tf-line)}';
  CSS_TEXT += '.chat-code-header{background:var(--tf-head);padding:5px 10px;border-bottom:1px solid var(--tf-line);font-size:11px;color:var(--tf-mut)}';
  CSS_TEXT += '.chat-inline-code{background:var(--tf-code);color:var(--tf-codetx);padding:2px 5px;border-radius:4px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:12px}';
  CSS_TEXT += '.chat-quote{border-left:3px solid #d9383a;padding-left:10px;margin:6px 0;color:var(--tf-mut);font-style:italic}';
  CSS_TEXT += '.chat-li{margin-left:14px}.chat-dot{margin-right:5px}.chat-num{margin-right:5px;font-weight:600}';
  CSS_TEXT += '.tf-table-wrap{overflow-x:auto;margin:8px 0;border:1px solid var(--tf-line);border-radius:8px;background:var(--tf-card)}';
  CSS_TEXT += '.tf-chat-table{width:100%;border-collapse:collapse;font-size:12px;color:var(--tf-text)}.tf-chat-table th{color:#d9383a;padding:7px;text-align:left}.tf-chat-table td{padding:6px 8px;border-top:1px solid var(--tf-line)}';
  CSS_TEXT += '.tf-poll-card{margin:8px 0;padding:10px;border-radius:10px;background:var(--tf-card);border:1px solid var(--tf-line)}';
  CSS_TEXT += '.tf-poll-title{font-size:12px;font-weight:600;margin-bottom:8px;color:#d9383a}.tf-poll-opts{display:flex;gap:6px;flex-wrap:wrap}';
  CSS_TEXT += '.tf-action-card{margin-top:8px;padding:10px;border:1px dashed #d9383a;border-radius:10px;background:var(--tf-win)}';
  CSS_TEXT += '.tf-block-card{background:var(--tf-card);color:var(--tf-text);border:1px solid var(--tf-line);border-radius:10px;padding:12px;display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;gap:12px}';
  CSS_TEXT += '.tf-thinking-bubble{display:inline-flex;align-items:center;gap:8px;color:var(--tf-mut);padding:6px 10px}';
  CSS_TEXT += '.tf-thinking-dots{display:inline-flex;gap:3px;align-items:center}';
  CSS_TEXT += '.tf-thinking-dots span{width:6px;height:6px;border-radius:50%;background:#d9383a;animation:tfDot 1.1s infinite ease-in-out}';
  CSS_TEXT += '.tf-thinking-dots span:nth-child(2){animation-delay:.12s}.tf-thinking-dots span:nth-child(3){animation-delay:.24s}';
  CSS_TEXT += '@keyframes tfDot{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-4px);opacity:1}}';
  CSS_TEXT += '.tf-avatar-pulse{animation:tfPulse 1.5s infinite ease-in-out}';
  CSS_TEXT += '@keyframes tfPulse{0%,100%{box-shadow:0 0 0 0 rgba(217,56,58,.35)}50%{box-shadow:0 0 0 8px rgba(217,56,58,0)}}';
  CSS_TEXT += '.tf-ai-split{display:flex;flex:1;overflow:hidden;min-height:0}';
  CSS_TEXT += '.tf-chat-pane{flex:1;display:flex;flex-direction:column;min-width:0}';
  CSS_TEXT += '.tf-reasoning-pane{width:280px;min-width:220px;max-width:42%;border-left:1px solid var(--tf-line);background:var(--tf-reason);display:flex;flex-direction:column;overflow:hidden;flex-shrink:0}';
  CSS_TEXT += '.tf-reasoning-pane.collapsed{width:0;min-width:0;border-left:none;overflow:hidden}';
  CSS_TEXT += '.tf-reasoning-header-bar{height:40px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;background:rgba(217,56,58,.08);border-bottom:1px solid var(--tf-line);flex-shrink:0}';
  CSS_TEXT += '.tf-reasoning-title{font-size:12px;font-weight:600;color:#d9383a}';
  CSS_TEXT += '.tf-reasoning-stream{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;min-height:0}';
  CSS_TEXT += '.tf-reasoning-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--tf-mut);font-size:12px;padding:16px;text-align:center}';
  CSS_TEXT += '.tf-reasoning-item{background:var(--tf-card);border:1px solid var(--tf-line);border-radius:8px;padding:9px;font-size:11px;line-height:1.5;font-family:ui-monospace,SFMono-Regular,monospace;white-space:pre-wrap;max-height:200px;overflow-y:auto}';
  CSS_TEXT += '.tf-split-resizer{width:4px;background:var(--tf-line);cursor:col-resize;flex-shrink:0}.tf-split-resizer:hover{background:#d9383a}';

  function injectCSS() {
    if (cssInjected && document.getElementById('turboforge-styles')) return;
    var style = document.createElement('style');
    style.id = 'turboforge-styles';
    style.textContent = CSS_TEXT;
    document.head.appendChild(style);
    cssInjected = true;
  }

  function createTurboForgeWindow() {
    if (turboForgeWindow && !turboForgeWindow.isClosed()) {
      turboForgeWindow.show();
      turboForgeWindow.bringToFront();
      return;
    }
    var wm = window.wm;
    if (!wm) {
      alert('⚠️ WindowManager chưa sẵn sàng.');
      return;
    }
    injectCSS();
    turboForgeWindow = wm.createWindow({
      id: 'turboforge-studio',
      title: 'TurboForge Studio',
      width: 880,
      height: 640,
      minWidth: 640,
      minHeight: 460,
      modal: false,
      resizable: true,
      maximizable: true,
      minimizable: true,
      closable: true,
      alwaysOnTop: false,
      onClose: function () { turboForgeWindow = null; }
    });
    turboForgeWindow.element.classList.add('theme-' + currentTheme);
    renderWindowContent();
    turboForgeWindow.show();
  }

  function renderWindowContent() {
    if (!turboForgeWindow) return;
    var contentEl = turboForgeWindow.getContentElement();
    if (!contentEl) return;

    var undoBtn = historyStack.length > 0
      ? '<button class="tf-btn tf-btn-secondary" id="uiUndoBtn" style="padding:4px 8px;font-size:11px;margin-left:8px">' + ICONS.undo + ' ' + escHtml(t('undoBtn')) + '</button>'
      : '';

    contentEl.innerHTML =
      '<div class="tf-window theme-' + currentTheme + '">' +
      '  <div class="tf-header">' +
      '    <div style="display:flex;align-items:center;gap:10px">' +
      '      <img src="' + LOGO_URL + '" style="height:24px">' +
      '      <span style="font-weight:600;font-size:14px">TurboForge Studio</span>' +
      undoBtn +
      '    </div>' +
      '    <div style="display:flex;gap:6px">' +
      '      <button class="tf-icon-btn" id="themeBtn" title="Toggle theme">' + (currentTheme === 'dark' ? ICONS.sun : ICONS.moon) + '</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="tf-tabs">' +
      '    <button class="tf-tab-btn' + (activeTab === 'ai' ? ' active' : '') + '" data-tab="ai">' + escHtml(t('tabAI')) + '</button>' +
      '    <button class="tf-tab-btn' + (activeTab === 'blocks' ? ' active' : '') + '" data-tab="blocks">' + escHtml(t('tabBlocks')) + ' (' + extData.blocks.length + ')</button>' +
      '    <button class="tf-tab-btn' + (activeTab === 'general' ? ' active' : '') + '" data-tab="general">' + escHtml(t('tabGeneral')) + '</button>' +
      '    <button class="tf-tab-btn' + (activeTab === 'ai_settings' ? ' active' : '') + '" data-tab="ai_settings">' + ICONS.settings + ' ' + escHtml(t('tabAiSettings')) + '</button>' +
      '    <button class="tf-tab-btn' + (activeTab === 'export' ? ' active' : '') + '" data-tab="export">' + escHtml(t('tabExport')) + '</button>' +
      '    <button class="tf-tab-btn' + (activeTab === 'extensions' ? ' active' : '') + '" data-tab="extensions" title="' + escHtml(t('tabExtManager')) + '">' + ICONS.puzzle + '</button>' +
      '  </div>' +
      '  <div class="tf-content" id="tabContent"></div>' +
      '</div>';

    var themeBtn = contentEl.querySelector('#themeBtn');
    if (themeBtn) {
      themeBtn.onclick = function () {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        safeSet('turboforge_theme', currentTheme);
        turboForgeWindow.element.classList.remove('theme-dark', 'theme-light');
        turboForgeWindow.element.classList.add('theme-' + currentTheme);
        renderWindowContent();
      };
    }

    var undoBtnEl = contentEl.querySelector('#uiUndoBtn');
    if (undoBtnEl) undoBtnEl.onclick = function () { if (undoHistory()) renderWindowContent(); };

    var tabs = contentEl.querySelectorAll('.tf-tab-btn');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].onclick = function () {
        activeTab = this.getAttribute('data-tab');
        editingBlockIndex = -1;
        renderWindowContent();
      };
    }

    var tabContent = contentEl.querySelector('#tabContent');
    if (activeTab === 'ai') renderAITab(tabContent);
    else if (activeTab === 'blocks') renderBlocksTab(tabContent);
    else if (activeTab === 'general') renderGeneralTab(tabContent);
    else if (activeTab === 'ai_settings') renderAiSettingsTab(tabContent);
    else if (activeTab === 'export') renderExportTab(tabContent);
    else if (activeTab === 'extensions') renderExtensionsTab(tabContent);
  }

  function chatRowHTML(m) {
    if (m.role === 'user') return '<div class="tf-chat-row tf-chat-row-user"><div class="tf-bubble tf-bubble-user">' + escHtml(m.content) + '</div></div>';
    var act = extractAction(m.content);
    var html = '<div class="tf-bubble tf-bubble-bot">' + renderMarkdown(m.content) + '</div>';
    if (act) {
      var title = '', desc = '';
      if (act.type === 'ADD_BLOCK') { title = escHtml(t('actAdd')); desc = 'Tên: ' + escHtml(act.data.text) + '\nOpcode: ' + escHtml(act.data.opcode); }
      if (act.type === 'UPDATE_BLOCK') { title = escHtml(t('actUpdate')) + ': ' + escHtml(act.target); desc = escHtml(t('diffMsg')); }
      if (act.type === 'DELETE_BLOCK') { title = escHtml(t('actDelete')) + ': ' + escHtml(act.target); desc = 'Khối này sẽ được gỡ bỏ.'; }
      if (act.type === 'UPDATE_SETTINGS') { title = escHtml(t('actSettings')); desc = escHtml(JSON.stringify(act.data)); }
      html += '<div class="tf-action-card"><div style="font-size:12px;color:#d9383a;font-weight:600">' + title + '</div><div style="font-family:monospace;font-size:11px;white-space:pre-wrap;margin-top:4px">' + desc + '</div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px"><button class="tf-btn tf-btn-secondary" data-revise="1">' + escHtml(t('actionRevise')) + '</button><button class="tf-btn" data-exec="' + escHtml(encodeURIComponent(JSON.stringify(act))) + '">' + escHtml(t('actionAccept')) + '</button></div></div>';
    }
    return '<div class="tf-chat-row"><img class="tf-avatar" src="' + BEABEA_AVATAR + '"><div style="display:flex;flex-direction:column;gap:6px;max-width:100%">' + html + '</div></div>';
  }

  function renderAITab(content) {
    var prov = PROVIDERS[currentProvider] || PROVIDERS.pollinations;
    var provOpts = Object.keys(PROVIDERS).map(function (k) {
      var p = PROVIDERS[k];
      var lbl = p.id === 'custom' ? ('Custom: ' + customProviderName) : p.name;
      return '<option value="' + p.id + '"' + (currentProvider === p.id ? ' selected' : '') + '>' + escHtml(lbl) + '</option>';
    }).join('');

    var chatHtml = chatHistory.length === 0
      ? '<div class="tf-chat-row"><img class="tf-avatar" src="' + BEABEA_AVATAR + '"><div class="tf-bubble tf-bubble-bot">' + renderMarkdown(t('welcomeAiMsg', extData.blocks.length)) + '</div></div>'
      : chatHistory.map(chatRowHTML).join('');
    if (isThinking) chatHtml += '<div class="tf-chat-row"><img class="tf-avatar tf-avatar-pulse" src="' + BEABEA_AVATAR + '"><div class="tf-thinking-bubble"><span>' + escHtml(t('aiThinking')) + '</span><span class="tf-thinking-dots"><span></span><span></span><span></span></span></div></div>';

    var reasoningHtml = reasoningStream.length === 0
      ? '<div class="tf-reasoning-empty"><div>🧠</div><div style="margin-top:6px">' + escHtml(t('reasoningEmptyText')) + '</div></div>'
      : reasoningStream.map(function (r) {
          return '<div class="tf-reasoning-item"><div style="font-size:10px;color:var(--tf-mut);margin-bottom:4px">' + escHtml(r.source) + ' • ' + escHtml(r.timestamp) + '</div>' + escHtml(r.text) + '</div>';
        }).join('');

    var savedKey = getProviderKey(prov.id);

    content.innerHTML =
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      '  <select id="chatProv" style="width:auto;min-width:190px">' + provOpts + '</select>' +
      '  <input id="chatKey" type="password" value="' + escHtml(savedKey) + '" placeholder="' + escHtml(prov.requiresKey ? t('aiApiKey', prov.name) : t('aiApiKeyOptional')) + '" style="' + (prov.id === 'pollinations' ? 'display:none' : 'flex:1;min-width:160px') + '">' +
      '  <button class="tf-btn tf-btn-secondary" id="clearChatBtn" style="padding:7px 10px">' + ICONS.trash + ' ' + escHtml(t('clearChatBtn')) + '</button>' +
      '</div>' +
      '<div class="tf-ai-split">' +
      '  <div class="tf-chat-pane">' +
      '    <div class="tf-chat-messages" id="chatBox">' + chatHtml + '</div>' +
      '    <div style="display:flex;gap:8px;margin-top:8px;flex-shrink:0">' +
      '      <input id="chatInput" type="text" placeholder="' + escHtml(t('aiPromptPlaceholder')) + '" style="flex:1" autocomplete="off">' +
      (isThinking
        ? '<button class="tf-btn" id="stopBtn" style="background:#ef4444">' + ICONS.stop + ' ' + escHtml(t('stopBtn')) + '</button>'
        : '<button class="tf-btn" id="sendBtn" title="Send">' + ICONS.send + '</button>') +
      '    </div>' +
      '  </div>' +
      '  <div class="tf-split-resizer" id="splitResizer"></div>' +
      '  <div class="tf-reasoning-pane' + (reasoningPaneCollapsed ? ' collapsed' : '') + '" id="reasoningPane">' +
      '    <div class="tf-reasoning-header-bar">' +
      '      <div class="tf-reasoning-title">' + escHtml(t('reasoningStreamTitle')) + '</div>' +
      '      <button class="tf-icon-btn" id="reasoningToggle">' + (reasoningPaneCollapsed ? ICONS.play : ICONS.close) + '</button>' +
      '    </div>' +
      '    <div class="tf-reasoning-stream" id="reasoningStream">' + reasoningHtml + '</div>' +
      '  </div>' +
      '</div>';

    var box = content.querySelector('#chatBox');
    if (box) box.scrollTop = box.scrollHeight;

    var provSelect = content.querySelector('#chatProv');
    if (provSelect) {
      provSelect.onchange = function (e) {
        currentProvider = e.target.value;
        safeSet('turboforge_ai_prov', currentProvider);
        var p = PROVIDERS[currentProvider];
        if (p && p.models.length) { currentModel = p.models[0]; safeSet('turboforge_ai_model', currentModel); }
        renderWindowContent();
      };
    }

    var keyInp = content.querySelector('#chatKey');
    if (keyInp) {
      keyInp.onchange = function (e) { setProviderKey(prov.id, e.target.value); };
      keyInp.oninput = function (e) { setProviderKey(prov.id, e.target.value); };
    }

    var clearChatBtn = content.querySelector('#clearChatBtn');
    if (clearChatBtn) {
      clearChatBtn.onclick = function () {
        chatHistory = [];
        reasoningStream = [];
        persistChat();
        renderWindowContent();
      };
    }

    var stopBtn = content.querySelector('#stopBtn');
    if (stopBtn) {
      stopBtn.onclick = function () {
        if (abortController) { try { abortController.abort(); } catch (e) {} abortController = null; }
        isThinking = false;
        renderWindowContent();
      };
    }

    function doSend() {
      var inp = content.querySelector('#chatInput');
      var txt = inp ? inp.value.trim() : '';
      if (!txt || isThinking) return;
      isThinking = true;
      reasoningStream = [];
      renderWindowContent();
      sendChatMessage(txt).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        chatHistory.push({ role: 'assistant', content: '❌ ' + err.message });
        persistChat();
      }).then(function () {
        isThinking = false;
        renderWindowContent();
      });
    }

    var sendBtn = content.querySelector('#sendBtn');
    if (sendBtn) sendBtn.onclick = doSend;

    var chatInput = content.querySelector('#chatInput');
    if (chatInput) {
      chatInput.onkeydown = function (e) { if (e.key === 'Enter') doSend(); };
      chatInput.focus();
    }

    var resizer = content.querySelector('#splitResizer');
    var reasoningPane = content.querySelector('#reasoningPane');
    if (resizer && reasoningPane) {
      var startX, startWidth;
      function onMove(e) {
        var newWidth = Math.max(220, Math.min(480, startWidth - (e.clientX - startX)));
        reasoningPane.style.width = newWidth + 'px';
      }
      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      }
      resizer.onmousedown = function (e) {
        startX = e.clientX;
        startWidth = reasoningPane.offsetWidth;
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        e.preventDefault();
      };
    }

    var toggleBtn = content.querySelector('#reasoningToggle');
    if (toggleBtn) {
      toggleBtn.onclick = function () { reasoningPaneCollapsed = !reasoningPaneCollapsed; renderWindowContent(); };
    }

    bindActionButtons(content);
  }

  function bindActionButtons(content) {
    var execs = content.querySelectorAll('[data-exec]');
    for (var i = 0; i < execs.length; i++) {
      execs[i].onclick = function () {
        var act = JSON.parse(decodeURIComponent(this.getAttribute('data-exec')));
        applyAction(act);
        renderWindowContent();
      };
    }
    var revs = content.querySelectorAll('[data-revise]');
    for (var j = 0; j < revs.length; j++) {
      revs[j].onclick = function () {
        activeTab = 'ai';
        renderWindowContent();
        setTimeout(function () {
          var inp = turboForgeWindow && turboForgeWindow.getContentElement() ? turboForgeWindow.getContentElement().querySelector('#chatInput') : null;
          if (inp) { inp.value = 'BeaBea ơi, mình muốn điều chỉnh lại xíu: '; inp.focus(); }
        }, 50);
      };
    }
    var polls = content.querySelectorAll('.poll-opt');
    for (var k = 0; k < polls.length; k++) {
      polls[k].onclick = function () {
        var v = this.getAttribute('data-poll');
        var inp2 = content.querySelector('#chatInput');
        if (inp2) { inp2.value = v; inp2.focus(); }
      };
    }
  }

  function renderBlocksTab(content) {
    if (editingBlockIndex >= 0 && extData.blocks[editingBlockIndex]) {
      var blk = extData.blocks[editingBlockIndex];
      var argsJson = JSON.stringify(blk.args || {}, null, 2);
      content.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
        '  <h4 style="margin:0">' + escHtml(t('editManualBtn')) + ': <code>' + escHtml(blk.opcode) + '</code></h4>' +
        '  <button class="tf-btn tf-btn-secondary" id="cancelEditBtn">' + escHtml(t('cancelBtn')) + '</button>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
        '  <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">Opcode</label><input id="edOpcode" value="' + escHtml(blk.opcode) + '"></div>' +
        '  <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">Block Type</label>' +
        '    <select id="edType">' +
        ['COMMAND', 'REPORTER', 'BOOLEAN', 'HAT'].map(function (tp) {
          return '<option value="' + tp + '"' + (blk.type === tp ? ' selected' : '') + '>' + tp + '</option>';
        }).join('') +
        '    </select></div>' +
        '</div>' +
        '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">Block Text (e.g. say [MSG] for [SEC] secs)</label><input id="edText" value="' + escHtml(blk.text) + '"></div>' +
        '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">Arguments JSON</label><textarea id="edArgs" rows="3" style="font-family:monospace">' + escHtml(argsJson) + '</textarea></div>' +
        '<div style="flex:1;display:flex;flex-direction:column;min-height:140px"><label style="font-size:12px;font-weight:600;display:block;margin-bottom:4px">JavaScript Code Body</label><textarea id="edCode" style="flex:1;font-family:monospace;min-height:120px">' + escHtml(blk.code) + '</textarea></div>' +
        '<button class="tf-btn" id="saveBlockBtn" style="width:100%">' + ICONS.check + ' ' + escHtml(t('saveBlockBtn')) + '</button>';

      content.querySelector('#cancelEditBtn').onclick = function () { editingBlockIndex = -1; renderWindowContent(); };
      content.querySelector('#saveBlockBtn').onclick = function () {
        var parsedArgs = blk.args || {};
        try { parsedArgs = JSON.parse(content.querySelector('#edArgs').value || '{}'); }
        catch (e) { alert('JSON Arguments không hợp lệ: ' + e.message); return; }
        pushHistory();
        extData.blocks[editingBlockIndex] = {
          opcode: sanitizeId(content.querySelector('#edOpcode').value),
          type: content.querySelector('#edType').value,
          text: content.querySelector('#edText').value,
          args: parsedArgs,
          code: content.querySelector('#edCode').value
        };
        persistExtData();
        editingBlockIndex = -1;
        renderWindowContent();
      };
      return;
    }

    var list = extData.blocks.map(function (b, i) {
      return '<div class="tf-block-card"><div style="flex:1;min-width:0"><div style="display:flex;gap:6px;align-items:center;margin-bottom:4px;flex-wrap:wrap"><span style="background:var(--tf-code);color:#d9383a;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:600">' + escHtml(b.type) + '</span><strong style="font-family:monospace;font-size:13px">' + escHtml(b.opcode) + '</strong></div><div style="font-size:12px;color:var(--tf-mut);word-break:break-word">' + escHtml(b.text) + '</div></div><div style="display:flex;gap:4px;flex-shrink:0"><button class="tf-icon-btn" data-edit="' + i + '" title="' + escHtml(t('editManualBtn')) + '">' + ICONS.edit + '</button><button class="tf-icon-btn" data-fix="' + escHtml(b.opcode) + '" title="' + escHtml(t('editAiBtn')) + '">' + ICONS.magic + '</button><button class="tf-icon-btn" data-del="' + i + '" title="Xóa khối">' + ICONS.trash + '</button></div></div>';
    }).join('');
    if (!list) list = '<p style="color:var(--tf-mut);font-size:13px;text-align:center;padding:20px">' + escHtml(t('noBlocks')) + '</p>';

    content.innerHTML =
      '<div style="flex:1;overflow-y:auto;min-height:0">' + list + '</div>' +
      '<button class="tf-btn tf-btn-secondary" id="addBtn" style="margin-top:8px;width:100%">' + ICONS.plus + ' ' + escHtml(t('addBlockBtn')) + '</button>';

    var edits = content.querySelectorAll('[data-edit]');
    for (var eIdx = 0; eIdx < edits.length; eIdx++) {
      edits[eIdx].onclick = function () { editingBlockIndex = Number(this.getAttribute('data-edit')); renderWindowContent(); };
    }
    var dels = content.querySelectorAll('[data-del]');
    for (var i = 0; i < dels.length; i++) {
      dels[i].onclick = function () { pushHistory(); extData.blocks.splice(Number(this.getAttribute('data-del')), 1); persistExtData(); renderWindowContent(); };
    }
    var fixes = content.querySelectorAll('[data-fix]');
    for (var j = 0; j < fixes.length; j++) {
      fixes[j].onclick = function () { window.askAiFix(this.getAttribute('data-fix')); };
    }
    var addBtn = content.querySelector('#addBtn');
    if (addBtn) {
      addBtn.onclick = function () {
        pushHistory();
        extData.blocks.push({ opcode: 'block' + (extData.blocks.length + 1), type: 'COMMAND', text: 'khối mới [A]', args: { A: '10' }, code: 'console.log(args.A);' });
        persistExtData();
        editingBlockIndex = extData.blocks.length - 1;
        renderWindowContent();
      };
    }
  }

  function renderGeneralTab(content) {
    content.innerHTML =
      '<div style="margin-bottom:14px"><label style="font-size:12px;font-weight:600;display:block;margin-bottom:6px">' + escHtml(t('extId')) + '</label><input id="cfgId" value="' + escHtml(extData.id) + '"></div>' +
      '<div style="margin-bottom:14px"><label style="font-size:12px;font-weight:600;display:block;margin-bottom:6px">' + escHtml(t('extName')) + '</label><input id="cfgName" value="' + escHtml(extData.name) + '"></div>' +
      '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:6px">' + escHtml(t('extColor')) + '</label><input id="cfgColor" type="color" value="' + escHtml(extData.color) + '" style="height:44px;cursor:pointer"></div>';

    content.querySelector('#cfgId').onchange = function (e) { pushHistory(); extData.id = sanitizeId(e.target.value); persistExtData(); };
    content.querySelector('#cfgName').onchange = function (e) { pushHistory(); extData.name = e.target.value; persistExtData(); };
    content.querySelector('#cfgColor').onchange = function (e) { pushHistory(); extData.color = e.target.value; persistExtData(); };
  }

  function renderAiSettingsTab(content) {
    var provList = Object.keys(PROVIDERS).map(function (k) { return PROVIDERS[k]; });
    var prov = PROVIDERS[currentProvider] || PROVIDERS.pollinations;
    var provHtml = provList.map(function (p) {
      var lbl = p.id === 'custom' ? ('Custom: ' + customProviderName) : p.name;
      return '<option value="' + p.id + '"' + (currentProvider === p.id ? ' selected' : '') + '>' + escHtml(lbl) + '</option>';
    }).join('');
    var models = prov.models || [];
    var modelHtml = models.length
      ? models.map(function (m) { return '<option value="' + m + '"' + (currentModel === m ? ' selected' : '') + '>' + escHtml(m) + '</option>'; }).join('')
      : '<option value="custom">Custom Model ID</option>';

    content.innerHTML =
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      '  <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('aiProvider')) + '</label><select id="tfProvSelect">' + provHtml + '</select></div>' +
      '  <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('aiModel')) + '</label><select id="tfModelSelect"' + (!models.length ? ' disabled' : '') + '>' + modelHtml + '</select></div>' +
      '</div>' +
      (prov.id === 'custom'
        ? '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('customProviderName')) + '</label><input id="tfCustomName" value="' + escHtml(customProviderName) + '"></div>'
        : '') +
      '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('customModelPlaceholder')) + '</label><input id="tfCustomModel" value="' + escHtml(providerCustomModels[prov.id] || '') + '" placeholder="' + escHtml(models[0] || 'gpt-4o-mini / llama3.2') + '"></div>' +
      '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(prov.requiresKey ? t('aiApiKey', prov.name) : t('aiApiKeyOptional')) + '</label><input id="tfApiKey" type="password" value="' + escHtml(getProviderKey(prov.id)) + '" placeholder="' + (prov.requiresKey ? 'sk-... (bắt buộc)' : 'Không bắt buộc') + '"></div>' +
      '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('customEndpoint', prov.name)) + '</label><input id="tfEndpoint" value="' + escHtml(providerEndpoints[prov.id] || '') + '" placeholder="' + escHtml(prov.endpoint || 'https://api.example.com/v1/chat/completions') + '"></div>' +
      '<button class="tf-btn tf-btn-secondary" id="tfTestBtn">' + escHtml(t('testConnection')) + '</button>';

    content.querySelector('#tfProvSelect').onchange = function (e) {
      currentProvider = e.target.value; safeSet('turboforge_ai_prov', currentProvider);
      var p = PROVIDERS[currentProvider];
      if (p && p.models.length) { currentModel = p.models[0]; safeSet('turboforge_ai_model', currentModel); }
      renderWindowContent();
    };
    content.querySelector('#tfModelSelect').onchange = function (e) { currentModel = e.target.value; safeSet('turboforge_ai_model', currentModel); };
    var cn = content.querySelector('#tfCustomName');
    if (cn) cn.onchange = function (e) { customProviderName = e.target.value.trim() || 'My Custom AI'; safeSet('turboforge_custom_provider_name', customProviderName); };
    content.querySelector('#tfCustomModel').onchange = function (e) { providerCustomModels[prov.id] = e.target.value.trim(); safeSet('turboforge_custom_models', JSON.stringify(providerCustomModels)); };
    content.querySelector('#tfApiKey').onchange = function (e) { setProviderKey(prov.id, e.target.value); };
    content.querySelector('#tfEndpoint').onchange = function (e) { setProviderEndpoint(prov.id, e.target.value); };
    content.querySelector('#tfTestBtn').onclick = function () {
      var btn = this;
      btn.disabled = true; btn.textContent = '...';
      callAI([{ role: 'user', content: 'Reply with OK' }]).then(function () {
        alert('✅ ' + t('testSuccess') + ' (' + prov.name + ' / ' + getActiveModel(prov.id) + ')');
      }).catch(function (err) {
        alert('❌ ' + t('testFailed', err.message));
      }).finally(function () {
        btn.disabled = false; btn.textContent = t('testConnection');
      });
    };
  }

  function renderExportTab(content) {
    var code = buildExtensionCode();
    content.innerHTML =
      '<pre style="background:var(--tf-code);color:var(--tf-codetx);padding:14px;border-radius:8px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:12px;overflow:auto;flex:1;border:1px solid var(--tf-line);min-height:0;line-height:1.55"><code>' + escHtml(code) + '</code></pre>' +
      '<div style="display:flex;gap:8px;flex-shrink:0;margin-top:8px">' +
      '  <button class="tf-btn" id="runInject">' + ICONS.play + ' ' + escHtml(t('loadIntoEditor')) + '</button>' +
      '  <button class="tf-btn tf-btn-secondary" id="runCopy">' + ICONS.copy + ' ' + escHtml(t('copyCode')) + '</button>' +
      '  <button class="tf-btn tf-btn-secondary" id="runDl">' + ICONS.download + ' ' + escHtml(t('downloadFile')) + '</button>' +
      '</div>';

    content.querySelector('#runInject').onclick = function () {
      try {
        if (!Scratch.vm || !Scratch.vm.extensionManager || typeof Scratch.vm.extensionManager.loadExtensionURL !== 'function') {
          throw new Error('Không tìm thấy extensionManager của TurboWarp.');
        }
        var url = 'data:application/javascript,' + encodeURIComponent(code);
        var securityManager = Scratch.vm.extensionManager.securityManager;
        var prevGetSandboxMode = securityManager.getSandboxMode;
        securityManager.getSandboxMode = function (u) {
          if (u === url) return 'unsandboxed';
          return prevGetSandboxMode.call(securityManager, u);
        };
        Scratch.vm.extensionManager.loadExtensionURL(url).then(function () {
          alert('✨ Tuyệt vời! Tiện ích vừa được nạp trực tiếp vào danh sách khối lệnh của TURBO-IDE! 🐾');
        }).catch(function (err) {
          alert('Có lỗi khi nạp tiện ích: ' + (err && err.message ? err.message : err));
        }).finally(function () {
          securityManager.getSandboxMode = prevGetSandboxMode;
        });
      } catch (e) { alert('Có lỗi khi nạp tiện ích: ' + e.message); }
    };

    content.querySelector('#runCopy').onclick = function () {
      if (navigator.clipboard) navigator.clipboard.writeText(code).then(function () { alert('📋 Đã sao chép mã nguồn vào bộ nhớ tạm!'); });
    };

    content.querySelector('#runDl').onclick = function () {
      var blob = new Blob([code], { type: 'application/javascript' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (extData.id || 'extension') + '.js';
      a.click();
    };
  }

  function renderExtensionsTab(content) {
    content.innerHTML =
      '<div style="text-align:center;padding:40px 20px">' +
      '  <div style="font-size:48px;margin-bottom:16px">' + ICONS.puzzle + '</div>' +
      '  <h3 style="margin:0 0 8px;color:var(--tf-text)">' + escHtml(t('tabExtManager')) + '</h3>' +
      '  <p style="color:var(--tf-mut);margin:0 0 24px">Mở Manage Extensions của TurboWarp.</p>' +
      '  <button class="tf-btn" id="openExtManager" style="padding:12px 24px;font-size:14px">' + ICONS.plus + ' Mở Manage Extensions</button>' +
      '</div>';

    content.querySelector('#openExtManager').onclick = function () {
      try {
        if (turboForgeWindow) { turboForgeWindow.close(); turboForgeWindow = null; }
        var store = window.ReduxStore;
        if (store && store.dispatch) {
          store.dispatch({ type: 'scratch-gui/modals/OPEN_MODAL', modal: 'extensionManagerModal' });
        } else {
          alert('Không truy cập được Redux store. Dùng menu Tiện ích mở rộng trên toolbar.');
        }
      } catch (e) { alert('Lỗi: ' + e.message); }
    };
  }

  window.askAiFix = function (opcode) {
    activeTab = 'ai';
    renderWindowContent();
    setTimeout(function () {
      if (!turboForgeWindow) return;
      var contentEl = turboForgeWindow.getContentElement();
      if (!contentEl) return;
      var inp = contentEl.querySelector('#chatInput');
      if (inp) { inp.value = 'BeaBea ơi, xem giúp mình khối lệnh "' + opcode + '" với! Ý tưởng của mình là: '; inp.focus(); }
    }, 80);
  };

  function TurboForgePalette() {
    this.openStudio = function () { createTurboForgeWindow(); };
  }

  TurboForgePalette.prototype.getInfo = function () {
    return {
      id: 'turboforge',
      name: 'TurboForge',
      color1: '#d9383a',
      color2: '#c22d2f',
      color3: '#9e2426',
      menuIconURI: EXT_ICON_URL,
      blockIconURI: EXT_ICON_URL,
      blocks: [
        { blockType: Scratch.BlockType.BUTTON, text: t('openStudio'), func: 'openStudio' }
      ]
    };
  };

  try {
    Scratch.extensions.register(new TurboForgePalette());
  } catch (err) {
    console.warn('TurboForge register fail:', err);
  }
})(Scratch);
