// Name: BeaBea Coding Agent
// ID: beabeaCodingAgent
// Description: AI-powered coding agent studio with BeaBea 🐾
// By: TurboWS Team
// License: MIT
(function (Scratch) {
  'use strict';

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('BeaBea Coding Agent must run as an unsandboxed extension');
  }
  var BEABEA_AVATAR = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj5B9P3rcBo5LyTwTxJfq3G3gVy91qOqRr2dfINIllAxthS4AC8SsE34KxQ3npTNIttovPrutsTRbjyeOhyphenhyphendBJSO50FTuHLdbIbHvjjPQlanAU2gBCR-Ba5Yxgoky3tyFhQJekwj_s-Niua6Ufsw_pPM_xky2VqBGv3JAqYX14cNtiXmJSdq4v8s9cIcng/w212-h240-rw/image.svg';
  var EXT_ICON_URL = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgfPoFS0pjiggBvrXANMEnet5Vd3B1zdJPILcTmn9ggsc6pJoaxl_lpecbcpLmSLkDCxBq66FXCCx6kHkve7Ce8JesizXL0Nc7MagmkaS01N88tWoICEhd0N9YaTqFDYiiaqXRY3cb-ksMG6xXYw92pbFw-3uuSMU43tbsU8KeySwqG83kKW3xgEicNxb0/s1600-rw/image.png';

  // ---- Modular Kilocode-inspired subsystems loader ----
  var EXT_BASE_URL = (function () {
    try {
      var cur = document.currentScript && document.currentScript.src;
      if (cur) return cur.replace(/[^/?#]+([?#].*)?$/, '');
    } catch (e) {}
    return '/static/turboshare-extensions/BeaBeaCodingAgent/';
  })();
  var bbMods = (typeof window !== 'undefined' && window.__BeaBeaModules) ? window.__BeaBeaModules : {};
  if (typeof window !== 'undefined') window.__BeaBeaModules = bbMods;
  var bbModulesPromise = null;
  function loadSingleScriptModule(name) {
    if (bbMods[name]) return Promise.resolve(bbMods[name]);
    return new Promise(function (resolve) {
      try {
        var s = document.createElement('script');
        s.src = EXT_BASE_URL + 'modules/' + name + '.js';
        s.async = true;
        s.onload = function () { resolve(bbMods[name] || null); };
        s.onerror = function () {
          console.warn('[BeaBea] Failed to load module:', name);
          resolve(null);
        };
        document.head.appendChild(s);
      } catch (e) {
        resolve(null);
      }
    });
  }
  function ensureBeaBeaModules() {
    if (bbMods.prompts && bbMods.transport && bbMods.context && bbMods.guards && bbMods.tools && bbMods.features) {
      return Promise.resolve(bbMods);
    }
    if (!bbModulesPromise) {
      bbModulesPromise = Promise.all([
        loadSingleScriptModule('prompts'),
        loadSingleScriptModule('transport'),
        loadSingleScriptModule('context'),
        loadSingleScriptModule('guards'),
        loadSingleScriptModule('tools'),
        loadSingleScriptModule('features')
      ]).then(function () {
        if (typeof initModuleInstances === 'function') initModuleInstances();
        return bbMods;
      });
    }
    return bbModulesPromise;
  }
  ensureBeaBeaModules();

  var ICONS = {
    close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    minimize: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    restore: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>',
    send: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>',
    download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
    copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    sun: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line></svg>',
    moon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
    scan: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"></path><path d="M17 3h2a2 2 0 0 1 2 2v2"></path><path d="M21 17v2a2 2 0 0 1-2 2h-2"></path><path d="M7 21H5a2 2 0 0 1-2-2v-2"></path><line x1="7" y1="12" x2="17" y2="12"></line><line x1="12" y1="7" x2="12" y2="17"></line></svg>',
    magic: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4V2"></path><path d="M15 16v-2"></path><path d="M8 9h2"></path><path d="M20 9h2"></path><path d="M17.8 11.8L19 13"></path><path d="M15 9h0"></path><path d="M17.8 6.2L19 5"></path><path d="M3 21l9-9"></path><path d="M12.2 6.2L11 5"></path></svg>',
    settings: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
    sprite: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>',
    brush: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.06 11.9l8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"></path><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"></path></svg>',
    log: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>',
    eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
    turboforge: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h2z"></path><path d="M2 12a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2z"></path><path d="M22 12a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h2z"></path><path d="M12 22a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2z"></path></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
    code: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
    ask: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><path d="M12 17h.01"></path></svg>',
    debug: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.32 5H6.68a4 4 0 0 0-3.97 4.35L2.5 14.65A4 4 0 0 0 6.68 19H17.32a4 4 0 0 0 3.97-4.35L21.5 9.35a4 4 0 0 0-3.97-4.35Z"></path><path d="M12 2v4"></path><path d="M12 18v4"></path></svg>',
    plan: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="9" x2="15" y2="9"></line><line x1="9" y1="15" x2="15" y2="15"></line><line x1="9" y1="12" x2="15" y2="12"></line></svg>',
    brain: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5a3 3 0 1 0-3 3c0 1.5 1.5 2 3 2s3-.5 3-2a3 3 0 1 0-3-3z"></path><path d="M12 19a3 3 0 1 0 3-3c0 1.5-1.5 2-3 2s-3-.5-3-2a3 3 0 1 0 3 3z"></path><path d="M5 12a7 7 0 1 1 14 0"></path></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>',
    stop: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>',
    forward: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon><line x1="19" y1="3" x2="19" y2="21"></line></svg>',
    auto: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>',
    multiSelect: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect></svg>'
  };
  var TRANSLATIONS = {
    vi: {
      title: 'BeaBea Coding Agent',
      openStudio: 'Mở BeaBea Coding Agent',
      tabChat: 'Agent',
      tabSprites: 'Sprite & Context',
      tabLogs: 'Nhật ký (Logs)',
      tabSettings: 'Cài đặt',
      aiProvider: 'Dịch vụ AI (Provider)',
      aiModel: 'Model',
      customModelPlaceholder: 'Nhập tên model tùy chỉnh (tùy chọn)',
      apiKey: 'API Key ($1)',
      apiKeyOptional: 'API Key (tùy chọn cho provider này)',
      apiKeyMissing: 'Provider "$1" yêu cầu API Key. Vui lòng nhập API Key trong tab Cài đặt.',
      customEndpoint: 'Endpoint URL ($1)',
      customProviderName: 'Tên Custom Provider',
      testConnection: 'Kiểm tra kết nối',
      testSuccess: 'Kết nối thành công!',
      testFailed: 'Kết nối thất bại: $1',
      onDeviceStatusLabel: 'Trạng thái On-Device AI (Chrome/Edge)',
      onDeviceChecking: 'Đang kiểm tra khả năng chạy On-Device AI...',
      onDeviceReady: 'Sẵn sàng (Gemini Nano chạy trực tiếp trong trình duyệt)',
      onDeviceDownloadable: 'Khả dụng — cần tải model về trình duyệt',
      onDeviceDownloading: 'Đang tải model On-Device AI...',
      onDeviceUnavailable: 'Không khả dụng trên trình duyệt/thiết bị này',
      onDeviceCheckBtn: 'Kiểm tra / Tải model',
      aiThinking: 'BeaBea đang suy nghĩ',
      deepThinking: 'Đang suy nghĩ sâu...',
      retryAttempt: 'Thử lại lần $1/$2',
      maxRetriesReached: 'Đã thử $1 lần, không thể kết nối. Vui lòng thử lại sau.',
      promptPlaceholder: 'Yêu cầu BeaBea viết code, vẽ costume, sửa lỗi... (gõ @tên_sprite để chọn)',
      welcomeMsg: 'Hế lô bạn nha! ✨ Mình là **BeaBea** 🐾, AI Coding Agent trong Turbo-IDE.\n\nMình có thể:\n- 🧩 **Viết & chỉnh sửa khối lệnh** trực tiếp trên từng Sprite (`@Sprite1`)\n- 🎨 **Vẽ costume SVG / Pixel** cho bất kỳ Sprite nào\n- 🔧 **Đọc/ghi biến, list, thuộc tính** và chạy thử dự án\n- 👀 **Thu nhỏ cửa sổ** để bạn xem mình thao tác trực tiếp với hiệu ứng nổi bật!\n\nHãy chọn chế độ và nhắn yêu cầu cho mình nhé! 🌸',
      scanProjectBtn: 'Quét toàn bộ dự án',
      scanComplete: 'Đã quét xong $1 sprite(s)',
      spriteSelected: 'Đang chọn: $1',
      noSpritesFound: 'Không tìm thấy sprite nào',
      theme: 'Giao diện',
      darkTheme: 'Tối',
      lightTheme: 'Sáng',
      exportChat: 'Xuất chat',
      exportLogs: 'Xuất Log (.json)',
      exportLogsTxt: 'Xuất Log (.txt)',
      exportContext: 'Sao chép Context',
      clearHistory: 'Xóa lịch sử chat',
      clearLogs: 'Xóa Log',
      openInTurboForge: 'Mở TurboForge',
      settingsSaved: 'Đã lưu cài đặt',
      modelDeepSeek: 'DeepSeek',
      modelGroq: 'Groq (Llama)',
      modelOpenAI: 'OpenAI',
      modelPollinations: 'Pollinations (Miễn phí)',
      actionExecuted: 'Đã thực hiện: $1',
      actionFailed: 'Thất bại: $1',
      confirmAction: 'Bạn có chắc chắn muốn $1?',
      copiedContext: 'Đã sao chép ngữ cảnh sprite!',
      noReduxStore: 'Không truy cập được Redux store. Dùng menu Tiện ích mở rộng trên toolbar.',
      errorPrefix: 'Lỗi: ',
      actionAccept: 'Chấp nhận',
      actionRevise: 'Sửa lại',
      minimizeWatch: 'Thu nhỏ xem Agent',
      restoreWindow: 'Mở rộng',
      autoMinimizeLabel: 'Tự thu nhỏ khi Agent thao tác',
      highlightEffectsLabel: 'Hiệu ứng nổi bật khi Agent thao tác',
      autoMode: 'Tự động',
      autoModeOn: 'Tự động: BẬT',
      autoModeOff: 'Tự động: TẮT',
      stepOnce: 'Bước tiếp',
      stopAuto: 'Dừng',
      taskGoal: 'Mục tiêu tác vụ',
      taskProgress: 'Tiến độ',
      stepStatus: 'bước',
      stepCompleted: 'Hoàn thành',
      stepExecuting: 'Đang thực hiện',
      stepPending: 'Chờ thực hiện',
      stepFailed: 'Thất bại',
      confirmAutoMode: 'Bật chế độ tự động? BeaBea sẽ tự lập kế hoạch và thực hiện các bước liên tiếp.',
      autoConfirmActions: 'Tự động thực thi hành động (không cần hỏi lại)',
      autoConfirmOn: 'Bật',
      autoConfirmOff: 'Tắt',
      modeCode: 'Viết Code & Vẽ',
      modeAsk: 'Hỏi đáp',
      modeDebug: 'Gỡ lỗi',
      modePlan: 'Lập kế hoạch',
      stoppedByUser: '⏹ Đã dừng theo yêu cầu của bạn.',
      refreshModels: 'Làm mới Models',
      freeBadge: 'miễn phí',
      toggleKey: 'Hiển thị/ẩn Key',
      statusReady: 'Sẵn sàng',
      thoughtProcess: 'Luồng suy nghĩ',
      thoughtStreaming: 'Đang suy nghĩ...',
      greetingTitle: 'Chào bạn, hôm nay mình giúp gì được?',
      chipScan: 'Quét dự án',
      chipScanPrompt: 'Quét và tóm tắt toàn bộ các sprite và code hiện có trong dự án',
      chipMove: 'Thêm code di chuyển',
      chipMovePrompt: 'Hãy viết script di chuyển bằng phím mũi tên cho sprite đang chọn',
      chipCostume: 'Vẽ Costume',
      chipCostumePrompt: 'Hãy vẽ một costume SVG thật dễ thương cho sprite đang chọn',
      chipDebug: 'Sửa lỗi',
      chipDebugPrompt: 'Kiểm tra và sửa lỗi cho sprite đang chọn',
      contextTitle: 'Ngữ cảnh',
      contextEmpty: 'Gõ @tên_sprite hoặc nhấn nút chọn nhiều sprite để đính kèm ngữ cảnh.',
      selectMultiSprites: 'Chọn nhiều sprite',
      btnSelect: 'Chọn',
      btnSelected: 'Đã chọn',
      planCardTitle: 'Kế hoạch thực hiện ($1 bước)',
      planColTool: 'Công cụ',
      planColDesc: 'Mô tả',
      planApproveBtn: 'Chấp nhận Plan & Chuyển sang Code',
      batchCardTitle: 'Xác nhận hàng loạt ($1 hành động)',
      batchAcceptAll: 'Chấp nhận tất cả',
      checklistTitle: 'Danh sách nhiệm vụ',
      tabCheckpoints: 'Checkpoints',
      cpNote: 'Chỉ lưu trong bộ nhớ (in-memory only — mất khi tải lại trang). Tối đa $1 bản / 150 MB. Đang dùng: $2',
      cpCreateBtn: 'Tạo Checkpoint',
      cpEmpty: 'Chưa có checkpoint nào. Nhấn nút để tạo bản lưu tạm thời.',
      cpRevert: 'Khôi phục',
      cpDelete: 'Xóa',
      mcpTitle: 'MCP Servers (HTTP/SSE)',
      mcpNote: 'Lưu ý: Máy chủ MCP stdio cục bộ không thể chạy trực tiếp trong trình duyệt (chỉ hỗ trợ HTTP/SSE có bật CORS hoặc local proxy).',
      mcpEmpty: 'Chưa có MCP server nào.',
      mcpAddBtn: 'Thêm',
      mcpTestBtn: 'Test & Load Tools',
      mcpDelBtn: 'Xóa',
      mcpColEnable: 'Bật',
      mcpColName: 'ID / Tên',
      mcpColUrl: 'URL',
      mcpColTools: 'Tools',
      mcpColAction: 'Hành động',
      mcpNamePlaceholder: 'Tên (vd: my-mcp)',
      mcpTokenPlaceholder: 'Bearer token (tùy chọn)',
      logsEmpty: 'Chưa có log nào được ghi lại.',
      logAll: 'Tất cả',
      logSuccess: 'Thành công',
      logError: 'Lỗi',
      logWarn: 'Cảnh báo',
      maxAutoStepsLabel: 'Số bước tự động tối đa',
      keyRequiredPlaceholder: 'sk-... (bắt buộc)',
      keyOptionalPlaceholder: 'Không bắt buộc',
      enterGoalFirst: 'Vui lòng nhập mục tiêu tác vụ vào ô chat trước.',
      revisePrefix: 'BeaBea ơi, mình muốn điều chỉnh lại: ',
      revisePlanPrefix: 'BeaBea ơi, mình muốn điều chỉnh lại kế hoạch: ',
      blockedModeToast: 'Đã chặn ở chế độ $1',
      modelBadgeTooltip: 'Model đang dùng (đổi trong Cài đặt)',
      newTask: 'Task mới',
      tasksSidebar: 'Danh sách Task',
      untitledTask: 'Task mới',
      renameTask: 'Đổi tên',
      renamePrompt: 'Nhập tên mới cho task:',
      deleteTask: 'Xóa task',
      confirmDeleteTask: 'Bạn có chắc muốn xóa task "$1"?',
      toggleSidebar: 'Ẩn/hiện sidebar task',
      noTasksYet: 'Chưa có task nào',
      vmBusyWarning: 'Scratch VM đang bận thực thi một task khác ("$1"). Vui lòng chờ xong hoặc dừng task đó trước khi chỉnh sửa dự án.',
      stopBeforeSwitch: 'Task hiện tại đang chạy. Hãy dừng task trước khi chuyển sang task khác.',
      searchModelsPlaceholder: 'Tìm kiếm model...',
      noMatchingModels: 'Không tìm thấy model phù hợp',
      oauthTokenLabel: 'OAuth Access Token (Kilo Code — tùy chọn)',
      oauthTokenPlaceholder: 'Dán OAuth Access Token (hoặc để trống dùng free)',
      kiloLoginTitle: 'Đăng nhập Kilo Code (OAuth Access Token)',
      kiloLoginDesc: 'Bạn chưa đăng nhập nhà cung cấp AI nào. Bấm nút bên dưới để mở cổng đăng nhập Kilo Code và xác nhận mã, hoặc mở Cài đặt để chọn provider khác.',
      kiloLoginSaveSend: 'Lưu & Gửi ngay',
      kiloLoginOpenSettings: 'Mở Cài đặt',
      kiloLoginSkipFree: 'Bỏ qua (dùng miễn phí)',
      kiloLoginBtn: 'Đăng nhập bằng Kilo Code',
      kiloLoginOpening: 'Đang tạo mã đăng nhập Kilo Code...',
      kiloLoginInstruction: 'Mở liên kết bên dưới, đăng nhập tài khoản Kilo Code và xác nhận mã:',
      kiloLoginOpenLink: 'Mở trang đăng nhập Kilo Code ↗',
      kiloLoginWaiting: 'Đang chờ bạn xác nhận trên trình duyệt...',
      kiloLoginSuccess: 'Đã đăng nhập Kilo Code ($1)!',
      kiloLoginDenied: 'Bạn đã từ chối đăng nhập.',
      kiloLoginExpired: 'Mã đăng nhập đã hết hạn. Vui lòng thử lại.',
      kiloLoginCorsHint: 'Trình duyệt chặn CORS khi gọi api.kilo.ai. Bạn có thể mở app.kilo.ai/profile lấy token và dán thủ công bên dưới.',
      kiloManualFallback: 'Hoặc dán token thủ công (dự phòng)',
      kiloSignedInAs: 'Đã đăng nhập: $1',
      kiloSignOut: 'Đăng xuất',
      kiloCancel: 'Hủy',
      maxStepsReachedTitle: 'Đã đạt giới hạn $1 bước tự động.',
      continueStepsBtn: 'Tiếp tục (+10 bước)',
      parseErrorRetrying: 'Phát hiện lỗi định dạng tool call, đang yêu cầu AI sửa lại...',
      visionLabel: 'Hỗ trợ ảnh (Vision / Multimodal)',
      visionAuto: 'Tự động phát hiện',
      visionOn: 'Luôn bật (gửi ảnh cho model)',
      visionOff: 'Luôn tắt (chỉ gửi text)',
      visionSupported: 'Có hỗ trợ ảnh',
      visionUnsupported: 'Chỉ text (không gửi ảnh)',
      visionUnknown: 'Chưa rõ (mặc định an toàn: chỉ text)',
      visionFallbackToast: 'Model không hỗ trợ ảnh — đã chuyển sang chỉ text',
      autoTranslateEnLabel: 'Tự dịch yêu cầu người dùng sang tiếng Anh trước khi AI xử lý',
      translatingToEn: 'Đang dịch yêu cầu sang tiếng Anh...',
      translatedEnBadge: 'EN',
      msgCopy: 'Sao chép',
      msgDelete: 'Xóa tin nhắn này',
      msgTruncate: 'Xóa từ đây trở xuống',
      confirmTruncate: 'Xóa tin nhắn này và $1 tin nhắn phía sau?',
      planOverview: 'Tổng quan',
      planSprites: 'Sprites & Vai trò',
      planData: 'Biến & List',
      planScripts: 'Kiến trúc Script',
      planSteps: 'Các bước triển khai',
      planVerify: 'Tiêu chí kiểm thử',
      planApproveBtn: '🚀 Triển khai kế hoạch',
      planImplementedBadge: '✓ Đã bắt đầu triển khai',
      retryingTextOnly: 'Đang thử lại (bỏ ảnh)...',
      compactThresholdLabel: 'Ngưỡng tự động tóm tắt ngữ cảnh (%)',
      askDestructiveLabel: 'Luôn hỏi xác nhận trước khi xóa sprite / clear scripts',
      askMcpLabel: 'Luôn hỏi xác nhận trước khi gọi MCP tool',
      compactNowBtn: 'Nén',
      compactNowTitle: 'Tóm tắt ngữ cảnh ngay để tiết kiệm token',
      compactingStatus: 'Đang nén ngữ cảnh...',
      compactionDividerLabel: 'Đã tóm tắt ngữ cảnh (tiết kiệm ~$1 token)',
      stallWarning: 'Phản hồi chậm (>10s chưa có chunk mới)...',
      doomLoopTitle: 'Phát hiện lặp vô hạn ($1)',
      doomLoopDesc: 'BeaBea vừa gọi "$1" $2 lần liên tiếp với cùng tham số.',
      doomLoopAllowOnce: 'Cho phép 1 lần',
      permAllowAlways: 'Luôn cho phép (phiên này)',
      permAskTitle: 'Yêu cầu quyền thực thi: $1',
      incompleteRetryStatus: 'Phản hồi rỗng/bị ngắt, đang thử lại ($1/$2)...',
      retryingWithDelay: 'Lỗi tạm thời — thử lại sau $1s ($2/$3)...',
      toolModeLabel: 'Chế độ Tool Calling',
      toolModeAuto: 'Tự động (Native nếu hỗ trợ, fallback XML)',
      toolModeNative: 'Luôn dùng Native tool_calls',
      toolModeXml: 'Chỉ dùng XML <action>',
      hideTrainingModelsLabel: 'Ẩn model có thể dùng prompt để train (Kilo Gateway)',
      enhancePromptTitle: 'Cải thiện prompt bằng AI (không gửi ngay)',
      enhancingPrompt: 'Đang tối ưu prompt...',
      queuedBadge: 'Đang chờ: $1 yêu cầu',
      queuedToast: 'Đã xếp hàng — sẽ gửi ngay khi BeaBea xong lượt này',
      resumeBtn: '▶ Tiếp tục tác vụ',
      draftingToolStatus: 'Đang soạn tool: $1...',
      nativeFallbackToast: 'Model không hỗ trợ native tools — đã chuyển sang XML'
    },
    en: {
      title: 'BeaBea Coding Agent',
      openStudio: 'Open BeaBea Coding Agent',
      tabChat: 'Agent',
      tabSprites: 'Sprites & Context',
      tabLogs: 'Logs',
      tabSettings: 'Settings',
      aiProvider: 'AI Provider',
      aiModel: 'Model',
      customModelPlaceholder: 'Custom model ID (optional)',
      apiKey: 'API Key ($1)',
      apiKeyOptional: 'API Key (optional for this provider)',
      apiKeyMissing: 'Provider "$1" requires an API Key. Please set it in Settings.',
      customEndpoint: 'Endpoint URL ($1)',
      customProviderName: 'Custom Provider Name',
      testConnection: 'Test Connection',
      testSuccess: 'Connection successful!',
      testFailed: 'Connection failed: $1',
      onDeviceStatusLabel: 'On-Device AI Status (Chrome/Edge)',
      onDeviceChecking: 'Checking On-Device AI availability...',
      onDeviceReady: 'Ready (runs locally in browser)',
      onDeviceDownloadable: 'Available — model download required',
      onDeviceDownloading: 'Downloading On-Device AI model...',
      onDeviceUnavailable: 'Unavailable on this browser/device',
      onDeviceCheckBtn: 'Check / Download Model',
      aiThinking: 'BeaBea is thinking',
      deepThinking: 'Thinking deeply...',
      retryAttempt: 'Retry attempt $1/$2',
      maxRetriesReached: 'Failed after $1 retries. Please try again later.',
      promptPlaceholder: 'Ask BeaBea to write blocks, draw costumes, debug... (@sprite_name to target)',
      welcomeMsg: 'Hi there! ✨ I am **BeaBea** 🐾, your AI Coding Agent in Turbo-IDE.\n\nI can:\n- 🧩 **Write & edit Scratch blocks** on any Sprite (`@Sprite1`)\n- 🎨 **Draw SVG / Canvas costumes** for any Sprite\n- 🔧 **Read/write variables, lists, properties** & run the project\n- 👀 **Minimize to a floating HUD** so you can watch live highlights!\n\nPick a mode and tell me what to build! 🌸',
      scanProjectBtn: 'Scan Entire Project',
      scanComplete: 'Scanned $1 sprite(s)',
      spriteSelected: 'Selected: $1',
      noSpritesFound: 'No sprites found',
      theme: 'Theme',
      darkTheme: 'Dark',
      lightTheme: 'Light',
      exportChat: 'Export Chat',
      exportLogs: 'Export Logs (.json)',
      exportLogsTxt: 'Export Logs (.txt)',
      exportContext: 'Copy Context',
      clearHistory: 'Clear Chat',
      clearLogs: 'Clear Logs',
      openInTurboForge: 'Open TurboForge',
      settingsSaved: 'Settings saved',
      modelDeepSeek: 'DeepSeek',
      modelGroq: 'Groq (Llama)',
      modelOpenAI: 'OpenAI',
      modelPollinations: 'Pollinations (Free)',
      actionExecuted: 'Executed: $1',
      actionFailed: 'Failed: $1',
      confirmAction: 'Are you sure you want to $1?',
      copiedContext: 'Context copied!',
      noReduxStore: 'Cannot access Redux store. Use Extensions menu on toolbar.',
      errorPrefix: 'Error: ',
      actionAccept: 'Accept',
      actionRevise: 'Revise',
      minimizeWatch: 'Minimize to Watch',
      restoreWindow: 'Restore',
      autoMinimizeLabel: 'Auto-minimize when Agent acts',
      highlightEffectsLabel: 'Highlight effects on Agent edits',
      autoMode: 'Auto',
      autoModeOn: 'Auto: ON',
      autoModeOff: 'Auto: OFF',
      stepOnce: 'Step',
      stopAuto: 'Stop',
      taskGoal: 'Task Goal',
      taskProgress: 'Progress',
      stepStatus: 'steps',
      stepCompleted: 'Completed',
      stepExecuting: 'Executing',
      stepPending: 'Pending',
      stepFailed: 'Failed',
      confirmAutoMode: 'Enable auto mode? BeaBea will plan and execute steps automatically.',
      autoConfirmActions: 'Auto-execute actions without asking',
      autoConfirmOn: 'On',
      autoConfirmOff: 'Off',
      modeCode: 'Code & Draw',
      modeAsk: 'Ask',
      modeDebug: 'Debug',
      modePlan: 'Plan',
      stoppedByUser: '⏹ Stopped by user.',
      refreshModels: 'Refresh Models',
      freeBadge: 'free',
      toggleKey: 'Show/Hide Key',
      statusReady: 'Ready',
      thoughtProcess: 'Thought process',
      thoughtStreaming: 'Thinking...',
      greetingTitle: 'How can I help you build today?',
      chipScan: 'Scan Project',
      chipScanPrompt: 'Scan and summarize all sprites and scripts in this project',
      chipMove: 'Add Movement',
      chipMovePrompt: 'Write an arrow-key movement script for the selected sprite',
      chipCostume: 'Draw Costume',
      chipCostumePrompt: 'Draw a cute SVG costume for the selected sprite',
      chipDebug: 'Fix Bugs',
      chipDebugPrompt: 'Inspect and fix bugs on the selected sprite',
      contextTitle: 'Context',
      contextEmpty: 'Type @sprite_name or click the multi-select button to attach target sprites.',
      selectMultiSprites: 'Select multiple sprites',
      btnSelect: 'Select',
      btnSelected: 'Selected',
      planCardTitle: 'Execution Plan ($1 steps)',
      planColTool: 'Tool',
      planColDesc: 'Description',
      planApproveBtn: 'Accept Plan & Switch to Code',
      batchCardTitle: 'Batch Confirmation ($1 actions)',
      batchAcceptAll: 'Accept All',
      checklistTitle: 'Task Checklist',
      tabCheckpoints: 'Checkpoints',
      cpNote: 'In-memory only — cleared on refresh. Max $1 entries / 150 MB. Using: $2',
      cpCreateBtn: 'Create Checkpoint',
      cpEmpty: 'No checkpoints yet. Click the button above to create a snapshot.',
      cpRevert: 'Revert',
      cpDelete: 'Delete',
      mcpTitle: 'MCP Servers (HTTP/SSE)',
      mcpNote: 'Note: Local stdio MCP servers cannot run directly in the browser (CORS-enabled HTTP/SSE or a local proxy only).',
      mcpEmpty: 'No MCP servers configured.',
      mcpAddBtn: 'Add',
      mcpTestBtn: 'Test & Load Tools',
      mcpDelBtn: 'Delete',
      mcpColEnable: 'On',
      mcpColName: 'ID / Name',
      mcpColUrl: 'URL',
      mcpColTools: 'Tools',
      mcpColAction: 'Action',
      mcpNamePlaceholder: 'Name (e.g. my-mcp)',
      mcpTokenPlaceholder: 'Bearer token (optional)',
      logsEmpty: 'No logs recorded yet.',
      logAll: 'All',
      logSuccess: 'Success',
      logError: 'Error',
      logWarn: 'Warning',
      maxAutoStepsLabel: 'Max Auto Steps',
      keyRequiredPlaceholder: 'sk-... (required)',
      keyOptionalPlaceholder: 'Optional',
      enterGoalFirst: 'Please enter a task goal in the chat box first.',
      revisePrefix: 'Please revise this action: ',
      revisePlanPrefix: 'Please revise the plan: ',
      blockedModeToast: 'Blocked in $1 mode',
      modelBadgeTooltip: 'Active model (change in Settings)',
      newTask: 'New task',
      tasksSidebar: 'Tasks',
      untitledTask: 'New task',
      renameTask: 'Rename',
      renamePrompt: 'Enter a new title for this task:',
      deleteTask: 'Delete task',
      confirmDeleteTask: 'Delete task "$1"?',
      toggleSidebar: 'Toggle task sidebar',
      noTasksYet: 'No tasks yet',
      vmBusyWarning: 'Scratch VM is currently busy with another task ("$1"). Wait for it to finish or stop it before mutating the project.',
      stopBeforeSwitch: 'The current task is still running. Please stop it before switching tasks.',
      searchModelsPlaceholder: 'Search models...',
      noMatchingModels: 'No matching models',
      oauthTokenLabel: 'OAuth Access Token (Kilo Code — optional)',
      oauthTokenPlaceholder: 'Paste OAuth Access Token (or leave empty for free)',
      kiloLoginTitle: 'Sign in to Kilo Code (OAuth Access Token)',
      kiloLoginDesc: 'No AI provider is configured yet. Click below to open the Kilo Code login popup and approve the code, or open Settings to choose another provider.',
      kiloLoginSaveSend: 'Save & Send',
      kiloLoginOpenSettings: 'Open Settings',
      kiloLoginSkipFree: 'Skip (use free tier)',
      kiloLoginBtn: 'Sign in with Kilo Code',
      kiloLoginOpening: 'Requesting Kilo Code login code...',
      kiloLoginInstruction: 'Open the link below, sign in to Kilo Code, and approve this code:',
      kiloLoginOpenLink: 'Open Kilo Code Login ↗',
      kiloLoginWaiting: 'Waiting for browser approval...',
      kiloLoginSuccess: 'Signed in to Kilo Code ($1)!',
      kiloLoginDenied: 'Login was denied.',
      kiloLoginExpired: 'Login code expired. Please try again.',
      kiloLoginCorsHint: 'Browser CORS blocked api.kilo.ai. You can copy a token from app.kilo.ai/profile and paste it below.',
      kiloManualFallback: 'Or paste token manually (fallback)',
      kiloSignedInAs: 'Signed in: $1',
      kiloSignOut: 'Sign out',
      kiloCancel: 'Cancel',
      maxStepsReachedTitle: 'Reached the limit of $1 automatic steps.',
      continueStepsBtn: 'Continue (+10 steps)',
      parseErrorRetrying: 'Malformed tool call detected, asking AI to fix...',
      visionLabel: 'Image Input (Vision / Multimodal)',
      visionAuto: 'Auto-detect',
      visionOn: 'Force ON (send screenshots)',
      visionOff: 'Force OFF (text-only)',
      visionSupported: 'Vision supported',
      visionUnsupported: 'Text-only (no images)',
      visionUnknown: 'Unknown (safe text-only)',
      visionFallbackToast: 'Model rejected image — retried text-only',
      autoTranslateEnLabel: 'Auto-translate user requests to English before reasoning',
      translatingToEn: 'Translating request to English...',
      translatedEnBadge: 'EN',
      msgCopy: 'Copy',
      msgDelete: 'Delete message',
      msgTruncate: 'Delete from here down',
      confirmTruncate: 'Delete this message and $1 following message(s)?',
      planOverview: 'Overview',
      planSprites: 'Sprites & Roles',
      planData: 'Variables & Lists',
      planScripts: 'Script Architecture',
      planSteps: 'Implementation Steps',
      planVerify: 'Verification Criteria',
      planApproveBtn: '🚀 Implement Plan',
      planImplementedBadge: '✓ Implementation started',
      retryingTextOnly: 'Retrying without image...',
      compactThresholdLabel: 'Auto-compaction threshold (%)',
      askDestructiveLabel: 'Always ask before deleting sprites / clearing scripts',
      askMcpLabel: 'Always ask before calling MCP tools',
      compactNowBtn: 'Compact',
      compactNowTitle: 'Summarize context now to save tokens',
      compactingStatus: 'Compacting context...',
      compactionDividerLabel: 'Context compacted (saved ~$1 tokens)',
      stallWarning: 'Slow response (>10s without new chunk)...',
      doomLoopTitle: 'Doom loop detected ($1)',
      doomLoopDesc: 'BeaBea called "$1" $2 consecutive times with identical args.',
      doomLoopAllowOnce: 'Allow once',
      permAllowAlways: 'Always allow (this session)',
      permAskTitle: 'Permission required: $1',
      incompleteRetryStatus: 'Empty/incomplete reply, retrying ($1/$2)...',
      retryingWithDelay: 'Transient error — retrying in $1s ($2/$3)...',
      toolModeLabel: 'Tool Calling Mode',
      toolModeAuto: 'Auto (Native when supported, XML fallback)',
      toolModeNative: 'Force Native tool_calls',
      toolModeXml: 'XML <action> only',
      hideTrainingModelsLabel: 'Hide models that may train on prompts (Kilo Gateway)',
      enhancePromptTitle: 'Enhance draft prompt with AI (without sending)',
      enhancingPrompt: 'Enhancing prompt...',
      queuedBadge: 'Queued: $1 prompt(s)',
      queuedToast: 'Queued — will send automatically after current turn',
      resumeBtn: '▶ Resume task',
      draftingToolStatus: 'Drafting tool: $1...',
      nativeFallbackToast: 'Model rejected native tools — fell back to XML'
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
  function t(key, a1, a2) {
    var lang = getLocale();
    var str = (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.en[key] || key;
    if (a1 !== undefined) str = String(str).split('$1').join(String(a1));
    if (a2 !== undefined) str = String(str).split('$2').join(String(a2));
    return str;
  }
  var chatHistory = [];
  var actionHistory = [];
  var agentLogs = [];
  var taskQueue = [];

  try {
    var savedChat = localStorage.getItem('beabea_chat_history');
    if (savedChat) {
      var parsedChat = JSON.parse(savedChat);
      if (Array.isArray(parsedChat)) chatHistory = parsedChat.filter(function (m) { return m && !m.isThinking; }).slice(-80);
    }
  } catch (e) {}

  try {
    var savedActions = localStorage.getItem('beabea_action_history');
    if (savedActions) {
      var parsedActions = JSON.parse(savedActions);
      if (Array.isArray(parsedActions)) actionHistory = parsedActions.slice(-150);
    }
  } catch (e) {}

  try {
    var savedLogs = localStorage.getItem('beabea_agent_logs');
    if (savedLogs) {
      var parsedLogs = JSON.parse(savedLogs);
      if (Array.isArray(parsedLogs)) agentLogs = parsedLogs.slice(-300);
    }
  } catch (e) {}

  try {
    var savedTasks = localStorage.getItem('beabea_task_queue');
    var parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];
    if (Array.isArray(parsedTasks)) taskQueue = parsedTasks.slice(-50);
  } catch (e) {}

  function persistChatHistory() {
    try {
      var clean = cleanMessagesForStorage(chatHistory);
      localStorage.setItem('beabea_chat_history', JSON.stringify(clean));
      if (typeof saveActiveSessionSnapshot === 'function') {
        saveActiveSessionSnapshot();
      }
    } catch (e) {}
  }

  function persistActionHistory() {
    try {
      localStorage.setItem('beabea_action_history', JSON.stringify(actionHistory.slice(-150)));
    } catch (e) {}
  }

  function addAgentLog(level, actionType, targetSprite, summary, details) {
    var entry = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      time: new Date().toISOString(),
      level: level || 'info', // 'info' | 'success' | 'error' | 'warn'
      action: actionType || 'system',
      sprite: targetSprite || '-',
      summary: String(summary || ''),
      details: details !== undefined ? String(details).slice(0, 800) : ''
    };
    agentLogs.push(entry);
    if (agentLogs.length > 300) agentLogs = agentLogs.slice(-300);
    try {
      localStorage.setItem('beabea_agent_logs', JSON.stringify(agentLogs));
    } catch (e) {}
    if (beabeaWindow && activeTab === 'logs') {
      var tabEl = beabeaWindow.getContentElement() && beabeaWindow.getContentElement().querySelector('#tabContent');
      if (tabEl) renderLogsTab(tabEl);
    }
    return entry;
  }

  var isProcessing = false;
  var abortController = null;
  var streamingTimers = [];
  var currentTheme = safeGet('beabea_theme', 'dark');
  var activeTab = 'chat';
  var logFilter = 'all';
  var retryCount = 0;
  var maxRetries = 5;
  var compactionThreshold = Math.min(95, Math.max(40, parseInt(safeGet('beabea_compact_threshold', '80'), 10) || 80));
  var askDestructiveActions = safeGet('beabea_ask_destructive', 'false') === 'true';
  var askMcpActions = safeGet('beabea_ask_mcp', 'true') === 'true';
  var toolMode = safeGet('beabea_tool_mode', 'auto'); // 'auto' | 'native' | 'xml'
  var hideTrainingModels = safeGet('beabea_hide_training_models', 'false') === 'true';
  var nativeToolUnsupported = {};
  var failedModelsMap = {};
  var promptQueue = [];
  var titleAttempts = {};
  var projectMemoryStore = {};
  try {
    var savedMem = JSON.parse(safeGet('beabea_project_memory_v1', '{}'));
    if (savedMem && typeof savedMem === 'object') projectMemoryStore = savedMem;
  } catch (e) {}
  function getCurrentProjectKey() {
    if (!bbMods.features || !bbMods.features.computeProjectKey) return 'proj_default';
    try {
      var names = getAllSpritesData().map(function (s) { return s.name; });
      return bbMods.features.computeProjectKey(names);
    } catch (e) { return 'proj_default'; }
  }
  function persistProjectMemory() {
    safeSet('beabea_project_memory_v1', JSON.stringify(projectMemoryStore));
  }
  var lastModeForReminder = safeGet('beabea_last_mode', '');
  var compactedSummary = '';
  var lastReportedInputTokens = 0;
  var sessionTokens = { input: 0, output: 0, reasoning: 0, cacheRead: 0 };
  var sessionAllows = {};
  var lastMetricsRate = null;
  var outputStore = null;
  var doomLoopGuard = null;
  var malformedToolGuard = null;
  function initModuleInstances() {
    if (!outputStore && bbMods.context && bbMods.context.createOutputStore) {
      outputStore = bbMods.context.createOutputStore();
    }
    if (!doomLoopGuard && bbMods.guards && bbMods.guards.createDoomLoopGuard) {
      doomLoopGuard = bbMods.guards.createDoomLoopGuard(3);
    }
    if (!malformedToolGuard && bbMods.guards && bbMods.guards.createMalformedToolGuard) {
      malformedToolGuard = bbMods.guards.createMalformedToolGuard(3);
    }
  }
  initModuleInstances();
  var beabeaWindow = null;
  var isMinimizedHUD = false;
  var miniHudEl = null;
  var miniHudMoveListener = null;
  var miniHudUpListener = null;
  var cssInjected = false;
  var selectedSpriteName = null;
  var selectedSpriteNames = [];
  var PROVIDERS = {
    pollinations: {
      id: 'pollinations',
      name: 'Pollinations (Miễn phí / Default)',
      format: 'openai',
      requiresKey: false,
      endpoint: 'https://text.pollinations.ai/openai',
      modelsEndpoint: 'https://text.pollinations.ai/models',
      models: ['openai', 'qwen-coder', 'mistral', 'deepseek', 'llama']
    },
    ondevice: {
      id: 'ondevice',
      name: 'On-Device AI (Chrome / Edge)',
      format: 'ondevice',
      requiresKey: false,
      endpoint: 'browser://on-device',
      models: ['gemini-nano']
    },
    openai: {
      id: 'openai',
      name: 'OpenAI (GPT)',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.openai.com/v1/chat/completions',
      modelsEndpoint: 'https://api.openai.com/v1/models',
      models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1', 'o3-mini']
    },
    anthropic: {
      id: 'anthropic',
      name: 'Anthropic (Claude)',
      format: 'anthropic',
      requiresKey: true,
      endpoint: 'https://api.anthropic.com/v1/messages',
      modelsEndpoint: 'https://api.anthropic.com/v1/models',
      models: ['claude-3-7-sonnet-latest', 'claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest']
    },
    gemini: {
      id: 'gemini',
      name: 'Google Gemini',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      modelsEndpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/models',
      models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash']
    },
    deepseek: {
      id: 'deepseek',
      name: 'DeepSeek',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.deepseek.com/v1/chat/completions',
      modelsEndpoint: 'https://api.deepseek.com/v1/models',
      models: ['deepseek-chat', 'deepseek-reasoner']
    },
    groq: {
      id: 'groq',
      name: 'Groq',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.groq.com/openai/v1/chat/completions',
      modelsEndpoint: 'https://api.groq.com/openai/v1/models',
      models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768']
    },
    openrouter: {
      id: 'openrouter',
      name: 'OpenRouter',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      modelsEndpoint: 'https://openrouter.ai/api/v1/models',
      models: ['anthropic/claude-3.5-sonnet', 'openai/gpt-4o-mini', 'google/gemini-2.5-flash', 'deepseek/deepseek-chat']
    },
    xai: {
      id: 'xai',
      name: 'xAI (Grok)',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.x.ai/v1/chat/completions',
      modelsEndpoint: 'https://api.x.ai/v1/models',
      models: ['grok-3-mini', 'grok-3', 'grok-2-latest']
    },
    mistral: {
      id: 'mistral',
      name: 'Mistral AI',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://api.mistral.ai/v1/chat/completions',
      modelsEndpoint: 'https://api.mistral.ai/v1/models',
      models: ['mistral-small-latest', 'codestral-latest', 'mistral-large-latest']
    },
    ollama: {
      id: 'ollama',
      name: 'Ollama (Local)',
      format: 'openai',
      requiresKey: false,
      endpoint: 'http://localhost:11434/v1/chat/completions',
      modelsEndpoint: 'http://localhost:11434/v1/models',
      models: ['qwen2.5-coder:7b', 'llama3.2', 'deepseek-r1:8b']
    },
    custom: {
      id: 'custom',
      name: 'Custom Provider (OpenAI-Compatible)',
      format: 'openai',
      requiresKey: false,
      endpoint: '',
      modelsEndpoint: '',
      models: []
    },
    kilogateway: {
      id: 'kilogateway',
      name: 'Kilo Code (OAuth Access Token)',
      format: 'openai',
      requiresKey: false,
      isOAuth: true,
      endpoint: 'https://ai-gateway.kilo.ai/api/v1/chat/completions',
      modelsEndpoint: 'https://ai-gateway.kilo.ai/api/v1/models',
      models: ['kilo-auto/free', 'kilo-auto/balanced', 'kilo-auto/efficient', 'kilo-auto/frontier', 'anthropic/claude-sonnet-4.6', 'openai/gpt-5.4-mini', 'google/gemini-2.5-flash', 'deepseek/deepseek-v3.2']
    },
    kilogateway_apikey: {
      id: 'kilogateway_apikey',
      name: 'Kilo Code (API Key)',
      format: 'openai',
      requiresKey: true,
      endpoint: 'https://ai-gateway.kilo.ai/api/v1/chat/completions',
      modelsEndpoint: 'https://ai-gateway.kilo.ai/api/v1/models',
      models: ['kilo-auto/free', 'kilo-auto/balanced', 'kilo-auto/efficient', 'kilo-auto/frontier', 'anthropic/claude-sonnet-4.6', 'openai/gpt-5.4-mini', 'google/gemini-2.5-flash', 'deepseek/deepseek-v3.2']
    },
    lmstudio: {
      id: 'lmstudio',
      name: 'LM Studio (Local)',
      format: 'openai',
      requiresKey: false,
      endpoint: 'http://localhost:1234/v1/chat/completions',
      modelsEndpoint: 'http://localhost:1234/v1/models',
      models: ['local-model']
    }
  };

  var currentProvider = safeGet('beabea_provider', 'kilogateway');
  if (!PROVIDERS[currentProvider]) currentProvider = 'kilogateway';
  var currentModel = safeGet('beabea_model', 'kilo-auto/free');
  if (currentModel === 'openai-reasoning') currentModel = 'openai';

  var providerApiKeys = {};
  var providerEndpoints = {};
  var providerCustomModels = {};
  try { providerApiKeys = JSON.parse(safeGet('beabea_api_keys', '{}')) || {}; } catch (e) { providerApiKeys = {}; }
  try { providerEndpoints = JSON.parse(safeGet('beabea_endpoints', '{}')) || {}; } catch (e) { providerEndpoints = {}; }
  try { providerCustomModels = JSON.parse(safeGet('beabea_custom_models', '{}')) || {}; } catch (e) { providerCustomModels = {}; }
  var legacyKey = safeGet('beabea_api_key', '');
  if (legacyKey && currentProvider !== 'pollinations' && !providerApiKeys[currentProvider]) {
    providerApiKeys[currentProvider] = legacyKey;
  }
  var customProviderName = safeGet('beabea_custom_provider_name', 'My Custom AI');
  var MAX_CHECKPOINTS = 15;
  var MAX_CHECKPOINT_BYTES = 150 * 1024 * 1024;
  var providerModels = {};
  var providerDiscoveredModels = {};
  try {
    var savedDiscovered = JSON.parse(safeGet('beabea_discovered_models', '{}'));
    if (savedDiscovered && typeof savedDiscovered === 'object') providerDiscoveredModels = savedDiscovered;
  } catch (e) {}

  function persistDiscoveredModels() {
    try { safeSet('beabea_discovered_models', JSON.stringify(providerDiscoveredModels)); } catch (e) {}
  }

  function getProviderModelsEndpoint(pid) {
    var p = PROVIDERS[pid];
    if (!p || p.format === 'ondevice') return '';
    if (p.modelsEndpoint) return p.modelsEndpoint;
    var ep = getProviderEndpoint(pid);
    if (!ep) return '';
    if (/\/chat\/completions\/?$/i.test(ep)) return ep.replace(/\/chat\/completions\/?$/i, '/models');
    if (/\/messages\/?$/i.test(ep)) return ep.replace(/\/messages\/?$/i, '/models');
    if (/\/v1\/?$/i.test(ep)) return ep.replace(/\/?$/, '/models');
    return '';
  }

  function fetchModelsForProvider(pid, silent) {
    var p = PROVIDERS[pid];
    if (!p || p.format === 'ondevice') return Promise.resolve([]);
    var modelsUrl = getProviderModelsEndpoint(pid);
    if (!modelsUrl) return Promise.reject(new Error('No models endpoint for ' + (p.name || pid)));
    var apiKey = getProviderKey(pid);
    if (p.requiresKey && !apiKey) {
      return Promise.reject(new Error(t('apiKeyMissing', p.name)));
    }
    var headers = { Accept: 'application/json' };
    if (p.format === 'anthropic') {
      headers['x-api-key'] = apiKey;
      headers['anthropic-version'] = '2023-06-01';
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
    } else if (apiKey) {
      headers.Authorization = 'Bearer ' + apiKey;
    }
    return fetch(modelsUrl, { method: 'GET', headers: headers })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        var arr = [];
        if (Array.isArray(data)) arr = data;
        else if (data && Array.isArray(data.data)) arr = data.data;
        else if (data && Array.isArray(data.models)) arr = data.models;
        var seen = {};
        var models = [];
        arr.forEach(function (item) {
          if (!item) return;
          var mid = typeof item === 'string' ? item : (item.id || item.name || '');
          if (!mid) return;
          mid = String(mid).replace(/^models\//, '');
          if (seen[mid]) return;
          seen[mid] = true;
          var isFree = !!(item.isFree || item.is_free || mid.indexOf(':free') !== -1 ||
            (item.pricing && Number(item.pricing.prompt) === 0 && Number(item.pricing.completion) === 0) ||
            pid === 'pollinations' || pid === 'ollama' || pid === 'lmstudio');
          var displayName = (typeof item === 'object' && item.display_name) ? item.display_name : '';
          var visionMeta = extractModelVisionMeta(item, pid, mid);
          models.push({ id: mid, name: displayName, isFree: isFree, vision: visionMeta });
        });
        if (!models.length) throw new Error('Server returned empty model list');
        providerDiscoveredModels[pid] = { models: models, fetchedAt: Date.now(), error: null };
        persistDiscoveredModels();
        if (!providerModels[pid] || !seen[providerModels[pid]]) {
          if (!providerModels[pid]) {
            providerModels[pid] = models[0].id;
            safeSet('beabea_provider_models', JSON.stringify(providerModels));
          }
        }
        return models;
      })
      .catch(function (err) {
        if (!silent) {
          var prev = providerDiscoveredModels[pid];
          providerDiscoveredModels[pid] = {
            models: (prev && Array.isArray(prev.models)) ? prev.models : [],
            fetchedAt: Date.now(),
            error: err && err.message ? err.message : 'Failed to load models'
          };
          persistDiscoveredModels();
        }
        throw err;
      });
  }
  var mcpServers = [];
  var mcpSessions = {};
  var runtimeErrors = [];
  var checkpoints = [];
  var agentChecklist = { title: '', items: [] };
  var MAX_SESSIONS = 30;
  var sessions = [];
  var activeSessionId = null;
  var sidebarOpen = safeGet('beabea_sidebar_open', 'true') !== 'false';
  var contextOpen = safeGet('beabea_context_open', 'true') !== 'false';
  var contextWidth = Math.max(170, Math.min(440, parseInt(safeGet('beabea_context_width', '240'), 10) || 240));
  var checklistExpanded = false;
  var vmBusyBySessionId = null;
  var kiloOAuthPromptDismissed = false;

  function hasAnyConfiguredProvider() {
    if (currentProvider === 'ondevice' || currentProvider === 'lmstudio' || currentProvider === 'pollinations') {
      return true;
    }
    if (getProviderKey(currentProvider)) return true;
    var keys = Object.keys(providerApiKeys || {});
    for (var i = 0; i < keys.length; i++) {
      if (String(providerApiKeys[keys[i]] || '').trim()) return true;
    }
    return false;
  }

  var KILO_DEVICE_AUTH_BASE = 'https://studio.turboshare.org.uk/ai.auth/api/device-auth/codes';
  var kiloDevicePollTimer = null;
  var kiloUserEmail = safeGet('beabea_kilo_user_email', '');

  function stopKiloDeviceAuthPolling() {
    if (kiloDevicePollTimer) {
      clearTimeout(kiloDevicePollTimer);
      kiloDevicePollTimer = null;
    }
  }

  function startKiloDeviceAuthFlow(callbacks) {
    stopKiloDeviceAuthPolling();
    var onStatus = (callbacks && callbacks.onStatus) || function () {};
    var onCode = (callbacks && callbacks.onCode) || function () {};
    var onSuccess = (callbacks && callbacks.onSuccess) || function () {};
    var onError = (callbacks && callbacks.onError) || function () {};

    onStatus(t('kiloLoginOpening'));
    fetch(KILO_DEVICE_AUTH_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      var code = data && (data.code || data.user_code || data.deviceCode);
      var verificationUrl = (data && (data.verificationUrl || data.verification_uri_complete || data.verification_uri)) || 'https://kilo.ai/device';
      var expiresIn = (data && Number(data.expiresIn || data.expires_in)) || 600;
      if (!code) throw new Error('No device code returned by Kilo Code.');

      onCode({ code: String(code), verificationUrl: String(verificationUrl), expiresIn: expiresIn });
      onStatus(t('kiloLoginWaiting'));

      var deadline = Date.now() + expiresIn * 1000;
      var pollIntervalMs = 3000;

      function poll() {
        if (Date.now() > deadline) {
          stopKiloDeviceAuthPolling();
          onError(t('kiloLoginExpired'), false);
          return;
        }
        fetch(KILO_DEVICE_AUTH_BASE + '/' + encodeURIComponent(code), {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        }).then(function (res) {
          if (res.status === 202) {
            kiloDevicePollTimer = setTimeout(poll, pollIntervalMs);
            return null;
          }
          if (res.status === 403) {
            stopKiloDeviceAuthPolling();
            onError(t('kiloLoginDenied'), false);
            return null;
          }
          if (res.status === 410) {
            stopKiloDeviceAuthPolling();
            onError(t('kiloLoginExpired'), false);
            return null;
          }
          if (!res.ok) {
            kiloDevicePollTimer = setTimeout(poll, pollIntervalMs);
            return null;
          }
          return res.json();
        }).then(function (json) {
          if (!json) return;
          if (json.status === 'pending') {
            kiloDevicePollTimer = setTimeout(poll, pollIntervalMs);
            return;
          }
          var token = json.token || json.accessToken || json.access_token || json.apiKey || '';
          if (!token) {
            kiloDevicePollTimer = setTimeout(poll, pollIntervalMs);
            return;
          }
          stopKiloDeviceAuthPolling();
          var email = json.userEmail || json.email || (json.user && json.user.email) || 'Kilo User';
          kiloUserEmail = String(email);
          safeSet('beabea_kilo_user_email', kiloUserEmail);
          currentProvider = 'kilogateway';
          safeSet('beabea_provider', 'kilogateway');
          setProviderKey('kilogateway', token);
          kiloOAuthPromptDismissed = true;
          onSuccess({ token: token, email: kiloUserEmail });
        }).catch(function () {
          kiloDevicePollTimer = setTimeout(poll, pollIntervalMs);
        });
      }

      kiloDevicePollTimer = setTimeout(poll, pollIntervalMs);
    }).catch(function (err) {
      var isCorsOrNetwork = !err || /Failed to fetch|NetworkError|CORS/i.test(String(err.message || err));
      onError(isCorsOrNetwork ? t('kiloLoginCorsHint') : (err.message || String(err)), isCorsOrNetwork);
    });
  }

  function showKiloOAuthPromptModal(onProceed) {
    stopKiloDeviceAuthPolling();
    var existing = document.getElementById('bbKiloOAuthModal');
    if (existing) existing.remove();

    var overlay = document.createElement('div');
    overlay.id = 'bbKiloOAuthModal';
    overlay.className = 'bb-modal-overlay';
    overlay.innerHTML =
      '<div class="bb-modal-card">' +
      '  <div style="font-size:15px;font-weight:600;color:var(--bb-text,#1f1f1d);margin-bottom:6px">' + escHtml(t('kiloLoginTitle')) + '</div>' +
      '  <div style="font-size:12.5px;color:var(--bb-mut,#6f6d66);line-height:1.5;margin-bottom:14px">' + escHtml(t('kiloLoginDesc')) + '</div>' +
      '  <div id="kiloDeviceArea" style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px">' +
      '    <button class="bb-btn" id="kiloStartLoginBtn" style="width:100%;padding:10px 14px;font-size:13.5px">' + escHtml(t('kiloLoginBtn')) + '</button>' +
      '  </div>' +
      '  <details style="margin-bottom:12px;font-size:12px;color:var(--bb-mut)">' +
      '    <summary style="cursor:pointer;user-select:none;margin-bottom:6px">' + escHtml(t('kiloManualFallback')) + '</summary>' +
      '    <div style="display:flex;gap:6px;margin-top:6px">' +
      '      <input id="kiloOAuthModalInput" type="password" placeholder="' + escHtml(t('oauthTokenPlaceholder')) + '" style="flex:1;padding:7px 10px;border-radius:8px;border:1px solid var(--bb-line,#e6e4dc);background:var(--bb-input,#fff);color:var(--bb-text,#1f1f1d);font-size:12px;box-sizing:border-box" autocomplete="off">' +
      '      <button class="bb-btn bb-btn-secondary" id="kiloModalSaveBtn" style="padding:6px 10px;font-size:12px">' + escHtml(t('kiloLoginSaveSend')) + '</button>' +
      '    </div>' +
      '  </details>' +
      '  <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">' +
      '    <button class="bb-btn bb-btn-secondary" id="kiloModalSkipBtn">' + escHtml(t('kiloLoginSkipFree')) + '</button>' +
      '    <button class="bb-btn bb-btn-secondary" id="kiloModalSettingsBtn">' + escHtml(t('kiloLoginOpenSettings')) + '</button>' +
      '    <button class="bb-btn bb-btn-secondary" id="kiloModalCancelBtn">' + escHtml(t('kiloCancel')) + '</button>' +
      '  </div>' +
      '</div>';

    var host = (beabeaWindow && beabeaWindow.element) ? beabeaWindow.element : document.body;
    host.appendChild(overlay);

    var deviceArea = overlay.querySelector('#kiloDeviceArea');
    var startBtn = overlay.querySelector('#kiloStartLoginBtn');

    function triggerDeviceFlow() {
      startKiloDeviceAuthFlow({
        onStatus: function (msg) {
          var st = overlay.querySelector('#kiloDeviceStatus');
          if (st) st.textContent = msg;
          else if (deviceArea) deviceArea.innerHTML = '<div id="kiloDeviceStatus" style="font-size:12.5px;color:var(--bb-mut);text-align:center;padding:8px">' + escHtml(msg) + '</div>';
        },
        onCode: function (info) {
          if (!deviceArea) return;
          deviceArea.innerHTML =
            '<div style="padding:12px;border-radius:12px;background:var(--bb-head);border:1px solid var(--bb-line);text-align:center">' +
            '  <div style="font-size:12px;color:var(--bb-mut);margin-bottom:8px">' + escHtml(t('kiloLoginInstruction')) + '</div>' +
            '  <div style="font-family:ui-monospace,SFMono-Regular,monospace;font-size:22px;font-weight:700;letter-spacing:3px;color:var(--bb-accent);margin-bottom:10px">' + escHtml(info.code) + '</div>' +
            '  <a href="' + escHtml(info.verificationUrl) + '" target="_blank" rel="noopener noreferrer" class="bb-btn" style="text-decoration:none;display:inline-flex">' + escHtml(t('kiloLoginOpenLink')) + '</a>' +
            '  <div id="kiloDeviceStatus" style="font-size:11.5px;color:var(--bb-mut);margin-top:8px">' + escHtml(t('kiloLoginWaiting')) + '</div>' +
            '</div>';
          try { var _pw = 520, _ph = 680, _pl = Math.max(0, Math.round(window.screenX + (window.outerWidth - _pw) / 2)), _pt = Math.max(0, Math.round(window.screenY + (window.outerHeight - _ph) / 2)); window.open(info.verificationUrl, 'kilo_oauth_popup', 'width=' + _pw + ',height=' + _ph + ',left=' + _pl + ',top=' + _pt + ',menubar=no,toolbar=no,location=yes,status=no'); } catch (e) {}
        },
        onSuccess: function (res) {
          overlay.remove();
          showActionToast('✅ Kilo Code', t('kiloLoginSuccess', res.email), 'success');
          if (typeof onProceed === 'function') onProceed();
        },
        onError: function (msg, isCors) {
          if (!deviceArea) return;
          deviceArea.innerHTML =
            '<div style="font-size:12px;color:#ef4444;padding:8px 10px;border-radius:8px;background:rgba(239,68,68,.08);line-height:1.45">' + escHtml(msg) +
            (isCors ? ' <a href="https://app.kilo.ai/profile" target="_blank" rel="noopener noreferrer" style="color:var(--bb-accent);font-weight:600">app.kilo.ai/profile ↗</a>' : '') +
            '</div>' +
            '<button class="bb-btn" id="kiloRetryLoginBtn" style="width:100%">' + escHtml(t('kiloLoginBtn')) + '</button>';
          var retryBtn = deviceArea.querySelector('#kiloRetryLoginBtn');
          if (retryBtn) retryBtn.onclick = triggerDeviceFlow;
        }
      });
    }

    if (startBtn) startBtn.onclick = triggerDeviceFlow;

    overlay.querySelector('#kiloModalSkipBtn').onclick = function () {
      stopKiloDeviceAuthPolling();
      kiloOAuthPromptDismissed = true;
      overlay.remove();
      if (typeof onProceed === 'function') onProceed();
    };
    overlay.querySelector('#kiloModalSettingsBtn').onclick = function () {
      stopKiloDeviceAuthPolling();
      overlay.remove();
      activeTab = 'settings';
      renderWindowContent();
    };
    overlay.querySelector('#kiloModalCancelBtn').onclick = function () {
      stopKiloDeviceAuthPolling();
      overlay.remove();
    };

    var inp = overlay.querySelector('#kiloOAuthModalInput');
    var doSave = function () {
      var token = inp ? inp.value.trim() : '';
      if (!token) { if (inp) inp.focus(); return; }
      stopKiloDeviceAuthPolling();
      currentProvider = 'kilogateway';
      safeSet('beabea_provider', 'kilogateway');
      setProviderKey('kilogateway', token);
      kiloOAuthPromptDismissed = true;
      overlay.remove();
      showActionToast('✅ Kilo Code', t('settingsSaved'), 'success');
      if (typeof onProceed === 'function') onProceed();
    };
    overlay.querySelector('#kiloModalSaveBtn').onclick = doSave;
    if (inp) {
      inp.onkeydown = function (ev) {
        if (ev.key === 'Enter') doSave();
        if (ev.key === 'Escape') { stopKiloDeviceAuthPolling(); overlay.remove(); }
      };
    }
  }

  function cleanMessagesForStorage(msgs) {
    return (Array.isArray(msgs) ? msgs : [])
      .filter(function (m) { return m && !m.isThinking && !m.streaming && !m.hiddenInUI; })
      .map(function (m) {
        var c = Object.assign({}, m);
        delete c.snapshotDataUrl;
        delete c.pendingImageUrl;
        delete c.thumbnail;
        if (Array.isArray(c.content)) {
          c.content = c.content.map(function (p) { return (p && p.type === 'text') ? p.text : ''; }).join('\n').trim();
        } else if (c && typeof c.content === 'string') {
          c.content = c.content.replace(/data:image\/[^;]+;base64,[A-Za-z0-9+\/=]+/g, '');
        }
        return c;
      })
      .slice(-80);
  }

  function createSessionObj(title) {
    var now = Date.now();
    return {
      id: 'task-' + now.toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      title: String(title || '').trim() || t('untitledTask'),
      autoTitled: !title,
      createdAt: now,
      updatedAt: now,
      messages: [],
      mode: currentMode || 'code',
      checklist: { title: '', items: [] },
      selectedSpriteName: null,
      selectedSpriteNames: [],
      draftInput: '',
      status: 'idle',
      compactedSummary: '',
      lastModeForReminder: currentMode || 'code',
      lastReportedInputTokens: 0,
      sessionTokens: { input: 0, output: 0, reasoning: 0, cacheRead: 0 },
      sessionAllows: {}
    };
  }

  function getActiveSession() {
    var s = sessions.find(function (item) { return item && item.id === activeSessionId; });
    if (!s && sessions.length) {
      s = sessions[0];
      activeSessionId = s.id;
    }
    return s || null;
  }

  function persistSessions() {
    try {
      var trimmed = sessions.slice(0, MAX_SESSIONS).map(function (s) {
        return {
          id: s.id,
          title: s.title,
          autoTitled: !!s.autoTitled,
          createdAt: s.createdAt,
          updatedAt: s.updatedAt,
          messages: cleanMessagesForStorage(s.messages),
          mode: s.mode || 'code',
          checklist: s.checklist || { title: '', items: [] },
          selectedSpriteName: s.selectedSpriteName || null,
          selectedSpriteNames: Array.isArray(s.selectedSpriteNames) ? s.selectedSpriteNames : [],
          draftInput: s.draftInput || '',
          status: s.status === 'running' ? 'idle' : (s.status || 'idle'),
          compactedSummary: s.compactedSummary || '',
          lastModeForReminder: s.lastModeForReminder || s.mode || 'code',
          lastReportedInputTokens: Number(s.lastReportedInputTokens || 0),
          sessionTokens: s.sessionTokens || { input: 0, output: 0, reasoning: 0, cacheRead: 0 },
          sessionAllows: s.sessionAllows || {}
        };
      });
      safeSet('beabea_sessions', JSON.stringify(trimmed));
      if (activeSessionId) safeSet('beabea_active_session_id', activeSessionId);
    } catch (e) {}
  }

  function autoTitleSession(s) {
    if (!s || !s.autoTitled) return;
    var firstUser = (s.messages || []).find(function (m) { return m && m.role === 'user' && !m.hiddenInUI && String(m.content || '').trim(); });
    if (firstUser) {
      var raw = String(firstUser.content).trim().replace(/\s+/g, ' ');
      s.title = raw.length > 42 ? raw.slice(0, 42) + '…' : raw;
      s.autoTitled = false;
    }
  }

  function saveActiveSessionSnapshot(draftOverride) {
    var s = getActiveSession();
    if (!s) return;
    s.messages = chatHistory;
    s.mode = currentMode;
    s.checklist = agentChecklist;
    s.selectedSpriteName = selectedSpriteName;
    s.selectedSpriteNames = Array.isArray(selectedSpriteNames) ? selectedSpriteNames.slice() : [];
    s.compactedSummary = compactedSummary || '';
    s.lastModeForReminder = lastModeForReminder || currentMode || 'code';
    s.lastReportedInputTokens = Number(lastReportedInputTokens || 0);
    s.sessionTokens = sessionTokens || { input: 0, output: 0, reasoning: 0, cacheRead: 0 };
    s.sessionAllows = sessionAllows || {};
    s.updatedAt = Date.now();
    if (typeof draftOverride === 'string') {
      s.draftInput = draftOverride;
    } else if (beabeaWindow && beabeaWindow.getContentElement) {
      var ce = beabeaWindow.getContentElement();
      var inp = ce && ce.querySelector('#chatInput');
      if (inp) s.draftInput = inp.value;
    }
    s.status = isProcessing ? 'running' : (s.status === 'running' ? 'idle' : (s.status || 'idle'));
    autoTitleSession(s);
    persistSessions();
  }

  function loadSessionGlobals(s) {
    if (!s) return;
    chatHistory = Array.isArray(s.messages) ? s.messages : [];
    currentMode = s.mode || 'code';
    agentChecklist = (s.checklist && Array.isArray(s.checklist.items)) ? s.checklist : { title: '', items: [] };
    selectedSpriteName = s.selectedSpriteName || null;
    selectedSpriteNames = Array.isArray(s.selectedSpriteNames) ? s.selectedSpriteNames.slice() : [];
    compactedSummary = s.compactedSummary || '';
    lastModeForReminder = s.lastModeForReminder || s.mode || 'code';
    lastReportedInputTokens = Number(s.lastReportedInputTokens || 0);
    sessionTokens = s.sessionTokens || { input: 0, output: 0, reasoning: 0, cacheRead: 0 };
    sessionAllows = s.sessionAllows || {};
    if (doomLoopGuard) doomLoopGuard.reset();
    if (malformedToolGuard) malformedToolGuard.reset();
  }

  function initSessions() {
    try {
      var saved = JSON.parse(safeGet('beabea_sessions', '[]'));
      if (Array.isArray(saved) && saved.length) {
        sessions = saved.filter(function (s) { return s && s.id; }).slice(0, MAX_SESSIONS);
      }
    } catch (e) { sessions = []; }

    if (!sessions.length) {
      var initial = createSessionObj('');
      initial.messages = Array.isArray(chatHistory) ? chatHistory.slice() : [];
      autoTitleSession(initial);
      sessions = [initial];
      activeSessionId = initial.id;
      persistSessions();
    } else {
      var savedActiveId = safeGet('beabea_active_session_id', '');
      var found = sessions.find(function (s) { return s.id === savedActiveId; });
      activeSessionId = found ? found.id : sessions[0].id;
    }
    loadSessionGlobals(getActiveSession());
  }

  function createNewTask() {
    if (isProcessing || isAutonomousMode) {
      showActionToast('⚠️', t('stopBeforeSwitch'), 'info');
      return;
    }
    saveActiveSessionSnapshot();
    var newSess = createSessionObj('');
    sessions.unshift(newSess);
    if (sessions.length > MAX_SESSIONS) sessions = sessions.slice(0, MAX_SESSIONS);
    activeSessionId = newSess.id;
    loadSessionGlobals(newSess);
    persistSessions();
    if (beabeaWindow && beabeaWindow.getContentElement()) {
      renderChatTab(beabeaWindow.getContentElement().querySelector('#tabContent'));
      var inp = beabeaWindow.getContentElement().querySelector('#chatInput');
      if (inp) inp.focus();
    }
  }

  function switchTask(id) {
    if (!id || id === activeSessionId) return;
    if (isProcessing || isAutonomousMode) {
      showActionToast('⚠️', t('stopBeforeSwitch'), 'info');
      return;
    }
    var target = sessions.find(function (s) { return s.id === id; });
    if (!target) return;
    saveActiveSessionSnapshot();
    activeSessionId = target.id;
    loadSessionGlobals(target);
    persistSessions();
    if (beabeaWindow && beabeaWindow.getContentElement()) {
      var tc = beabeaWindow.getContentElement().querySelector('#tabContent');
      if (tc) {
        renderChatTab(tc);
        var inp = tc.querySelector('#chatInput');
        if (inp) inp.value = target.draftInput || '';
      }
    }
  }

  function renameTask(id) {
    var target = sessions.find(function (s) { return s.id === id; });
    if (!target) return;
    var nextTitle = prompt(t('renamePrompt'), target.title || '');
    if (nextTitle === null) return;
    nextTitle = nextTitle.trim();
    if (!nextTitle) return;
    target.title = nextTitle.slice(0, 80);
    target.autoTitled = false;
    target.updatedAt = Date.now();
    persistSessions();
    if (beabeaWindow && beabeaWindow.getContentElement()) {
      refreshTaskSidebar(beabeaWindow.getContentElement().querySelector('#tabContent'));
    }
  }

  function deleteTask(id) {
    var idx = sessions.findIndex(function (s) { return s.id === id; });
    if (idx === -1) return;
    var target = sessions[idx];
    if (target.id === activeSessionId && (isProcessing || isAutonomousMode)) {
      stopAllAgentWork();
    }
    if (!confirm(t('confirmDeleteTask', target.title || t('untitledTask')))) return;
    sessions.splice(idx, 1);
    if (!sessions.length) {
      var fresh = createSessionObj('');
      sessions = [fresh];
      activeSessionId = fresh.id;
      loadSessionGlobals(fresh);
    } else if (target.id === activeSessionId) {
      var nextSess = sessions[Math.min(idx, sessions.length - 1)];
      activeSessionId = nextSess.id;
      loadSessionGlobals(nextSess);
    }
    persistSessions();
    if (beabeaWindow && beabeaWindow.getContentElement()) {
      var tc = beabeaWindow.getContentElement().querySelector('#tabContent');
      if (tc) {
        renderChatTab(tc);
        var active = getActiveSession();
        var inp = tc.querySelector('#chatInput');
        if (inp && active) inp.value = active.draftInput || '';
      }
    }
  }

  function buildSidebarListHTML() {
    if (!sessions.length) {
      return '<div style="font-size:11.5px;color:var(--bb-mut);padding:10px;text-align:center">' + escHtml(t('noTasksYet')) + '</div>';
    }
    return sessions.map(function (s) {
      var isActive = s.id === activeSessionId;
      var dotCls = (isActive && isProcessing) ? 'running' : (s.status || 'idle');
      return '<div class="bb-task-item' + (isActive ? ' active' : '') + '" data-task-id="' + escHtml(s.id) + '" title="' + escHtml(s.title || t('untitledTask')) + '">' +
        '<span class="bb-task-dot ' + escHtml(dotCls) + '"></span>' +
        '<span class="bb-task-title">' + escHtml(s.title || t('untitledTask')) + '</span>' +
        '<span class="bb-task-actions">' +
        '  <button class="bb-task-act-btn" data-task-rename="' + escHtml(s.id) + '" title="' + escHtml(t('renameTask')) + '">✎</button>' +
        '  <button class="bb-task-act-btn danger" data-task-delete="' + escHtml(s.id) + '" title="' + escHtml(t('deleteTask')) + '">×</button>' +
        '</span>' +
        '</div>';
    }).join('');
  }

  function buildSidebarHTML() {
    return '<aside class="bb-sidebar' + (sidebarOpen ? '' : ' collapsed') + '" id="bbTaskSidebar">' +
      '  <div class="bb-sidebar-head">' +
      '    <button class="bb-sidebar-new" id="newTaskBtn">' + ICONS.plus + ' <span>' + escHtml(t('newTask')) + '</span></button>' +
      '    <button class="bb-icon-btn" id="toggleSidebarBtn" title="' + escHtml(t('toggleSidebar')) + '">◧</button>' +
      '  </div>' +
      '  <div class="bb-sidebar-label">' + escHtml(t('tasksSidebar')) + ' (' + sessions.length + ')</div>' +
      '  <div class="bb-sidebar-list" id="bbTaskList">' + buildSidebarListHTML() + '</div>' +
      '</aside>';
  }

  function bindSidebarHandlers(tabContent) {
    if (!tabContent) return;
    var newBtn = tabContent.querySelector('#newTaskBtn');
    if (newBtn) newBtn.onclick = function () { createNewTask(); };

    var toggleBtn = tabContent.querySelector('#toggleSidebarBtn');
    if (toggleBtn) {
      toggleBtn.onclick = function () {
        sidebarOpen = !sidebarOpen;
        safeSet('beabea_sidebar_open', String(sidebarOpen));
        var sb = tabContent.querySelector('#bbTaskSidebar');
        if (sb) sb.classList.toggle('collapsed', !sidebarOpen);
        var openBtn = tabContent.querySelector('#openSidebarBtn');
        if (openBtn) openBtn.style.display = sidebarOpen ? 'none' : 'inline-flex';
      };
    }

    var openBtn = tabContent.querySelector('#openSidebarBtn');
    if (openBtn) {
      openBtn.onclick = function () {
        sidebarOpen = true;
        safeSet('beabea_sidebar_open', 'true');
        var sb = tabContent.querySelector('#bbTaskSidebar');
        if (sb) sb.classList.remove('collapsed');
        openBtn.style.display = 'none';
      };
    }

    var items = tabContent.querySelectorAll('.bb-task-item');
    for (var i = 0; i < items.length; i++) {
      items[i].onclick = function (e) {
        if (e.target.closest('.bb-task-act-btn')) return;
        switchTask(this.getAttribute('data-task-id'));
      };
    }

    var renBtns = tabContent.querySelectorAll('[data-task-rename]');
    for (var r = 0; r < renBtns.length; r++) {
      renBtns[r].onclick = function (e) {
        e.stopPropagation();
        renameTask(this.getAttribute('data-task-rename'));
      };
    }

    var delBtns = tabContent.querySelectorAll('[data-task-delete]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].onclick = function (e) {
        e.stopPropagation();
        deleteTask(this.getAttribute('data-task-delete'));
      };
    }
  }

  function refreshTaskSidebar(tabContent) {
    if (!tabContent) return;
    var listEl = tabContent.querySelector('#bbTaskList');
    if (listEl) listEl.innerHTML = buildSidebarListHTML();
    var labelEl = tabContent.querySelector('.bb-sidebar-label');
    if (labelEl) labelEl.textContent = t('tasksSidebar') + ' (' + sessions.length + ')';
    bindSidebarHandlers(tabContent);
  }

  var consoleErrorHooked = false;
  var isCapturingError = false;
  var origConsoleError = null;
  var windowErrorListener = null;
  var windowUnhandledRejectionListener = null;

  try { providerModels = JSON.parse(safeGet('beabea_provider_models', '{}')) || {}; } catch (e) { providerModels = {}; }
  try { mcpServers = JSON.parse(safeGet('beabea_mcp_servers', '[]')) || []; } catch (e) { mcpServers = []; }

  function getProviderKey(pid) { return String(providerApiKeys[pid] || '').trim(); }
  function setProviderKey(pid, val) {
    providerApiKeys[pid] = String(val || '').trim();
    safeSet('beabea_api_keys', JSON.stringify(providerApiKeys));
  }
  function getProviderEndpoint(pid) {
    var custom = String(providerEndpoints[pid] || '').trim();
    return custom || (PROVIDERS[pid] && PROVIDERS[pid].endpoint) || '';
  }
  function setProviderEndpoint(pid, val) {
    providerEndpoints[pid] = String(val || '').trim();
    safeSet('beabea_endpoints', JSON.stringify(providerEndpoints));
  }
  function getActiveModel(pid) {
    var customM = String(providerCustomModels[pid] || '').trim();
    if (customM) return customM;
    var pm = String(providerModels[pid] || '').trim();
    if (pm) return pm;
    return (PROVIDERS[pid] && PROVIDERS[pid].models[0]) || 'openai';
  }
  try {
    if (Object.keys(providerModels).length === 0) {
      var legacyModel = safeGet('beabea_model', '');
      if (legacyModel && currentProvider) {
        providerModels[currentProvider] = legacyModel;
        safeSet('beabea_provider_models', JSON.stringify(providerModels));
      }
    }
  } catch (e) {}
  startRuntimeErrorCapture();

  function providerIsStreamable(pid) {
    var prov = PROVIDERS[pid];
    return !!(prov && prov.format === 'openai' && pid !== 'pollinations');
  }

  function parseSseEventStream(reader, onChunk) {
    onChunk = onChunk || function () {};
    var decoder = new TextDecoder();
    var buffer = '';
    var doneCalled = false;
    var contentAccumulated = '';
    var reasoningAccumulated = '';
    function pump() {
      return reader.read().then(function (result) {
        if (result.done) {
          flushBuffer();
          if (!doneCalled) { doneCalled = true; onChunk({ done: true, content: contentAccumulated, reasoning: reasoningAccumulated }); }
          return;
        }
        buffer += decoder.decode(result.value, { stream: true });
        processBuffer();
        return pump();
      });
    }
    function processBuffer() {
      var idx;
      while ((idx = buffer.indexOf('\n')) !== -1) {
        var line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 1);
        processLine(line);
      }
    }
    function flushBuffer() {
      if (buffer) {
        var line = buffer.replace(/\r$/, '');
        buffer = '';
        processLine(line);
      }
    }
    function processLine(line) {
      line = line.replace(/\r$/, '');
      if (!line) return;
      if (line.indexOf('data:') !== 0) return;
      var data = line.slice(5).trim();
      if (data === '[DONE]') {
        if (!doneCalled) { doneCalled = true; onChunk({ done: true, content: contentAccumulated, reasoning: reasoningAccumulated }); }
        return;
      }
      try {
        var obj = JSON.parse(data);
        if (obj && obj.choices && Array.isArray(obj.choices)) {
          var delta = obj.choices[0] && obj.choices[0].delta;
          if (delta && delta.content) {
            contentAccumulated += delta.content;
            onChunk({ content: delta.content, contentAccumulated: contentAccumulated });
          }
          var rChunk = '';
          if (delta) {
            if (typeof delta.reasoning_content === 'string' && delta.reasoning_content) {
              rChunk = delta.reasoning_content;
            } else if (typeof delta.reasoning === 'string' && delta.reasoning) {
              rChunk = delta.reasoning;
            } else if (Array.isArray(delta.reasoning_details)) {
              delta.reasoning_details.forEach(function (rd) {
                if (typeof rd === 'string') rChunk += rd;
                else if (rd && typeof rd.text === 'string') rChunk += rd.text;
                else if (rd && typeof rd.summary === 'string') rChunk += rd.summary;
              });
            }
          }
          if (rChunk) {
            reasoningAccumulated += rChunk;
            onChunk({ reasoning: rChunk, reasoningAccumulated: reasoningAccumulated });
          }
        }
      } catch (e) { /* skip malformed SSE data lines safely */ }
    }
    return pump().then(function () {
      try { reader.releaseLock(); } catch (e) {}
    }).catch(function (err) {
      try { reader.releaseLock(); } catch (e2) {}
      if (!doneCalled && !(err && err.name === 'AbortError')) { doneCalled = true; onChunk({ done: true, content: contentAccumulated, reasoning: reasoningAccumulated }); }
      throw err;
    });
  }

  function startRuntimeErrorCapture() {
    if (consoleErrorHooked) return;
    consoleErrorHooked = true;
    origConsoleError = console.error;
    console.error = function () {
      if (isCapturingError) {
        origConsoleError.apply(console, arguments);
        return;
      }
      isCapturingError = true;
      try {
        var args = Array.prototype.slice.call(arguments);
        captureRuntimeError('error', 'console', args.map(function (a) { return String(a); }).join(' '), args.map(function (a) { return String(a); }).join('\n'));
      } catch (e) {}
      finally {
        isCapturingError = false;
      }
      origConsoleError.apply(console, arguments);
    };
    window.addEventListener('error', windowErrorListener = function (e) {
      if (isCapturingError) return;
      isCapturingError = true;
      try {
        captureRuntimeError('error', 'window', e.message || String(e), e.filename ? (e.filename + ':' + (e.lineno || 0)) : '');
      } catch (e) {}
      finally {
        isCapturingError = false;
      }
    });
    window.addEventListener('unhandledrejection', windowUnhandledRejectionListener = function (e) {
      if (isCapturingError) return;
      isCapturingError = true;
      try {
        var reason = e && e.reason;
        var msg = (reason && reason.message) ? reason.message : String(reason || '');
        captureRuntimeError('error', 'unhandledrejection', msg, reason ? String(reason.stack || reason) : '');
      } catch (e) {}
      finally {
        isCapturingError = false;
      }
    });
  }

  function stopRuntimeErrorCapture() {
    if (!consoleErrorHooked) return;
    consoleErrorHooked = false;
    if (typeof windowErrorListener === 'function') {
      window.removeEventListener('error', windowErrorListener);
      windowErrorListener = null;
    }
    if (typeof windowUnhandledRejectionListener === 'function') {
      window.removeEventListener('unhandledrejection', windowUnhandledRejectionListener);
      windowUnhandledRejectionListener = null;
    }
    if (typeof origConsoleError === 'function') {
      console.error = origConsoleError;
      origConsoleError = null;
    }
  }

  function captureRuntimeError(level, source, summary, details) {
    var entry = {
      id: Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      time: new Date().toISOString(),
      level: level || 'error',
      source: source || 'system',
      summary: String(summary || ''),
      details: details !== undefined ? String(details).slice(0, 800) : ''
    };
    runtimeErrors.push(entry);
    if (runtimeErrors.length > 100) runtimeErrors = runtimeErrors.slice(-100);
    addAgentLog('error', 'runtime_error', entry.source, entry.summary, entry.details);
    return entry;
  }

  function getRuntimeErrors(opts) {
    opts = opts || {};
    var copy = runtimeErrors.slice();
    if (opts.clear) runtimeErrors = [];
    return copy;
  }

  function clearRuntimeErrors() {
    runtimeErrors = [];
  }
  var onDeviceStatus = { supported: false, apiType: null, availability: 'unknown', detail: '' };

  function detectOnDeviceAPI() {
    if (typeof window.LanguageModel !== 'undefined' && typeof window.LanguageModel.create === 'function') {
      return { api: window.LanguageModel, apiType: 'LanguageModel' };
    }
    if (window.ai && window.ai.languageModel && typeof window.ai.languageModel.create === 'function') {
      return { api: window.ai.languageModel, apiType: 'window.ai' };
    }
    return null;
  }

  function refreshOnDeviceStatus() {
    var detected = detectOnDeviceAPI();
    if (!detected) {
      onDeviceStatus = {
        supported: false,
        apiType: null,
        availability: 'unavailable',
        detail: 'Trình duyệt không hỗ trợ LanguageModel / window.ai.languageModel (cần Chrome/Edge bản mới & bật Prompt API).'
      };
      return Promise.resolve(onDeviceStatus);
    }
    var checkPromise;
    if (detected.apiType === 'LanguageModel' && typeof detected.api.availability === 'function') {
      checkPromise = detected.api.availability();
    } else if (typeof detected.api.capabilities === 'function') {
      checkPromise = detected.api.capabilities().then(function (cap) { return cap && cap.available; });
    } else {
      checkPromise = Promise.resolve('available');
    }
    return Promise.resolve(checkPromise).then(function (avail) {
      var norm = String(avail || 'unavailable').toLowerCase();
      if (norm === 'readily') norm = 'available';
      else if (norm === 'after-download') norm = 'downloadable';
      else if (norm === 'no') norm = 'unavailable';
      onDeviceStatus = {
        supported: norm !== 'unavailable',
        apiType: detected.apiType,
        availability: norm,
        detail: norm === 'available' ? t('onDeviceReady') : (norm === 'downloadable' ? t('onDeviceDownloadable') : (norm === 'downloading' ? t('onDeviceDownloading') : t('onDeviceUnavailable')))
      };
      return onDeviceStatus;
    }).catch(function (err) {
      onDeviceStatus = { supported: false, apiType: detected.apiType, availability: 'unavailable', detail: err && err.message ? err.message : t('onDeviceUnavailable') };
      return onDeviceStatus;
    });
  }
  refreshOnDeviceStatus();
  var autoConfirmActions = safeGet('beabea_auto_confirm', 'true') === 'true';
  var autoMinimizeOnRun = safeGet('beabea_auto_minimize', 'false') === 'true';
  var enableHighlightEffects = safeGet('beabea_effects', 'true') === 'true';
  var autoTranslateToEn = safeGet('beabea_auto_translate_en', 'true') === 'true';
  var providerVisionOverrides = {};
  var visionFailedModels = {};
  try { providerVisionOverrides = JSON.parse(safeGet('beabea_vision_overrides', '{}')) || {}; } catch (e) {}
  try { visionFailedModels = JSON.parse(safeGet('beabea_vision_failed', '{}')) || {}; } catch (e) {}
  var lastToolErrorSig = '';
  var consecutiveSameErrors = 0;

  function modelCapKey(pid, modelId) {
    return String(pid || '') + '::' + String(modelId || '').toLowerCase();
  }

  function extractModelVisionMeta(item, pid, modelId) {
    if (item && typeof item === 'object') {
      var inputMods = (item.architecture && item.architecture.input_modalities) || item.input_modalities || item.modalities;
      if (Array.isArray(inputMods)) {
        var modsLower = inputMods.map(function (x) { return String(x).toLowerCase(); });
        if (modsLower.indexOf('image') !== -1 || modsLower.indexOf('vision') !== -1) return true;
        if (modsLower.length > 0 && modsLower.indexOf('text') !== -1) return false;
      }
      var modalityStr = String((item.architecture && item.architecture.modality) || item.modality || '').toLowerCase();
      if (modalityStr) {
        var inputPart = modalityStr.split('->')[0] || modalityStr;
        if (inputPart.indexOf('image') !== -1 || inputPart.indexOf('vision') !== -1) return true;
        if (inputPart.indexOf('text') !== -1) return false;
      }
      if (typeof item.supports_vision === 'boolean') return item.supports_vision;
      if (typeof item.vision === 'boolean') return item.vision;
      if (item.capabilities && typeof item.capabilities.vision === 'boolean') return item.capabilities.vision;
      if (item.capabilities && Array.isArray(item.capabilities.input_modalities)) {
        return item.capabilities.input_modalities.map(function (x) { return String(x).toLowerCase(); }).indexOf('image') !== -1;
      }
    }
    return null;
  }

  function guessVisionFromModelId(pid, modelId) {
    if (pid === 'ondevice') return false;
    var m = String(modelId || '').toLowerCase();
    if (!m) return null;
    if (/(^|\/|:|-)(kilo-auto|deepseek-chat|deepseek-reasoner|deepseek-r1|deepseek-v\d|qwen.*coder|codestral|devstral|starcoder|llama-3\.[0123]|mixtral|mistral-small|mistral-large|o1-mini|o3-mini|command-r|phi-|gemma-2|yi-coder|nemotron|gpt-3\.5|openai-fast|reasoning)/.test(m)) {
      return false;
    }
    if (/(vision|multimodal|\bvl\b|-vl\b|pixtral|llava|moondream|gpt-4o|gpt-4\.1|gpt-4\.5|gpt-5|claude-3|claude-4|claude-sonnet|claude-opus|claude-haiku|gemini-|gemma-3|llama-4|grok-2-vision|grok-3|grok-4|qwen.*vl|omni|internvl|minicpm-v|sonar)/.test(m)) {
      return true;
    }
    return null;
  }

  function getModelVisionCapability(pid, modelId) {
    pid = pid || currentProvider;
    modelId = modelId || getActiveModel(pid);
    if (pid === 'ondevice') {
      return { supported: false, source: 'provider', override: 'off' };
    }
    var key = modelCapKey(pid, modelId);
    var ov = providerVisionOverrides[key] || 'auto';
    if (ov === 'on') return { supported: true, source: 'override', override: 'on' };
    if (ov === 'off') return { supported: false, source: 'override', override: 'off' };

    var discovered = providerDiscoveredModels[pid];
    var serverMeta = null;
    if (discovered && Array.isArray(discovered.models)) {
      var found = discovered.models.find(function (m) { return String(m.id || m) === String(modelId); });
      if (found && typeof found === 'object' && typeof found.vision === 'boolean') {
        serverMeta = found.vision;
      }
    }
    if (visionFailedModels[key]) {
      return { supported: false, source: 'learned_failure', override: 'auto' };
    }
    if (serverMeta === true) return { supported: true, source: 'server', override: 'auto' };
    if (serverMeta === false) return { supported: false, source: 'server', override: 'auto' };

    var guessed = guessVisionFromModelId(pid, modelId);
    if (guessed === true) return { supported: true, source: 'heuristic', override: 'auto' };
    if (guessed === false) return { supported: false, source: 'heuristic', override: 'auto' };
    return { supported: false, source: 'unknown', override: 'auto' };
  }

  function setModelVisionOverride(pid, modelId, val) {
    var key = modelCapKey(pid, modelId);
    if (val === 'auto') {
      delete providerVisionOverrides[key];
      delete visionFailedModels[key];
      safeSet('beabea_vision_failed', JSON.stringify(visionFailedModels));
    } else {
      providerVisionOverrides[key] = val;
      if (val === 'on') {
        delete visionFailedModels[key];
        safeSet('beabea_vision_failed', JSON.stringify(visionFailedModels));
      }
    }
    safeSet('beabea_vision_overrides', JSON.stringify(providerVisionOverrides));
  }

  function markModelVisionFailed(pid, modelId, reason) {
    var key = modelCapKey(pid, modelId);
    visionFailedModels[key] = { at: Date.now(), reason: String(reason || '') };
    safeSet('beabea_vision_failed', JSON.stringify(visionFailedModels));
  }

  function compressSnapshotForAI(dataUrl) {
    return new Promise(function (resolve) {
      if (!dataUrl || typeof Image === 'undefined') return resolve(dataUrl);
      try {
        var img = new Image();
        img.onload = function () {
          try {
            var maxW = 480, maxH = 360;
            var w = img.naturalWidth || img.width || 480;
            var h = img.naturalHeight || img.height || 360;
            var ratio = Math.min(1, maxW / w, maxH / h);
            var tw = Math.max(1, Math.round(w * ratio));
            var th = Math.max(1, Math.round(h * ratio));
            var c = document.createElement('canvas');
            c.width = tw; c.height = th;
            var ctx = c.getContext('2d');
            if (!ctx) return resolve(dataUrl);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, tw, th);
            ctx.drawImage(img, 0, 0, tw, th);
            var jpeg = c.toDataURL('image/jpeg', 0.78);
            resolve(jpeg && jpeg.length < dataUrl.length ? jpeg : dataUrl);
          } catch (e) { resolve(dataUrl); }
        };
        img.onerror = function () { resolve(dataUrl); };
        img.src = dataUrl;
      } catch (e) { resolve(dataUrl); }
    });
  }

  function needsEnglishTranslation(text) {
    var s = String(text || '').trim();
    if (s.length < 4) return false;
    if (/^(ok|okay|yes|no|continue|next|done|stop|go|hi|hello|hey|tiếp|tiếp tục|có|không|được|xong|làm đi|triển khai|bắt đầu|thử lại|retry)[\s!?.]*$/i.test(s)) {
      return false;
    }
    return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ\u0400-\u04FF\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.test(s);
  }
  var savedMaxAutoSteps = parseInt(safeGet('beabea_max_auto_steps', '30'), 10);
  var maxAutoSteps = isNaN(savedMaxAutoSteps) || savedMaxAutoSteps < 1 || savedMaxAutoSteps > 50 ? 30 : savedMaxAutoSteps;

  var currentMode = safeGet('beabea_mode', 'code'); // 'code' | 'ask' | 'debug' | 'plan'
  initSessions();
  var currentStatusText = '';

  var mentionDropdown = null;
  var mentionActive = false;
  var mentionFilter = '';
  var mentionIndex = -1;
  var mentionSprites = [];

  var currentTask = null;
  var isAutonomousMode = false;
  var autoStepCount = 0;
  var consecutiveFailures = 0;
  var maxConsecutiveFailures = 3;

  var KNOWN_EXTENSIONS = {
    'CloudDB': { id: 'danvCloudDB', name: 'DANV Cloud DB', desc: 'Cloud variables and data storage', capabilities: ['cloud variables', 'leaderboards'] },
    'WOWEconomy': { id: 'danvWowEconomy', name: 'WOW Economy', desc: 'WOW energy currency system', capabilities: ['virtual currency', 'economy'] },
    'EmbedWindows': { id: 'EmbedWindowsv2', name: 'Embed Windows v2', desc: 'Create fake windows in project', capabilities: ['modal windows', 'custom HTML'] },
    'TurboForge': { id: 'turboforge', name: 'TurboForge Studio', desc: 'Build custom extensions with AI', capabilities: ['extension builder', 'block generator'] },
    'Patching': { id: 'patching', name: 'Patching', desc: 'Inject JavaScript into compiled projects', capabilities: ['runtime patching'] },
    'TurboWarp Blocks': { id: 'tw', name: 'TurboWarp Blocks', desc: 'Extra blocks for TurboWarp', capabilities: ['custom blocks', 'performance'] }
  };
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
    var text = String(content).trim();
    var codeBlocks = [];
    text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, function (m, lang, code) {
      var id = '__CODE_BLOCK_' + codeBlocks.length + '__';
      codeBlocks.push({ lang: lang || 'text', code: code });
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
      var html = '<div class="bb-table-wrap"><table class="bb-chat-table"><thead><tr>';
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
    var lines = String(text).split('\n');
    var out = [];
    lines.forEach(function (line) {
      var tr = line.trim();
      if (/^__CODE_BLOCK_\d+__$/.test(tr)) { out.push(tr); return; }
      if (tr.indexOf('<div class="bb-table-wrap') === 0 || tr.indexOf('<tr>') === 0 || tr.indexOf('</table>') === 0) { out.push(line); return; }
      if (tr.indexOf('### ') === 0) { out.push('<h5>' + inlineFormat(tr.slice(4)) + '</h5>'); return; }
      if (tr.indexOf('## ') === 0) { out.push('<h4>' + inlineFormat(tr.slice(3)) + '</h4>'); return; }
      if (tr.indexOf('# ') === 0) { out.push('<h3>' + inlineFormat(tr.slice(2)) + '</h3>'); return; }
      if (tr.indexOf('> ') === 0) { out.push('<blockquote class="chat-quote">' + inlineFormat(tr.slice(2)) + '</blockquote>'); return; }
      if (tr.indexOf('- ') === 0 || tr.indexOf('* ') === 0) { out.push('<div class="chat-li"><span class="chat-dot">&bull;</span> ' + inlineFormat(tr.slice(2)) + '</div>'); return; }
      var num = tr.match(/^(\d+)\.\s+(.*)$/);
      if (num) { out.push('<div class="chat-li"><span class="chat-num">' + num[1] + '.</span> ' + inlineFormat(num[2]) + '</div>'); return; }
      if (tr === '') { out.push('<div style="height:6px"></div>'); return; }
      out.push('<div>' + inlineFormat(tr) + '</div>');
    });
    var result = out.join('');
    codeBlocks.forEach(function (item, idx) {
      var html = '<div class="chat-code-container"><div class="chat-code-header"><span>' + escHtml(item.lang) + '</span></div><pre class="bb-chat-code-block"><code>' + escHtml(item.code) + '</code></pre></div>';
      result = result.split('__CODE_BLOCK_' + idx + '__').join(html);
    });
    return result;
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
            var anthText = '';
            var anthReason = '';
            obj.content.forEach(function (blk) {
              if (blk && blk.type === 'text') anthText += (blk.text || '');
              else if (blk && blk.type === 'thinking') anthReason += (blk.thinking || '');
            });
            return { content: anthText, reasoning: anthReason };
          }
          if (Array.isArray(obj.choices) && obj.choices[0] && obj.choices[0].message) obj = obj.choices[0].message;
          var content = typeof obj.content === 'string' ? obj.content : (typeof obj.text === 'string' ? obj.text : '');
          var reasoning = typeof obj.reasoning === 'string' ? obj.reasoning : (typeof obj.reasoning_content === 'string' ? obj.reasoning_content : '');
          if (!reasoning && Array.isArray(obj.reasoning_details)) {
            reasoning = obj.reasoning_details.map(function (rd) {
              if (typeof rd === 'string') return rd;
              if (rd && typeof rd.text === 'string') return rd.text;
              if (rd && typeof rd.summary === 'string') return rd.summary;
              return '';
            }).join('');
          }
          if (content || reasoning) return { content: content, reasoning: reasoning };
        }
      } catch (e) {
        if (e && e.message && trimmed.indexOf('"error"') !== -1) throw e;
      }
    }
    return { content: raw, reasoning: '' };
  }

  var TOOL_ALIASES = {
    list_sprite: 'list_sprites',
    get_sprites: 'list_sprites',
    get_sprite: 'get_sprite_data',
    sprite_data: 'get_sprite_data',
    sprite_scripts: 'get_sprite_scripts',
    get_scripts: 'get_sprite_scripts',
    list_costume: 'list_costumes',
    get_costumes: 'list_costumes',
    inspect_project: 'inspect_project_tree',
    project_tree: 'inspect_project_tree',
    list_blocks: 'search_blocks',
    find_blocks: 'search_blocks',
    find_block: 'search_blocks',
    check_blocks: 'check_project',
    validate_project: 'check_project',
    lint_project: 'check_project',
    add_block: 'add_blocks_dsl',
    add_blocks: 'add_blocks_dsl',
    write_dsl: 'add_blocks_dsl',
    write_script: 'add_blocks_dsl',
    edit_script: 'replace_script',
    update_script: 'replace_script',
    patch_script: 'replace_script',
    remove_block: 'delete_block',
    delete_script: 'delete_block',
    clear_scripts: 'clear_sprite_scripts',
    add_costume: 'draw_costume',
    create_costume: 'draw_costume',
    set_costume: 'switch_costume',
    create_var: 'create_variable',
    add_variable: 'create_variable',
    set_var: 'set_variable',
    get_var: 'get_variable',
    add_list: 'create_list',
    update_list: 'set_list',
    set_props: 'set_sprite_properties',
    set_properties: 'set_sprite_properties',
    update_sprite: 'set_sprite_properties',
    screenshot: 'capture_stage_snapshot',
    view_stage: 'capture_stage_snapshot',
    stage_snapshot: 'capture_stage_snapshot',
    capture_stage: 'capture_stage_snapshot',
    run_tests: 'test_project',
    test_game: 'test_project',
    run_game: 'run_project',
    stop_game: 'stop_project',
    list_ext: 'list_extensions',
    load_ext: 'load_extension',
    remove_ext: 'remove_extension',
    uninstall_extension: 'remove_extension',
    comment: 'add_comment',
    plan: 'present_plan',
    checklist: 'set_checklist',
    update_checklist: 'update_checklist_item',
    press_key: 'simulate_input',
    send_input: 'simulate_input'
  };

  function levenshteinDistance(a, b) {
    a = String(a || '').toLowerCase();
    b = String(b || '').toLowerCase();
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var row = [];
    for (var j = 0; j <= b.length; j++) row[j] = j;
    for (var i = 1; i <= a.length; i++) {
      var prev = i;
      for (var k = 1; k <= b.length; k++) {
        var val = (a.charAt(i - 1) === b.charAt(k - 1)) ? row[k - 1] : Math.min(row[k - 1], prev, row[k]) + 1;
        row[k - 1] = prev;
        prev = val;
      }
      row[b.length] = prev;
    }
    return row[b.length];
  }

  function suggestClosestMatches(input, candidates, maxDist, limit) {
    var s = String(input || '').toLowerCase();
    if (!s || !Array.isArray(candidates) || !candidates.length) return [];
    var scored = [];
    candidates.forEach(function (c) {
      var cs = String(c || '');
      var cl = cs.toLowerCase();
      var d = levenshteinDistance(s, cl);
      if (cl.indexOf(s) !== -1 || s.indexOf(cl) !== -1) d = Math.min(d, 1);
      if (d <= (maxDist || 4)) scored.push({ name: cs, dist: d });
    });
    scored.sort(function (x, y) { return x.dist - y.dist; });
    return scored.slice(0, limit || 3).map(function (x) { return x.name; });
  }

  function sanitizeJsonText(raw) {
    var s = String(raw || '').replace(/^\uFEFF/, '').trim();
    s = s.replace(/^```(?:json|action|tool_call)?\s*/i, '').replace(/\s*```$/i, '').trim();
    var out = '';
    var inStr = false;
    var esc = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (inStr) {
        if (esc) {
          out += ch;
          esc = false;
          continue;
        }
        if (ch === '\\') {
          out += ch;
          esc = true;
          continue;
        }
        if (ch === '"') {
          out += ch;
          inStr = false;
          continue;
        }
        var code = ch.charCodeAt(0);
        if (ch === '\n') { out += '\\n'; continue; }
        if (ch === '\r') { out += '\\r'; continue; }
        if (ch === '\t') { out += '\\t'; continue; }
        if (code < 0x20) { out += ' '; continue; }
        out += ch;
      } else {
        if (ch === '/' && s.charAt(i + 1) === '/') {
          while (i < s.length && s.charAt(i) !== '\n') i++;
          out += '\n';
          continue;
        }
        if (ch === '"') {
          inStr = true;
          out += ch;
          continue;
        }
        if (ch === ',') {
          var look = i + 1;
          while (look < s.length && /\s/.test(s.charAt(look))) look++;
          var nextCh = s.charAt(look);
          if (nextCh === '}' || nextCh === ']') continue;
        }
        out += ch;
      }
    }
    return out;
  }

  function tryParseAndRepairJson(rawInner) {
    var trimmed = String(rawInner || '').replace(/^\uFEFF/, '').trim();
    if (!trimmed) return { ok: false, error: 'Empty action body' };
    var stripped = trimmed.replace(/^```(?:json|action|tool_call)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try {
      var strictVal = JSON.parse(stripped);
      if (typeof strictVal === 'string') {
        try { return { ok: true, value: JSON.parse(strictVal), repaired: true }; } catch (e0) {}
      }
      return { ok: true, value: strictVal, repaired: false };
    } catch (firstErr) {
      var fixed = sanitizeJsonText(stripped);
      try {
        return { ok: true, value: JSON.parse(fixed), repaired: true };
      } catch (secondErr) {
        var firstBrace = fixed.indexOf('{');
        var lastBrace = fixed.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace > firstBrace) {
          try {
            return { ok: true, value: JSON.parse(fixed.slice(firstBrace, lastBrace + 1)), repaired: true };
          } catch (thirdErr) {}
        }
        var firstArr = fixed.indexOf('[');
        var lastArr = fixed.lastIndexOf(']');
        if (firstArr !== -1 && lastArr > firstArr) {
          try {
            return { ok: true, value: JSON.parse(fixed.slice(firstArr, lastArr + 1)), repaired: true };
          } catch (fourthErr) {}
        }
        return {
          ok: false,
          error: (secondErr && secondErr.message) || (firstErr && firstErr.message) || 'Invalid JSON'
        };
      }
    }
  }

  function normalizeSingleActionObject(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    var rawType = typeof obj.type === 'string' ? obj.type
      : (typeof obj.tool === 'string' ? obj.tool
      : (typeof obj.name === 'string' ? obj.name
      : (typeof obj.action === 'string' ? obj.action : '')));
    rawType = rawType.trim();
    if (!rawType) return null;

    var canonicalType = TOOL_ALIASES[rawType.toLowerCase()] || rawType;
    var argsObj = null;
    var rawArgs = obj.args !== undefined ? obj.args
      : (obj.arguments !== undefined ? obj.arguments
      : (obj.params !== undefined ? obj.params
      : (obj.parameters !== undefined ? obj.parameters
      : (obj.input !== undefined ? obj.input : undefined))));

    if (typeof rawArgs === 'string') {
      var parsedArgs = tryParseAndRepairJson(rawArgs);
      argsObj = (parsedArgs.ok && parsedArgs.value && typeof parsedArgs.value === 'object' && !Array.isArray(parsedArgs.value))
        ? parsedArgs.value
        : {};
    } else if (rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)) {
      argsObj = Object.assign({}, rawArgs);
    } else {
      argsObj = {};
      Object.keys(obj).forEach(function (k) {
        if (k === 'type' || k === 'tool' || k === 'name' || k === 'action' || k === 'args' || k === 'arguments' || k === 'params' || k === 'parameters' || k === 'input') return;
        argsObj[k] = obj[k];
      });
    }

    if (rawArgs === undefined && obj.type && obj.name !== undefined && argsObj.name === undefined) {
      argsObj.name = obj.name;
    }

    return {
      type: canonicalType,
      args: argsObj,
      _originalType: rawType !== canonicalType ? rawType : undefined
    };
  }

  function extractActionsWithErrors(content) {
    var actions = [];
    var errors = [];
    var repairedCount = 0;
    var src = String(content || '');
    var rawBlocks = [];
    var match;

    var reAction = /<action(?:\s+[^>]*)?>([\s\S]*?)<\/action>/gi;
    while ((match = reAction.exec(src))) rawBlocks.push({ raw: match[1], label: 'action', index: match.index });
    var reTool = /<tool_call(?:\s+[^>]*)?>([\s\S]*?)<\/tool_call>/gi;
    while ((match = reTool.exec(src))) rawBlocks.push({ raw: match[1], label: 'tool_call', index: match.index });
    var reFence = /```(?:action|tool_call)\s*\n([\s\S]*?)```/gi;
    while ((match = reFence.exec(src))) rawBlocks.push({ raw: match[1], label: 'fence', index: match.index });

    rawBlocks.sort(function (a, b) { return a.index - b.index; });

    rawBlocks.forEach(function (blk, i) {
      var idx = i + 1;
      var parsed = tryParseAndRepairJson(blk.raw);
      if (!parsed.ok) {
        var preview = String(blk.raw || '').trim().slice(0, 120).replace(/\s+/g, ' ');
        errors.push('Action #' + idx + ' (' + blk.label + ') has invalid JSON: ' + parsed.error +
          ' | Preview: "' + preview + '". Tip: use add_blocks_dsl instead of raw XML, and ensure all quotes inside JSON strings are escaped (\\").');
        return;
      }
      if (parsed.repaired) repairedCount++;
      var val = parsed.value;
      if (Array.isArray(val)) {
        if (!val.length) {
          errors.push('Action #' + idx + ' contained an empty JSON array.');
          return;
        }
        val.forEach(function (item, subIdx) {
          var normItem = normalizeSingleActionObject(item);
          if (normItem) actions.push(normItem);
          else errors.push('Action #' + idx + '[' + subIdx + '] is missing a valid string "type" field.');
        });
      } else {
        var norm = normalizeSingleActionObject(val);
        if (norm) actions.push(norm);
        else errors.push('Action #' + idx + ' is missing a valid string "type" field (expected {"type":"tool_name","args":{...}}).');
      }
    });

    var openAction = (src.match(/<action(?:\s+[^>]*)?>/gi) || []).length;
    var closeAction = (src.match(/<\/action>/gi) || []).length;
    if (openAction > closeAction) {
      errors.push('Detected an unclosed <action> tag (output was likely truncated). Emit a shorter action or split large DSL/SVG edits into smaller calls.');
    }
    var openTool = (src.match(/<tool_call(?:\s+[^>]*)?>/gi) || []).length;
    var closeTool = (src.match(/<\/tool_call>/gi) || []).length;
    if (openTool > closeTool) {
      errors.push('Detected an unclosed <tool_call> tag (output was likely truncated). Use <action>...</action> and split large calls.');
    }

    return { actions: actions, errors: errors, repairedCount: repairedCount };
  }

  function extractActions(content) {
    return extractActionsWithErrors(content).actions;
  }
  function extractAction(content) {
    var acts = extractActions(content);
    return acts.length ? acts[0] : null;
  }
  var toastContainer = null;
  function ensureToastContainer() {
    if (toastContainer && document.body.contains(toastContainer)) return toastContainer;
    toastContainer = document.createElement('div');
    toastContainer.id = 'beabea-toast-container';
    toastContainer.className = 'bb-toast-container';
    document.body.appendChild(toastContainer);
    return toastContainer;
  }

  function showActionToast(title, detail, level) {
    if (!enableHighlightEffects) return;
    injectCSS();
    var container = ensureToastContainer();
    var toast = document.createElement('div');
    toast.className = 'bb-toast bb-toast-' + (level || 'success');
    toast.innerHTML =
      '<img src="' + BEABEA_AVATAR + '" class="bb-toast-avatar">' +
      '<div class="bb-toast-body">' +
      '  <div class="bb-toast-title">' + escHtml(title) + '</div>' +
      (detail ? '<div class="bb-toast-detail">' + escHtml(detail) + '</div>' : '') +
      '</div>';
    container.appendChild(toast);
    setTimeout(function () {
      toast.classList.add('bb-toast-hide');
      setTimeout(function () { toast.remove(); }, 350);
    }, 3800);
  }

  function getScratchBlocks() {
    return window.ScratchBlocks || window.Blockly || null;
  }

  function highlightBlocks(blockIds) {
    if (!enableHighlightEffects || !blockIds || !blockIds.length) return;
    injectCSS();
    var sb = getScratchBlocks();
    var ws = sb && sb.getMainWorkspace ? sb.getMainWorkspace() : null;
    if (ws && typeof ws.centerOnBlock === 'function') {
      try { ws.centerOnBlock(blockIds[0]); } catch (e) {}
    }
    setTimeout(function () {
      blockIds.forEach(function (id) {
        var el = document.querySelector('.blocklySvg [data-id="' + CSS.escape(id) + '"]');
        if (el) {
          el.classList.add('bb-block-glow');
          setTimeout(function () { el.classList.remove('bb-block-glow'); }, 4500);
        }
      });
    }, 80);
  }

  function highlightStage() {
    if (!enableHighlightEffects) return;
    injectCSS();
    var canvas = null;
    try {
      canvas = Scratch.vm && Scratch.vm.runtime && Scratch.vm.runtime.renderer && Scratch.vm.runtime.renderer.canvas;
    } catch (e) {}
    if (!canvas) canvas = document.querySelector('[class*="stage_stage"] canvas');
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var ring = document.createElement('div');
    ring.className = 'bb-stage-glow-ring';
    ring.style.top = rect.top + 'px';
    ring.style.left = rect.left + 'px';
    ring.style.width = rect.width + 'px';
    ring.style.height = rect.height + 'px';
    document.body.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 2200);
  }
  function buildSystemPrompt(extraOpts) {
    extraOpts = extraOpts || {};
    var lang = getLocale() === 'vi' ? 'Vietnamese' : 'English';
    var extList = Object.values(KNOWN_EXTENSIONS).map(function (e) {
      return '- ' + e.name + ' (' + e.id + '): ' + e.desc;
    }).join('\n');

    var activeTargetName = '';
    try {
      if (Scratch.vm && Scratch.vm.editingTarget) {
        activeTargetName = Scratch.vm.editingTarget.getName ? Scratch.vm.editingTarget.getName() : Scratch.vm.editingTarget.sprite.name;
      }
    } catch (e) {}

    var projectSummary = '';
    try {
      var sprites = getAllSpritesData();
      if (sprites.length > 0) {
        projectSummary = 'PROJECT SPRITES:\n' + sprites.map(function (s) {
          return '- ' + [
            s.name + (s.isStage ? ' (Stage)' : ''),
            s.blockCount + ' blocks',
            s.variables.length + ' vars',
            s.lists.length + ' lists',
            s.costumes.length + ' costumes'
          ].join(' | ');
        }).join('\n');
      }
    } catch (e) {}

    var activeVision = getModelVisionCapability(currentProvider, getActiveModel(currentProvider));
    var toolContract =
      'STRICT TOOL-CALLING CONTRACT:\n' +
      '- Emit tool calls strictly as valid JSON inside `<action>...</action>` tags (ONE JSON object per tag; NO trailing commas, NO unescaped raw newlines inside strings).\n' +
      '  <action>{"type":"tool_name","args":{...}}</action>\n' +
      '- You MAY emit MULTIPLE `<action>` tags in one reply — BeaBea executes them sequentially in order (batch mode) and returns all results together.\n' +
      '- Do NOT hallucinate tool names or parameters. Only use tools listed below. If a previous call returned an error (`code` + `hint`), read it carefully, fix the root cause, and retry.\n' +
      '- Always pass explicit `"sprite_name"` in sprite tools (`"Stage"` for the stage, or exact sprite name).\n' +
      '- Never claim you edited the project without emitting the actual `<action>` call(s). Keep going until every checklist item and verification step succeeds.\n\n' +
      'CORE WORKFLOW (Gandi-CLI style):\n' +
      '1. Inspect first when structure/IDs are unknown: use lightweight tools (`get_sprite_scripts`, `list_costumes`, `get_costume`) instead of pulling full `get_sprite_data` when you only need one slice.\n' +
      '2. Create data before using it: call `create_variable` / `create_list` (with initial value/items) before `set_variable` / `set_list` if they do not exist yet.\n' +
      '3. Prefer `add_blocks_dsl` for new scripts and `replace_script` (atomic, keeps x/y) when editing an existing script by `block_id`. Only fall back to `add_blocks_xml` for rare or extension blocks.\n' +
      '4. For unfamiliar/extension blocks: call `search_blocks` first, or `load_extension` (it returns ALL blocks of the newly loaded extension immediately!).\n' +
      '5. If a tool result says output was truncated with a ref ID (e.g. `out_1`), call `recall_output({"id":"out_1","offset":0,"limit":2000})` or `recall_output({"id":"out_1","query":"keyword"})` instead of guessing.\n' +
      '6. After big edits, verify with `check_project` (static check) -> `test_project` (runtime with `frames` + `inputs` + `watch_sprites`/`watch_vars`). Use `add_comment` to briefly explain complex scripts when helpful.\n\n' +
      'READ-ONLY, PLANNING & CHECKLIST TOOLS (allowed in ALL modes including Ask & Plan):\n' +
      '- list_sprites: {}\n' +
      '- list_extensions: {} -> Lists currently loaded extensions (id, name, blockCount) + built-in Scratch extension IDs you can load.\n' +
      '- search_blocks: {"query":"pen"} -> Discovers exact opcodes, inputs, fields & syntax from live ScratchBlocks + loaded extensions.\n' +
      '- check_project: {"sprite_name":"optional"} -> Validates scripts for unknown opcodes, missing vars/lists/costumes & broken refs.\n' +
      '- inspect_project_tree: {} -> Full Stage + sprites tree (props, script IDs, vars, lists, costumes, sounds).\n' +
      '- get_sprite_data: {"sprite_name":"Player"} -> Full summary (scripts, block IDs, vars, lists, costume names, props).\n' +
      '- get_sprite_scripts: {"sprite_name":"Player"} -> ONLY scripts (id, x, y, compact code) + comments.\n' +
      '- list_costumes: {"sprite_name":"Player"} -> ONLY costume list (index, name, format, isCurrent).\n' +
      '- get_costume: {"sprite_name":"Player","costume_name":"costume1"} (or costume_index: 0) -> Specific costume details; includes SVG source for vector costumes.\n' +
      '- get_variable: {"sprite_name":"Player","name":"score"}\n' +
      '- get_list: {"sprite_name":"Player","name":"items"}\n' +
      '- get_runtime_errors: {"clear":false}\n' +
      '- get_agent_logs: {"limit":20,"level":"error|warn|success|info"} -> Reads recent agent action logs.\n' +
      '- recall_output: {"id":"out_1","offset":0,"limit":2000,"query":"optional"} -> Reads truncated tool output saved in memory.\n' +
      '- save_memory: {"category":"fact|decision","text":"..."} -> Saves durable project conventions or design decisions.\n' +
      '- recall_memory: {"query":"optional"} -> Reads saved project memory and latest session digest.\n' +
      '- capture_stage_snapshot: {} -> Captures a live PNG screenshot of the Stage (vision models receive the image directly!).\n' +
      '- present_plan: {"title":"Plan title","steps":[{"step":1,"tool":"add_blocks_dsl","args":{...},"description":"..."}]} -> Interactive Plan Review card.\n' +
      '- set_checklist: {"title":"Task title","items":[{"id":"1","text":"Step 1","status":"pending"}]} -> Creates/replaces live checklist.\n' +
      '- update_checklist_item: {"id":"1","status":"in_progress|done|failed|pending","text":"optional"} -> Updates a checklist item.\n\n' +
      'MUTATING / DEBUG TOOLS (Code & Debug modes only):\n' +
      '- create_sprite: {"sprite_name":"Enemy","x":0,"y":0,"size":100,"visible":true,"svg":"optional <svg...>"}\n' +
      '- delete_sprite: {"sprite_name":"Enemy"}\n' +
      '- rename_sprite: {"sprite_name":"Sprite1","new_name":"Player"}\n' +
      '- select_sprite: {"sprite_name":"Player"}\n' +
      '- add_blocks_dsl (PREFERRED — shorter & safer than raw XML!): {"sprite_name":"Player","dsl":"when flag at 40,40 {\\n  set var \\"score\\" = 0;\\n  forever {\\n    if key \\"space\\" pressed {\\n      change y by 10;\\n    }\\n  }\\n}","dry_run":false,"expected_revision":"optional"}\n' +
      '  DSL syntax:\n' +
      '  * Headers (optional "at x, y" or "@at x, y" line): when flag | when key "space" | when clicked | when receive "msg" | when broadcast "msg" | when clone starts\n' +
      '  * Control: forever { } | repeat N { } | repeat until <cond> { } | every N seconds { } | if <cond> { } [else if <cond> { }] [else { }] | wait N | wait until <cond> | stop all | stop this script | stop other scripts | create clone | delete this clone\n' +
      '    (Do NOT place statements after cap blocks: forever, stop all, stop this script, delete this clone.)\n' +
      '  * Motion: move N | turn right N | turn left N | go to x, y | go to "mouse-pointer"|"random position"|"Sprite" | glide N secs to x, y | point towards "mouse-pointer"|"Sprite" | change x by N | change y by N | set x [=] N | set y [=] N | point [=] N | set rotation style "left-right"|"don\'t rotate"|"all around" | bounce\n' +
      '  * Looks: say "hi" [for N] | think "hmm" [for N] | switch costume "name" | next costume | switch backdrop "name" | next backdrop | show | hide | set size [=] N | change size by N | set effect "ghost" = N | change effect "ghost" by N | clear effects | go to front|back layer | go forward|backward N layers\n' +
      '  * Sound & Pen: play sound "name" [until done] | stop all sounds | set volume [=] N | change volume by N | pen down | pen up | erase all | stamp | set pen color "#ff0000" | set pen size [=] N | change pen size by N\n' +
      '  * Sensing: ask "question" | reset timer\n' +
      '  * Vars / Lists / Events: set var "score" = val | change var "score" by N | show var "score" | hide var "score" | add val to list "items" | insert val at N of list "items" | replace item N of list "items" with val | delete N of list "items" | delete all of list "items" | show list "items" | hide list "items" | broadcast "msg" [and wait]\n' +
      '  * Expressions & Conditions: +, -, *, /, mod/% (unary minus supported), round N, abs N, join "a" "b", random A to B, length of list "items", item N of list "items", var "score", x pos, y pos, direction, size, timer, mouse x, mouse y | =, ==, !=, <, <=, >, >=, and, or, not, key "space" pressed, touching "Pipe"|"edge"|"mouse", mouse down\n' +
      '  * Comments: // note (safe inside quotes like "https://...")\n' +
      '- replace_script (PREFERRED for editing an existing script): {"sprite_name":"Player","block_id":"...","dsl":"when flag { ... }","dry_run":false,"expected_revision":"optional"} (or "xml":"...") -> Atomically replaces ONE top-level script in place (preserves x, y).\n' +
      '- add_blocks_xml (fallback ONLY for rare/extension blocks): {"sprite_name":"Player","xml":"<block ...>...</block>","x":40,"y":40,"dry_run":false,"expected_revision":"optional"}\n' +
      '  * XML rules: no <?xml?> header, no markdown fences, escape JSON quotes once, escape &/< /> in <field>, wrap numbers/text in <value name="..."><shadow type="math_number"><field name="NUM">10</field></shadow></value> or <shadow type="text">, chain blocks with <next>, loop bodies in <statement name="SUBSTACK">.\n' +
      '- delete_block: {"sprite_name":"Player","block_id":"..."} -> Deletes one block/stack by exact block_id.\n' +
      '- clear_sprite_scripts: {"sprite_name":"Player"} -> Removes ALL scripts on that sprite.\n' +
      '- draw_costume: {"sprite_name":"Player","costume_name":"Hero","svg":"<svg xmlns=\\"http://www.w3.org/2000/svg\\" width=\\"100\\" height=\\"100\\" viewBox=\\"0 0 100 100\\">...</svg>"} (or "commands":[...])\n' +
      '- switch_costume: {"sprite_name":"Player","costume":"Hero"}\n' +
      '- set_sprite_properties: {"sprite_name":"Player","x":0,"y":0,"size":100,"direction":90,"visible":true}\n' +
      '- create_variable: {"sprite_name":"Player","name":"score","value":0,"is_global":false}\n' +
      '- set_variable: {"sprite_name":"Player","name":"score","value":10}\n' +
      '- create_list: {"sprite_name":"Player","name":"items","value":["a","b"],"is_global":false}\n' +
      '- set_list: {"sprite_name":"Player","name":"items","value":["a","b"]}\n' +
      '- load_extension: {"id_or_url":"pen"} -> Loads a built-in extension ID or URL and returns all of its blocks.\n' +
      '- remove_extension: {"extension_id":"pen"} -> Unloads an extension from the project.\n' +
      '- add_comment: {"sprite_name":"Player","text":"Explain this script","block_id":"optional_id","x":40,"y":40,"width":200,"height":100,"minimized":false}\n' +
      '- run_project: {} | stop_project: {}\n' +
      '- clear_runtime_errors: {}\n' +
      '- test_project: {"duration_ms":1500,"frames":60,"inputs":[{"type":"key_down","key":"ArrowRight","at_frame":0}],"watch_sprites":["Player"],"watch_vars":["score","Player.hp"],"capture_snapshot":false}\n' +
      '- simulate_input: {"type":"key_press|key_down|key_up|click_stage|mouse_down|mouse_up","key":"space","x":0,"y":0,"duration_ms":150}\n\n' +
      'COMPLEX SCENARIOS PLAYBOOK:\n' +
      '- Unloaded extension: `list_extensions` -> `load_extension({"id_or_url":"pen"})` -> read returned `blocks` -> build with DSL/XML -> `check_project`.\n' +
      '- Multi-sprite coordination: use `is_global: true` vars/lists and `broadcast`/`when receive`.\n' +
      '- Error recovery: follow `code` and `hint` (`E_REVISION_CONFLICT` -> refresh scripts, `E_MISSING_VAR`/`E_MISSING_LIST` -> create first, `E_BAD_DSL`/`E_BAD_XML` -> fix exact line, `E_NOT_FOUND` -> inspect names/IDs).';

    if (bbMods.prompts && bbMods.prompts.composeSystemPrompt) {
      var memBlock = (bbMods.features && bbMods.features.formatMemoryForPrompt)
        ? bbMods.features.formatMemoryForPrompt(projectMemoryStore, getCurrentProjectKey())
        : '';
      var composed = bbMods.prompts.composeSystemPrompt({
        uiLocale: getLocale(),
        modelId: getActiveModel(currentProvider),
        providerId: currentProvider,
        mode: currentMode,
        activeTargetName: activeTargetName,
        selectedSpriteNames: selectedSpriteNames,
        visionSupported: activeVision.supported,
        projectSummary: projectSummary + (memBlock ? ('\n\n' + memBlock) : ''),
        toolContract: toolContract,
        knownExtensions: extList,
        mcpToolsText: formatMcpToolsForPrompt(),
        selectedSpriteDetails: extraOpts.selectedSpriteDetails || ''
      });
      if (extraOpts.returnParts) return composed;
      return composed.full;
    }

    var fallback = toolContract + '\n\n' + projectSummary + '\n' + (extraOpts.selectedSpriteDetails ? ('SELECTED SPRITE DETAILS:\n' + extraOpts.selectedSpriteDetails + '\n') : '') + 'Response language: ' + lang + '.\nKNOWN EXTENSIONS:\n' + extList;
    if (extraOpts.returnParts) return { staticPrefix: toolContract, dynamicSuffix: projectSummary, full: fallback };
    return fallback;
  }
  function getTargetByName(spriteName) {
    if (!Scratch.vm || !Scratch.vm.runtime || !Scratch.vm.runtime.targets) return null;
    var targets = Scratch.vm.runtime.targets;
    var lower = String(spriteName || '').toLowerCase();
    for (var i = 0; i < targets.length; i++) {
      var tObj = targets[i];
      if (!tObj.isOriginal) continue;
      var name = tObj.getName ? tObj.getName() : (tObj.sprite && tObj.sprite.name);
      if (name === spriteName) return tObj;
      if (lower === 'stage' && tObj.isStage) return tObj;
    }
    for (var j = 0; j < targets.length; j++) {
      var tObj2 = targets[j];
      if (!tObj2.isOriginal) continue;
      var name2 = tObj2.getName ? tObj2.getName() : (tObj2.sprite && tObj2.sprite.name);
      if (name2 && name2.toLowerCase() === lower) return tObj2;
    }
    return null;
  }

  function serializeBlockNode(blocksMap, blockId, depth) {
    if (!blockId || !blocksMap[blockId] || depth > 12) return '';
    var b = blocksMap[blockId];
    var parts = [b.opcode || 'unknown'];
    if (b.fields) {
      var fKeys = Object.keys(b.fields);
      if (fKeys.length) {
        parts.push('[' + fKeys.map(function (k) { return k + '=' + (b.fields[k] && b.fields[k].value); }).join(', ') + ']');
      }
    }
    if (b.inputs) {
      var iKeys = Object.keys(b.inputs);
      iKeys.forEach(function (k) {
        var inp = b.inputs[k];
        if (!inp) return;
        if (k === 'SUBSTACK' || k === 'SUBSTACK2') {
          var sub = serializeChain(blocksMap, inp.block, depth + 1);
          parts.push(k + ': { ' + sub + ' }');
        } else if (inp.block && blocksMap[inp.block]) {
          parts.push(k + '=(' + serializeBlockNode(blocksMap, inp.block, depth + 1) + ')');
        }
      });
    }
    return parts.join(' ');
  }

  function serializeChain(blocksMap, startId, depth) {
    var out = [];
    var curr = startId;
    var guard = 0;
    while (curr && blocksMap[curr] && guard < 40) {
      out.push(serializeBlockNode(blocksMap, curr, depth));
      curr = blocksMap[curr].next;
      guard++;
    }
    return out.join(' -> ');
  }

  function makeAgentError(code, message, hint, extra) {
    var out = { error: String(message || code), code: code };
    if (hint) out.hint = hint;
    if (extra && typeof extra === 'object') {
      Object.keys(extra).forEach(function (k) { out[k] = extra[k]; });
    }
    return out;
  }

  function enrichAgentError(res) {
    if (!res || !res.error || res.code) return res;
    var msg = String(res.error);
    var code = 'E_TOOL_ERROR';
    var hint = '';
    if (/unknown action/i.test(msg)) {
      code = 'E_UNKNOWN_ACTION';
      hint = 'Use only documented tool names from the system prompt.';
    } else if (/mutations disabled|blocked/i.test(msg)) {
      code = 'E_MODE_BLOCKED';
      hint = 'Switch to Code or Debug mode (or use present_plan in Plan mode).';
    } else if (/revision/i.test(msg)) {
      code = 'E_REVISION_CONFLICT';
      hint = 'Call get_sprite_scripts to fetch the latest revision and block IDs before retrying.';
    } else if (/variable not found/i.test(msg)) {
      code = 'E_MISSING_VAR';
      hint = 'Call create_variable first, then retry set_variable.';
    } else if (/list not found/i.test(msg)) {
      code = 'E_MISSING_LIST';
      hint = 'Call create_list first, then retry set_list.';
    } else if (/sprite not found|block not found|costume not found|not found/i.test(msg)) {
      code = 'E_NOT_FOUND';
      hint = 'Inspect the project first (list_sprites, get_sprite_scripts, or list_costumes) to get exact names/IDs.';
    } else if (/dsl syntax error/i.test(msg)) {
      code = 'E_BAD_DSL';
      hint = 'Fix the DSL line mentioned above and retry (or test first with dry_run: true).';
    } else if (/invalid xml|xml\/block error/i.test(msg)) {
      code = 'E_BAD_XML';
      hint = 'Prefer add_blocks_dsl instead of raw XML, or fix the reported XML line/column.';
    } else if (/missing /i.test(msg)) {
      code = 'E_MISSING_ARG';
      hint = 'Provide all required arguments for this tool call.';
    } else if (/cannot remove beabea/i.test(msg)) {
      code = 'E_PROTECTED';
      hint = 'Choose a different extension_id.';
    } else if (/workspace|code tab/i.test(msg)) {
      code = 'E_WORKSPACE_UNAVAILABLE';
      hint = 'Ensure the editor is open and retry.';
    }
    var copy = Object.assign({}, res, { code: code });
    if (hint && !copy.hint) copy.hint = hint;
    return copy;
  }

  function computeSpriteRevision(target) {
    if (!target) return null;
    var blocksMap = (target.blocks && target.blocks._blocks) ? target.blocks._blocks : {};
    var blockKeys = Object.keys(blocksMap).sort();
    var parts = [];
    for (var i = 0; i < blockKeys.length; i++) {
      var id = blockKeys[i];
      var b = blocksMap[id];
      if (!b) continue;
      parts.push(id + ':' + (b.opcode || '') + ':' + (b.next || '') + ':' + (b.parent || '') + ':' +
        Math.round(b.x || 0) + ',' + Math.round(b.y || 0));
    }
    if (target.comments) {
      Object.keys(target.comments).sort().forEach(function (cid) {
        var c = target.comments[cid];
        if (c) parts.push('C:' + cid + ':' + (c.text || '').length);
      });
    }
    var str = parts.join('|');
    var h = 2166136261;
    for (var j = 0; j < str.length; j++) {
      h ^= str.charCodeAt(j);
      h = Math.imul(h, 16777619);
    }
    return 'rev_' + ((h >>> 0).toString(16));
  }

  function checkExpectedRevision(target, args, spriteName) {
    if (!args || !args.expected_revision) return null;
    var currentRev = computeSpriteRevision(target);
    if (String(args.expected_revision) !== String(currentRev)) {
      return makeAgentError(
        'E_REVISION_CONFLICT',
        'Sprite "' + spriteName + '" changed since revision ' + args.expected_revision + ' (current: ' + currentRev + ').',
        'Call get_sprite_scripts({"sprite_name":"' + spriteName + '"}) to read the latest state and retry.',
        { expectedRevision: args.expected_revision, currentRevision: currentRev }
      );
    }
    return null;
  }

  function postSimulatedInput(vm, evt) {
    if (!vm || typeof vm.postIOData !== 'function' || !evt || !evt.type) return false;
    var type = String(evt.type).toLowerCase();
    var canvas = null;
    try { canvas = (vm.runtime && vm.runtime.renderer && vm.runtime.renderer.canvas) || document.querySelector('[class*="stage_stage"] canvas'); } catch (e) {}
    var cw = (canvas && canvas.clientWidth) || 480;
    var ch = (canvas && canvas.clientHeight) || 360;

    function toCanvasXY(sx, sy) {
      return {
        x: Math.round(((Number(sx) || 0) + 240) / 480 * cw),
        y: Math.round((180 - (Number(sy) || 0)) / 360 * ch)
      };
    }

    if (type === 'key_down' || type === 'keydown') {
      vm.postIOData('keyboard', { key: String(evt.key || 'space'), isDown: true });
      return true;
    }
    if (type === 'key_up' || type === 'keyup') {
      vm.postIOData('keyboard', { key: String(evt.key || 'space'), isDown: false });
      return true;
    }
    if (type === 'key_press' || type === 'keypress') {
      var k = String(evt.key || 'space');
      vm.postIOData('keyboard', { key: k, isDown: true });
      setTimeout(function () {
        try { vm.postIOData('keyboard', { key: k, isDown: false }); } catch (e) {}
      }, Math.max(30, Math.min(2000, Number(evt.duration_ms) || 120)));
      return true;
    }
    if (type === 'mouse_move' || type === 'mousemove') {
      var mv = toCanvasXY(evt.x, evt.y);
      vm.postIOData('mouse', { x: mv.x, y: mv.y, canvasWidth: cw, canvasHeight: ch });
      return true;
    }
    if (type === 'mouse_down' || type === 'mousedown') {
      var md = toCanvasXY(evt.x, evt.y);
      vm.postIOData('mouse', { x: md.x, y: md.y, isDown: true, canvasWidth: cw, canvasHeight: ch });
      return true;
    }
    if (type === 'mouse_up' || type === 'mouseup') {
      var mu = toCanvasXY(evt.x, evt.y);
      vm.postIOData('mouse', { x: mu.x, y: mu.y, isDown: false, canvasWidth: cw, canvasHeight: ch });
      return true;
    }
    if (type === 'click_stage' || type === 'click') {
      var cl = toCanvasXY(evt.x, evt.y);
      vm.postIOData('mouse', { x: cl.x, y: cl.y, isDown: true, canvasWidth: cw, canvasHeight: ch });
      setTimeout(function () {
        try { vm.postIOData('mouse', { x: cl.x, y: cl.y, isDown: false, canvasWidth: cw, canvasHeight: ch }); } catch (e) {}
      }, Math.max(30, Math.min(1000, Number(evt.duration_ms) || 80)));
      return true;
    }
    return false;
  }

  function extractSpriteContext(spriteName) {
    var target = getTargetByName(spriteName);
    if (!target) return null;

    var blocksMap = (target.blocks && target.blocks._blocks) ? target.blocks._blocks : {};
    var blockIds = Object.keys(blocksMap);
    var scripts = [];
    var opcodesSet = {};

    blockIds.forEach(function (id) {
      var b = blocksMap[id];
      if (!b) return;
      if (b.opcode) opcodesSet[b.opcode] = true;
      if (b.topLevel) {
        scripts.push({
          id: id,
          code: serializeChain(blocksMap, id, 0)
        });
      }
    });

    var variables = [];
    var lists = [];
    if (target.variables) {
      Object.values(target.variables).forEach(function (v) {
        if (v.isList) {
          lists.push({ name: v.name, length: Array.isArray(v.value) ? v.value.length : 0, preview: Array.isArray(v.value) ? v.value.slice(0, 8) : [] });
        } else {
          variables.push({ name: v.name, value: v.value });
        }
      });
    }

    var costumes = [];
    if (target.sprite && target.sprite.costumes) {
      target.sprite.costumes.forEach(function (c, idx) {
        costumes.push({ index: idx, name: c.name, format: c.dataFormat });
      });
    }

    var sounds = [];
    if (target.sprite && target.sprite.sounds) {
      target.sprite.sounds.forEach(function (s) { sounds.push(s.name); });
    }

    return {
      id: target.id,
      name: target.getName ? target.getName() : target.sprite.name,
      revision: computeSpriteRevision(target),
      isStage: !!target.isStage,
      x: target.x,
      y: target.y,
      direction: target.direction,
      size: target.size,
      visible: target.visible,
      currentCostume: target.currentCostume,
      blockCount: blockIds.length,
      opcodes: Object.keys(opcodesSet),
      scripts: scripts,
      variables: variables,
      lists: lists,
      costumes: costumes,
      sounds: sounds
    };
  }

  function getAllSpritesData() {
    if (!Scratch.vm || !Scratch.vm.runtime || !Scratch.vm.runtime.targets) return [];
    var results = [];
    var targets = Scratch.vm.runtime.targets;
    for (var i = 0; i < targets.length; i++) {
      var target = targets[i];
      if (!target.isOriginal || !target.sprite) continue;
      var blocksMap = (target.blocks && target.blocks._blocks) ? target.blocks._blocks : {};
      var blockCount = Object.keys(blocksMap).length;
      var variables = [];
      var lists = [];
      if (target.variables) {
        Object.values(target.variables).forEach(function (v) {
          if (v.isList) lists.push(v.name);
          else variables.push(v.name);
        });
      }
      var costumes = [];
      if (target.sprite.costumes) {
        target.sprite.costumes.forEach(function (c) { costumes.push(c.name); });
      }
      results.push({
        id: target.id,
        name: target.getName ? target.getName() : target.sprite.name,
        isStage: !!target.isStage,
        blockCount: blockCount,
        variables: variables,
        lists: lists,
        costumes: costumes
      });
    }
    return results;
  }

  function formatSpriteDataForAI(spriteData) {
    if (!spriteData) return '';
    var md = '### Sprite: ' + spriteData.name + (spriteData.isStage ? ' (Stage)' : '') + '\n';
    if (!spriteData.isStage) {
      md += '- **Props:** x=' + Math.round(spriteData.x) + ', y=' + Math.round(spriteData.y) + ', size=' + spriteData.size + ', dir=' + Math.round(spriteData.direction) + ', visible=' + spriteData.visible + '\n';
    }
    md += '- **Blocks:** ' + spriteData.blockCount + ' total\n';
    if (spriteData.scripts.length) {
      md += '- **Scripts:**\n';
      spriteData.scripts.slice(0, 15).forEach(function (sc) {
        md += '  - `[' + sc.id + ']` ' + sc.code + '\n';
      });
    }
    if (spriteData.variables.length) {
      md += '- **Variables:** ' + spriteData.variables.map(function (v) { return v.name + '=' + JSON.stringify(v.value); }).join(', ') + '\n';
    }
    if (spriteData.lists.length) {
      md += '- **Lists:** ' + spriteData.lists.map(function (l) { return l.name + ' (' + l.length + ' items)'; }).join(', ') + '\n';
    }
    if (spriteData.costumes.length) {
      md += '- **Costumes:** ' + spriteData.costumes.map(function (c) { return c.name + '.' + c.format; }).join(', ') + '\n';
    }
    return md + '\n';
  }

  function formatAllSpritesForAI(allSprites) {
    if (!allSprites.length) return t('noSpritesFound');
    var md = '## Project Sprites Overview\n\n';
    allSprites.forEach(function (s) {
      md += '### ' + s.name + (s.isStage ? ' (Stage)' : '') + '\n';
      md += '- **Blocks:** ' + s.blockCount + '\n';
      if (s.variables.length) md += '- **Variables:** ' + s.variables.join(', ') + '\n';
      if (s.lists.length) md += '- **Lists:** ' + s.lists.join(', ') + '\n';
      if (s.costumes.length) md += '- **Costumes:** ' + s.costumes.slice(0, 10).join(', ') + (s.costumes.length > 10 ? ' ...' : '') + '\n';
      md += '\n';
    });
    return md;
  }

  function parseSpriteReferences(text) {
    var matches = text.match(/@([\p{L}\p{N}_-]+)/gu);
    if (!matches) return [];
    var names = matches.map(function (m) { return m.slice(1); });
    names.forEach(function (name) {
      if (getTargetByName(name) && selectedSpriteNames.indexOf(name) === -1) {
        selectedSpriteNames.push(name);
      }
    });
    return names;
  }
  function getMentionSprites(filter) {
    var sprites = getAllSpritesData();
    if (filter) {
      var f = filter.toLowerCase();
      sprites = sprites.filter(function (s) { return s.name.toLowerCase().indexOf(f) !== -1; });
    }
    return sprites;
  }

  function showMentionDropdown(inputEl, filter) {
    hideMentionDropdown();
    mentionFilter = filter || '';
    mentionSprites = getMentionSprites(mentionFilter);
    if (!mentionSprites.length) return;

    mentionDropdown = document.createElement('div');
    mentionDropdown.className = 'bb-mention-dropdown';
    mentionDropdown.id = 'beabea-mention-dropdown';

    var rect = inputEl.getBoundingClientRect();
    mentionDropdown.style.bottom = (window.innerHeight - rect.top + 6) + 'px';
    mentionDropdown.style.left = rect.left + 'px';

    mentionSprites.forEach(function (sprite, idx) {
      var item = document.createElement('div');
      item.className = 'bb-mention-item' + (idx === 0 ? ' selected' : '');
      item.dataset.index = idx;
      item.dataset.name = sprite.name;
      item.innerHTML =
        '<div class="sprite-icon">' + ICONS.sprite + '</div>' +
        '<span class="sprite-name">' + escHtml(sprite.name) + '</span>' +
        '<span class="sprite-type">' + (sprite.isStage ? 'Stage' : 'Sprite') + '</span>';
      item.onmousedown = function (ev) {
        ev.preventDefault();
        selectMentionItem(inputEl, sprite.name);
      };
      mentionDropdown.appendChild(item);
    });

    document.body.appendChild(mentionDropdown);
    mentionActive = true;
    mentionIndex = 0;
  }

  function hideMentionDropdown() {
    if (mentionDropdown) {
      mentionDropdown.remove();
      mentionDropdown = null;
    }
    mentionActive = false;
    mentionIndex = -1;
    mentionFilter = '';
  }

  function cleanupMentionDropdown() {
    hideMentionDropdown();
    hideMultiSpriteDropdown();
  }

  var multiSpriteDropdown = null;
  function showMultiSpriteSelector(contentEl) {
    if (multiSpriteDropdown) {
      hideMultiSpriteDropdown();
      return;
    }
    var sprites = getAllSpritesData();
    if (!sprites.length) return;

    multiSpriteDropdown = document.createElement('div');
    multiSpriteDropdown.className = 'bb-multi-sprite-dropdown';
    multiSpriteDropdown.id = 'beabea-multi-sprite-dropdown';

    var btn = contentEl.querySelector('#multiSelectBtn');
    var rect = btn ? btn.getBoundingClientRect() : { bottom: 100, right: 100 };
    multiSpriteDropdown.style.top = (rect.bottom + 4) + 'px';
    multiSpriteDropdown.style.right = Math.max(12, window.innerWidth - rect.right) + 'px';

    sprites.forEach(function (sprite) {
      var isSelected = selectedSpriteNames.indexOf(sprite.name) !== -1;
      var item = document.createElement('div');
      item.className = 'bb-multi-sprite-item' + (isSelected ? ' selected' : '');
      item.dataset.name = sprite.name;
      item.innerHTML =
        '<div class="sprite-icon">' + ICONS.sprite + '</div>' +
        '<span class="sprite-name">' + escHtml(sprite.name) + '</span>' +
        '<span class="sprite-type">' + (sprite.isStage ? 'Stage' : 'Sprite') + '</span>' +
        '<span class="sprite-check">' + (isSelected ? ICONS.check : '') + '</span>';
      item.onclick = function () { toggleSpriteSelection(sprite.name); };
      multiSpriteDropdown.appendChild(item);
    });

    var actionsDiv = document.createElement('div');
    actionsDiv.className = 'bb-multi-sprite-actions';
    actionsDiv.innerHTML =
      '<button class="bb-btn bb-btn-secondary" id="selectAllBtn" style="flex:1;font-size:11px;padding:6px">Chọn tất cả</button>' +
      '<button class="bb-btn bb-btn-secondary" id="clearAllBtn" style="flex:1;font-size:11px;padding:6px">Bỏ chọn</button>';
    multiSpriteDropdown.appendChild(actionsDiv);

    document.body.appendChild(multiSpriteDropdown);

    var selectAllBtn = multiSpriteDropdown.querySelector('#selectAllBtn');
    var clearAllBtn = multiSpriteDropdown.querySelector('#clearAllBtn');
    if (selectAllBtn) selectAllBtn.onclick = function () { selectAllSprites(); };
    if (clearAllBtn) clearAllBtn.onclick = function () { clearAllSprites(); };
  }

  function hideMultiSpriteDropdown() {
    if (multiSpriteDropdown) {
      multiSpriteDropdown.remove();
      multiSpriteDropdown = null;
    }
  }

  function toggleSpriteSelection(spriteName) {
    var idx = selectedSpriteNames.indexOf(spriteName);
    if (idx === -1) selectedSpriteNames.push(spriteName);
    else selectedSpriteNames.splice(idx, 1);
    selectedSpriteName = selectedSpriteNames.length === 1 ? selectedSpriteNames[0] : null;
    if (beabeaWindow) {
      var contentEl = beabeaWindow.getContentElement();
      if (contentEl) updateContextPane(contentEl);
    }
    hideMultiSpriteDropdown();
    if (beabeaWindow && beabeaWindow.getContentElement()) {
      showMultiSpriteSelector(beabeaWindow.getContentElement());
    }
  }

  function selectAllSprites() {
    selectedSpriteNames = getAllSpritesData().map(function (s) { return s.name; });
    selectedSpriteName = null;
    if (beabeaWindow && beabeaWindow.getContentElement()) updateContextPane(beabeaWindow.getContentElement());
    hideMultiSpriteDropdown();
  }

  function clearAllSprites() {
    selectedSpriteNames = [];
    selectedSpriteName = null;
    if (beabeaWindow && beabeaWindow.getContentElement()) updateContextPane(beabeaWindow.getContentElement());
    hideMultiSpriteDropdown();
  }

  function selectMentionItem(inputEl, spriteName) {
    var val = inputEl.value;
    var pos = inputEl.selectionStart;
    var before = val.slice(0, pos);
    var after = val.slice(pos);
    var match = before.match(/@([\p{L}\p{N}_-]*)$/u);
    if (match) {
      var start = pos - match[0].length;
      inputEl.value = val.slice(0, start) + '@' + spriteName + ' ' + after;
      inputEl.selectionStart = inputEl.selectionEnd = start + spriteName.length + 2;
    }
    if (selectedSpriteNames.indexOf(spriteName) === -1) selectedSpriteNames.push(spriteName);
    selectedSpriteName = spriteName;
    if (beabeaWindow && beabeaWindow.getContentElement()) updateContextPane(beabeaWindow.getContentElement());
    hideMentionDropdown();
    inputEl.focus();
  }

  function handleMentionKeydown(inputEl, e) {
    if (!mentionActive || !mentionDropdown) return false;
    var items = mentionDropdown.querySelectorAll('.bb-mention-item');
    if (!items.length) return false;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      mentionIndex = (mentionIndex + 1) % items.length;
      updateMentionSelection(items);
      return true;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      mentionIndex = (mentionIndex - 1 + items.length) % items.length;
      updateMentionSelection(items);
      return true;
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      if (mentionIndex >= 0 && items[mentionIndex]) {
        selectMentionItem(inputEl, items[mentionIndex].dataset.name);
      }
      return true;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      hideMentionDropdown();
      return true;
    }
    return false;
  }

  function updateMentionSelection(items) {
    items.forEach(function (item, idx) { item.classList.toggle('selected', idx === mentionIndex); });
    if (items[mentionIndex]) items[mentionIndex].scrollIntoView({ block: 'nearest' });
  }

  function setupMentionAutocomplete(inputEl) {
    inputEl.addEventListener('input', function (e) {
      var pos = e.target.selectionStart;
      var text = e.target.value.slice(0, pos);
      var match = text.match(/@([\p{L}\p{N}_-]*)$/u);
      if (match) showMentionDropdown(e.target, match[1]);
      else hideMentionDropdown();
    });
    inputEl.addEventListener('blur', function () {
      setTimeout(hideMentionDropdown, 150);
    });
  }
  function resolveTarget(args) {
    var spriteName = (args && args.sprite_name) || selectedSpriteName;
    if (!spriteName && Scratch.vm && Scratch.vm.editingTarget) {
      spriteName = Scratch.vm.editingTarget.getName ? Scratch.vm.editingTarget.getName() : Scratch.vm.editingTarget.sprite.name;
    }
    if (!spriteName) return { error: 'No sprite specified. Please provide sprite_name.' };
    var target = getTargetByName(spriteName);
    if (!target) return { error: 'Sprite not found: ' + spriteName };
    return { target: target, spriteName: target.getName ? target.getName() : target.sprite.name };
  }

  function getVariable(target, name) {
    if (!target || !target.variables) return null;
    var vars = Object.values(target.variables);
    for (var i = 0; i < vars.length; i++) {
      if (vars[i].name === name && !vars[i].isList) return vars[i];
    }
    return null;
  }

  function getList(target, name) {
    if (!target || !target.variables) return null;
    var vars = Object.values(target.variables);
    for (var i = 0; i < vars.length; i++) {
      if (vars[i].name === name && vars[i].isList) return vars[i];
    }
    return null;
  }

  function renderCanvasCommandsToPNG(width, height, commands) {
    return new Promise(function (resolve, reject) {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.min(960, Number(width) || 100));
        canvas.height = Math.max(1, Math.min(720, Number(height) || 100));
        var ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas 2D context unavailable'));

        (commands || []).forEach(function (cmd) {
          if (!cmd || !cmd.op) return;
          ctx.save();
          if (cmd.alpha !== undefined) ctx.globalAlpha = Number(cmd.alpha);
          if (cmd.fill) ctx.fillStyle = cmd.fill;
          if (cmd.stroke) ctx.strokeStyle = cmd.stroke;
          if (cmd.lineWidth !== undefined) ctx.lineWidth = Number(cmd.lineWidth);
          if (cmd.font) ctx.font = cmd.font;

          if (cmd.op === 'bg' || cmd.op === 'clear') {
            if (cmd.fill) {
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            } else {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
          } else if (cmd.op === 'rect') {
            if (cmd.fill) ctx.fillRect(cmd.x || 0, cmd.y || 0, cmd.w || 20, cmd.h || 20);
            if (cmd.stroke) ctx.strokeRect(cmd.x || 0, cmd.y || 0, cmd.w || 20, cmd.h || 20);
          } else if (cmd.op === 'circle') {
            ctx.beginPath();
            ctx.arc(cmd.x || 0, cmd.y || 0, cmd.r || 10, 0, Math.PI * 2);
            if (cmd.fill) ctx.fill();
            if (cmd.stroke) ctx.stroke();
          } else if (cmd.op === 'ellipse') {
            ctx.beginPath();
            ctx.ellipse(cmd.x || 0, cmd.y || 0, cmd.rx || 20, cmd.ry || 10, cmd.rot || 0, 0, Math.PI * 2);
            if (cmd.fill) ctx.fill();
            if (cmd.stroke) ctx.stroke();
          } else if (cmd.op === 'line') {
            ctx.beginPath();
            ctx.moveTo(cmd.x1 || 0, cmd.y1 || 0);
            ctx.lineTo(cmd.x2 || 0, cmd.y2 || 0);
            ctx.stroke();
          } else if (cmd.op === 'polygon' && Array.isArray(cmd.points) && cmd.points.length) {
            ctx.beginPath();
            ctx.moveTo(cmd.points[0][0], cmd.points[0][1]);
            for (var p = 1; p < cmd.points.length; p++) {
              ctx.lineTo(cmd.points[p][0], cmd.points[p][1]);
            }
            ctx.closePath();
            if (cmd.fill) ctx.fill();
            if (cmd.stroke) ctx.stroke();
          } else if (cmd.op === 'text') {
            if (cmd.align) ctx.textAlign = cmd.align;
            if (cmd.fill) ctx.fillText(String(cmd.text || ''), cmd.x || 0, cmd.y || 20);
            if (cmd.stroke) ctx.strokeText(String(cmd.text || ''), cmd.x || 0, cmd.y || 20);
          }
          ctx.restore();
        });

        canvas.toBlob(function (blob) {
          if (!blob) return reject(new Error('Failed to encode PNG'));
          blob.arrayBuffer().then(function (buf) {
            resolve(new Uint8Array(buf));
          }).catch(reject);
        }, 'image/png');
      } catch (e) {
        reject(e);
      }
    });
  }

  function encodeUTF8(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    var utf8 = unescape(encodeURIComponent(str));
    var arr = new Uint8Array(utf8.length);
    for (var i = 0; i < utf8.length; i++) arr[i] = utf8.charCodeAt(i);
    return arr;
  }

  function waitForCodeTab(targetId) {
    return new Promise(function (resolve, reject) {
      var attempts = 0;
      var maxAttempts = 30;
      function poll() {
        attempts++;
        var sb = getScratchBlocks();
        var ws = sb && sb.getMainWorkspace ? sb.getMainWorkspace() : null;
        var editingTarget = Scratch.vm && Scratch.vm.editingTarget;
        if (editingTarget && editingTarget.id === targetId && ws) {
          resolve();
        } else if (attempts >= maxAttempts) {
          reject(new Error('Open the Code tab first.'));
        } else {
          setTimeout(poll, 50);
        }
      }
      poll();
    });
  }

  function normalizeRawXml(rawXml) {
    var s = String(rawXml || '').trim();
    s = s.replace(/^\x60\x60\x60(?:xml|html)?\s*/i, '').replace(/\s*\x60\x60\x60$/i, '').trim();
    s = s.replace(/^<\?xml[^>]*\?>\s*/i, '').replace(/^<!DOCTYPE[^>]*>\s*/i, '').trim();
    if (s.indexOf('\\"') !== -1 && /type=\\"/.test(s)) {
      s = s.replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
    }
    if (s.indexOf("\\'") !== -1 && /type=\\'/.test(s)) {
      s = s.replace(/\\'/g, "'");
    }
    s = s.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');
    if (/^<xml[\s>]/i.test(s) && /<\/xml>\s*$/i.test(s)) {
      s = s.replace(/^<xml[^>]*>/i, '').replace(/<\/xml>\s*$/i, '').trim();
    }
    return s;
  }

  function formatXmlErrorSnippet(xmlText, lineNum, colNum) {
    var lines = String(xmlText || '').split(/\r?\n/);
    if (!lines.length) return '';
    var targetIdx = Math.max(0, Math.min(lines.length - 1, (lineNum || 1) - 1));
    var start = Math.max(0, targetIdx - 1);
    var end = Math.min(lines.length - 1, targetIdx + 1);
    var out = [];
    for (var i = start; i <= end; i++) {
      var prefix = (i === targetIdx ? '>>> ' : '    ') + (i + 1) + ' | ';
      out.push(prefix + lines[i].slice(0, 180));
      if (i === targetIdx && colNum && colNum > 0) {
        var pad = ' '.repeat(Math.min(prefix.length + colNum - 1, prefix.length + 180));
        out.push(pad + '^');
      }
    }
    return out.join('\n');
  }

  function checkXmlTagBalance(innerXml) {
    var stack = [];
    var tagRe = /<(\/?)([a-zA-Z_][\w:-]*)(?:\s[^<>]*?)?(\/?)>/g;
    var m;
    while ((m = tagRe.exec(innerXml))) {
      var isClose = m[1] === '/';
      var tagName = m[2];
      var isSelf = m[3] === '/';
      var lineNum = innerXml.slice(0, m.index).split(/\r?\n/).length;
      if (isSelf) continue;
      if (!isClose) {
        stack.push({ name: tagName, line: lineNum });
      } else {
        if (!stack.length) {
          return 'Line ' + lineNum + ': Unexpected closing tag </' + tagName + '> with no matching opening tag.';
        }
        var top = stack.pop();
        if (top.name !== tagName) {
          return 'Line ' + lineNum + ': Mismatched closing tag </' + tagName + '> (expected </' + top.name + '> opened on line ' + top.line + ').';
        }
      }
    }
    if (stack.length) {
      var unclosed = stack[stack.length - 1];
      return 'Line ' + unclosed.line + ': Unclosed tag <' + unclosed.name + '> (missing </' + unclosed.name + '>).';
    }
    return '';
  }

  function validateBlocksXml(rawXml, target) {
    var errors = [];
    var warnings = [];
    var innerNormalized = normalizeRawXml(rawXml);
    if (!innerNormalized) {
      return { valid: false, errors: ['XML is empty after normalization.'], warnings: [], patchedXml: '', innerXml: '' };
    }
    var toParse = '<xml xmlns="http://www.w3.org/1999/xhtml">\n' + innerNormalized + '\n</xml>';
    var dom;
    try {
      dom = new DOMParser().parseFromString(toParse, 'application/xml');
    } catch (e) {
      return { valid: false, errors: ['DOMParser exception: ' + e.message], warnings: [], patchedXml: rawXml, innerXml: innerNormalized };
    }
    var parserError = dom.querySelector('parsererror');
    if (parserError) {
      var errText = String(parserError.textContent || '').replace(/\s+/g, ' ').trim();
      var lineMatch = errText.match(/line\s*(?:number\s*)?(\d+)/i);
      var colMatch = errText.match(/column\s*(\d+)/i);
      var rawLine = lineMatch ? parseInt(lineMatch[1], 10) : 1;
      var lineNum = Math.max(1, rawLine - 1);
      var colNum = colMatch ? parseInt(colMatch[1], 10) : 0;
      var balanceHint = checkXmlTagBalance(innerNormalized);
      var snippet = formatXmlErrorSnippet(innerNormalized, lineNum, colNum);
      var detail = 'Malformed XML at line ' + lineNum + (colNum ? ', column ' + colNum : '') + ': ' + errText.slice(0, 180);
      if (balanceHint) detail += '\nHint: ' + balanceHint;
      if (snippet) detail += '\nSnippet:\n' + snippet;
      return {
        valid: false,
        errors: [detail],
        warnings: [],
        patchedXml: rawXml,
        innerXml: innerNormalized,
        errorLine: lineNum,
        errorColumn: colNum,
        snippet: snippet
      };
    }
    var sb = getScratchBlocks();
    var blocks = dom.querySelectorAll('block');
    if (!blocks.length) {
      return {
        valid: false,
        errors: ['No <block type="..."> element found in XML. Provide at least one Scratch 3.0 <block> element.'],
        warnings: [],
        patchedXml: rawXml,
        innerXml: innerNormalized
      };
    }
    for (var b = 0; b < blocks.length; b++) {
      var block = blocks[b];
      var opcode = block.getAttribute('type');
      if (!opcode) {
        warnings.push('Block #' + (b + 1) + ' is missing a "type" attribute');
        continue;
      }
      if (sb && sb.Blocks && sb.Blocks[opcode] === undefined) {
        warnings.push('Unknown opcode: ' + opcode);
      }
      var fields = block.querySelectorAll('field');
      for (var f = 0; f < fields.length; f++) {
        var field = fields[f];
        var fieldName = field.getAttribute('name');
        if (fieldName !== 'VARIABLE' && fieldName !== 'LIST') continue;
        if (field.getAttribute('id')) continue;
        var varName = (field.textContent || '').trim();
        if (!varName) continue;
        var foundId = null;
        var wantList = (fieldName === 'LIST');
        var vars = (target && target.variables) ? target.variables : {};
        for (var vid in vars) {
          var v = vars[vid];
          var isListVar = Boolean(v && (v.isList === true || v.type === 'list'));
          if (v && v.name === varName && isListVar === wantList) { foundId = vid; break; }
        }
        if (!foundId) {
          var stage = Scratch.vm && Scratch.vm.runtime && Scratch.vm.runtime.getTargetForStage ? Scratch.vm.runtime.getTargetForStage() : null;
          if (stage && stage.variables) {
            for (var sid in stage.variables) {
              var sv = stage.variables[sid];
              var svIsList = Boolean(sv && (sv.isList === true || sv.type === 'list'));
              if (sv && sv.name === varName && svIsList === wantList) { foundId = sid; break; }
            }
          }
        }
        if (foundId) {
          field.setAttribute('id', foundId);
        } else {
          warnings.push('Unresolvable ' + fieldName + ' field: ' + varName);
        }
      }
    }
    var serializer = new XMLSerializer();
    var cleanParts = [];
    var children = dom.documentElement.children || [];
    for (var c = 0; c < children.length; c++) {
      var part = serializer.serializeToString(children[c]).replace(/\s+xmlns="http:\/\/www\.w3\.org\/1999\/xhtml"/g, '');
      cleanParts.push(part);
    }
    var innerClean = cleanParts.join('\n');
    return {
      valid: errors.length === 0,
      errors: errors,
      warnings: warnings,
      patchedXml: '<xml xmlns="http://www.w3.org/1999/xhtml">' + innerClean + '</xml>',
      innerXml: innerClean
    };
  }

  var AGENT_ACTIONS = {
    list_sprites: function () {
      var sprites = getAllSpritesData();
      return { success: true, sprites: sprites };
    },

    get_sprite_data: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var ctx = extractSpriteContext(res.spriteName);
      if (!ctx) return { error: 'Sprite not found: ' + res.spriteName };
      return { success: true, data: ctx };
    },

    select_sprite: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      if (Scratch.vm && Scratch.vm.setEditingTarget) {
        Scratch.vm.setEditingTarget(res.target.id);
      }
      selectedSpriteName = res.spriteName;
      showActionToast('Đã chọn Sprite', res.spriteName, 'info');
      return { success: true, message: 'Selected sprite: ' + res.spriteName };
    },

    add_blocks_xml: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var rawXml = String((args && args.xml) || '').trim();
      if (!rawXml) return { error: 'Missing xml argument' };

      var sb = getScratchBlocks();
      if (!sb || !sb.Xml || !sb.getMainWorkspace) {
        return { error: 'ScratchBlocks workspace is not available. Switch to the Code tab first.' };
      }

      var validation = validateBlocksXml(rawXml, res.target);
      if (!validation.valid) {
        return Promise.resolve(makeAgentError(
          'E_BAD_XML',
          'Invalid XML:\n' + validation.errors.join('\n'),
          'Fix the reported XML line/column or use add_blocks_dsl instead.',
          { line: validation.errorLine || null, column: validation.errorColumn || null, snippet: validation.snippet || '' }
        ));
      }

      var revConflict = checkExpectedRevision(res.target, args, res.spriteName);
      if (revConflict) return Promise.resolve(revConflict);

      if (args && args.dry_run) {
        var dryBlockMatches = (validation.innerXml || rawXml).match(/<block\b/gi) || [];
        return Promise.resolve({
          success: true,
          dryRun: true,
          valid: true,
          sprite: res.spriteName,
          currentRevision: computeSpriteRevision(res.target),
          blockCount: dryBlockMatches.length,
          warnings: validation.warnings || [],
          message: 'Dry-run OK: ' + dryBlockMatches.length + ' block(s) validated for ' + res.spriteName + ' (not written to workspace).'
        });
      }

      if (Scratch.vm && Scratch.vm.editingTarget && Scratch.vm.editingTarget.id !== res.target.id) {
        Scratch.vm.setEditingTarget(res.target.id);
      }

      return waitForCodeTab(res.target.id).then(function () {
        try {
          var ws = sb.getMainWorkspace();
          if (!ws) return { error: 'Main workspace not active. Open the Code tab.' };

          var inner = (validation.innerXml || validation.patchedXml.replace(/^<xml[^>]*>/i, '').replace(/<\/xml>$/i, '')).trim();
          var wrapped = '<xml xmlns="http://www.w3.org/1999/xhtml">' + inner + '</xml>';
          var dom = sb.Xml.textToDom(wrapped);

          var existingCount = Object.keys(res.target.blocks && res.target.blocks._blocks || {}).length;
          var baseX = args.x !== undefined ? Number(args.x) : (40 + (existingCount % 3) * 40);
          var baseY = args.y !== undefined ? Number(args.y) : (40 + Math.floor(existingCount / 3) * 120);
          for (var c = 0; c < dom.children.length; c++) {
            var child = dom.children[c];
            if (child.tagName && child.tagName.toLowerCase() === 'block') {
              if (!child.getAttribute('x')) child.setAttribute('x', String(baseX));
              if (!child.getAttribute('y')) child.setAttribute('y', String(baseY + c * 140));
            }
          }

          var newIds = sb.Xml.domToWorkspace(dom, ws) || [];
          setTimeout(function () {
            try {
              if (res.target && res.target.blocks && typeof res.target.blocks.resetCache === 'function') {
                res.target.blocks.resetCache();
              }
              if (ws && typeof ws.render === 'function') ws.render();
              if (ws && typeof ws.resizeContents === 'function') ws.resizeContents();
              if (Scratch.vm && Scratch.vm.emitTargetsUpdate) Scratch.vm.emitTargetsUpdate();
              if (Scratch.vm && Scratch.vm.emitWorkspaceUpdate) Scratch.vm.emitWorkspaceUpdate();
            } catch (syncErr) {}
            highlightBlocks(newIds);
          }, 30);

          showActionToast('✨ Đã thêm khối lệnh', res.spriteName + ' (+' + newIds.length + ' blocks)', 'success');
          var ret = {
            success: true,
            revision: computeSpriteRevision(res.target),
            message: 'Added ' + newIds.length + ' block(s) to ' + res.spriteName,
            blockIds: newIds
          };
          if (validation.warnings && validation.warnings.length) ret.warnings = validation.warnings;
          return ret;
        } catch (e) {
          return { error: 'XML/Block error: ' + e.message };
        }
      }).catch(function (err) {
        return { error: err.message || String(err) };
      });
    },

    delete_block: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var blockId = args && args.block_id;
      if (!blockId) return { error: 'Missing block_id argument' };

      if (Scratch.vm && Scratch.vm.editingTarget && Scratch.vm.editingTarget.id !== res.target.id) {
        Scratch.vm.setEditingTarget(res.target.id);
      }

      var existsInTarget = Boolean(res.target.blocks && res.target.blocks._blocks && res.target.blocks._blocks[blockId]);
      if (!existsInTarget) {
        return makeAgentError('E_NOT_FOUND', 'Block not found on ' + res.spriteName + ': ' + blockId, 'Call get_sprite_scripts to list valid block IDs.');
      }
      var delRevErr = checkExpectedRevision(res.target, args, res.spriteName);
      if (delRevErr) return delRevErr;

      var sb = getScratchBlocks();
      var ws = sb && sb.getMainWorkspace ? sb.getMainWorkspace() : null;
      var sameEditingTarget = Scratch.vm && Scratch.vm.editingTarget && Scratch.vm.editingTarget.id === res.target.id;
      if (ws && sameEditingTarget) {
        var b = ws.getBlockById(blockId);
        if (b) {
          b.dispose(false, true);
          setTimeout(function () {
            try {
              if (res.target.blocks && typeof res.target.blocks.resetCache === 'function') res.target.blocks.resetCache();
              if (Scratch.vm && Scratch.vm.emitWorkspaceUpdate) Scratch.vm.emitWorkspaceUpdate();
              if (ws.resizeContents) ws.resizeContents();
            } catch (e) {}
          }, 20);
          showActionToast('🗑 Đã xóa khối lệnh', res.spriteName + ' (' + blockId + ')', 'info');
          return { success: true, message: 'Deleted block ' + blockId + ' from ' + res.spriteName };
        }
      }
      res.target.blocks.deleteBlock(blockId);
      if (typeof res.target.blocks.resetCache === 'function') res.target.blocks.resetCache();
      if (Scratch.vm && Scratch.vm.emitWorkspaceUpdate) Scratch.vm.emitWorkspaceUpdate();
      if (ws && ws.render) { try { ws.render(); } catch (e) {} }
      showActionToast('🗑 Đã xóa khối lệnh', res.spriteName + ' (' + blockId + ')', 'info');
      return { success: true, message: 'Deleted block ' + blockId + ' from ' + res.spriteName };
    },

    clear_sprite_scripts: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var clrRevErr = checkExpectedRevision(res.target, args, res.spriteName);
      if (clrRevErr) return clrRevErr;
      if (res.target.blocks && res.target.blocks.deleteAllBlocks) {
        res.target.blocks.deleteAllBlocks();
        if (typeof res.target.blocks.resetCache === 'function') res.target.blocks.resetCache();
        if (Scratch.vm && Scratch.vm.emitWorkspaceUpdate) Scratch.vm.emitWorkspaceUpdate();
        var sbClr = getScratchBlocks();
        var wsClr = sbClr && sbClr.getMainWorkspace ? sbClr.getMainWorkspace() : null;
        if (wsClr && wsClr.clear) {
          try { if (Scratch.vm.editingTarget && Scratch.vm.editingTarget.id === res.target.id) wsClr.clear(); } catch (e) {}
        }
        showActionToast('🧹 Đã dọn script', res.spriteName, 'info');
        return { success: true, message: 'Cleared all scripts on ' + res.spriteName };
      }
      return { error: 'Cannot clear blocks on ' + res.spriteName };
    },

    draw_costume: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var vm = Scratch.vm;
      var storage = vm && vm.runtime && vm.runtime.storage;
      if (!storage || !vm.addCostume) return { error: 'VM storage / addCostume not available' };

      var costumeName = String((args && args.costume_name) || 'BeaBeaArt_' + Math.floor(Math.random() * 1000));
      if (Scratch.vm && Scratch.vm.setEditingTarget) {
        Scratch.vm.setEditingTarget(res.target.id);
      }

      if (args && args.svg) {
        var svgStr = String(args.svg).trim();
        if (svgStr.indexOf('<svg') === -1) {
          return { error: 'Invalid SVG string (must contain <svg ...>)' };
        }
        var bytes = encodeUTF8(svgStr);
        var asset = storage.createAsset(storage.AssetType.ImageVector, storage.DataFormat.SVG, bytes, null, true);
        var vmCostume = {
          name: costumeName,
          dataFormat: storage.DataFormat.SVG,
          asset: asset,
          md5: asset.assetId + '.' + storage.DataFormat.SVG,
          assetId: asset.assetId
        };
        return vm.addCostume(vmCostume.md5, vmCostume, res.target.id).then(function () {
          var costumes = res.target.getCostumes ? res.target.getCostumes() : res.target.sprite.costumes;
          if (costumes && costumes.length) res.target.setCostume(costumes.length - 1);
          if (vm.emitTargetsUpdate) vm.emitTargetsUpdate();
          if (vm.runtime.requestRedraw) vm.runtime.requestRedraw();
          highlightStage();
          showActionToast('🎨 Đã vẽ Costume SVG', res.spriteName + ' → "' + costumeName + '"', 'success');
          return { success: true, message: 'Drew SVG costume "' + costumeName + '" on ' + res.spriteName };
        });
      }

      if (args && Array.isArray(args.commands)) {
        return renderCanvasCommandsToPNG(args.width || 100, args.height || 100, args.commands).then(function (pngBytes) {
          var asset = storage.createAsset(storage.AssetType.ImageBitmap, storage.DataFormat.PNG, pngBytes, null, true);
          var vmCostume = {
            name: costumeName,
            dataFormat: storage.DataFormat.PNG,
            asset: asset,
            md5: asset.assetId + '.' + storage.DataFormat.PNG,
            assetId: asset.assetId,
            bitmapResolution: 1,
            rotationCenterX: (Number(args.width) || 100) / 2,
            rotationCenterY: (Number(args.height) || 100) / 2
          };
          return vm.addCostume(vmCostume.md5, vmCostume, res.target.id).then(function () {
            var costumes = res.target.getCostumes ? res.target.getCostumes() : res.target.sprite.costumes;
            if (costumes && costumes.length) res.target.setCostume(costumes.length - 1);
            if (vm.emitTargetsUpdate) vm.emitTargetsUpdate();
            if (vm.runtime.requestRedraw) vm.runtime.requestRedraw();
            highlightStage();
            showActionToast('🎨 Đã vẽ Costume PNG', res.spriteName + ' → "' + costumeName + '"', 'success');
            return { success: true, message: 'Drew PNG costume "' + costumeName + '" on ' + res.spriteName };
          });
        });
      }

      return { error: 'Provide either "svg" string or "commands" array to draw_costume.' };
    },

    switch_costume: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var c = args && args.costume;
      if (typeof c === 'number') {
        res.target.setCostume(c);
      } else {
        var idx = res.target.getCostumeIndexByName ? res.target.getCostumeIndexByName(String(c)) : -1;
        if (idx === -1) return { error: 'Costume not found: ' + c };
        res.target.setCostume(idx);
      }
      if (Scratch.vm && Scratch.vm.runtime) Scratch.vm.runtime.requestRedraw();
      highlightStage();
      return { success: true, message: 'Switched ' + res.spriteName + ' costume to ' + c };
    },

    set_sprite_properties: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var tObj = res.target;
      if (tObj.isStage) return { error: 'Cannot set position/size/visibility on Stage' };
      if (args.x !== undefined || args.y !== undefined) {
        tObj.setXY(args.x !== undefined ? Number(args.x) : tObj.x, args.y !== undefined ? Number(args.y) : tObj.y);
      }
      if (args.direction !== undefined) tObj.setDirection(Number(args.direction));
      if (args.size !== undefined) tObj.setSize(Number(args.size));
      if (args.visible !== undefined) tObj.setVisible(Boolean(args.visible));
      if (args.rotationStyle !== undefined) tObj.setRotationStyle(String(args.rotationStyle));
      if (Scratch.vm && Scratch.vm.emitTargetsUpdate) Scratch.vm.emitTargetsUpdate();
      if (Scratch.vm && Scratch.vm.runtime) Scratch.vm.runtime.requestRedraw();
      highlightStage();
      showActionToast('✨ Cập nhật Sprite', res.spriteName, 'success');
      return { success: true, message: 'Updated properties on ' + res.spriteName };
    },

    create_variable: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var name = args && args.name;
      if (!name) return { error: 'Missing variable name' };
      var scopeTarget = args.is_global ? Scratch.vm.runtime.getTargetForStage() : res.target;
      var existing = getVariable(scopeTarget, name);
      if (existing) {
        if (args.value !== undefined) existing.value = args.value;
        return { success: true, message: 'Variable "' + name + '" already exists (updated value)' };
      }
      var id = 'bb_var_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      scopeTarget.createVariable(id, name, '', false);
      if (args.value !== undefined && scopeTarget.variables[id]) {
        scopeTarget.variables[id].value = args.value;
      }
      if (Scratch.vm && Scratch.vm.emitWorkspaceUpdate) Scratch.vm.emitWorkspaceUpdate();
      showActionToast('✨ Tạo biến mới', name + (args.is_global ? ' (Global)' : ' (' + res.spriteName + ')'), 'success');
      return { success: true, message: 'Created variable "' + name + '"' };
    },

    set_variable: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var variable = getVariable(res.target, args.name) || getVariable(Scratch.vm.runtime.getTargetForStage(), args.name);
      if (!variable) return { error: 'Variable not found: ' + args.name };
      variable.value = args.value;
      if (Scratch.vm && Scratch.vm.runtime) Scratch.vm.runtime.requestRedraw();
      showActionToast('✨ Cập nhật biến', args.name + ' = ' + args.value, 'success');
      return { success: true, message: 'Set ' + args.name + ' = ' + args.value };
    },

    get_variable: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var variable = getVariable(res.target, args.name) || getVariable(Scratch.vm.runtime.getTargetForStage(), args.name);
      if (!variable) return { error: 'Variable not found: ' + args.name };
      return { success: true, value: variable.value };
    },

    create_list: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var name = args && args.name;
      if (!name) return { error: 'Missing list name' };
      var scopeTarget = args.is_global ? Scratch.vm.runtime.getTargetForStage() : res.target;
      var initItems = Array.isArray(args.value) ? args.value : (Array.isArray(args.items) ? args.items : null);
      var existing = getList(scopeTarget, name);
      if (existing) {
        if (initItems) {
          existing.value = initItems.map(function (x) { return x === null || x === undefined ? '' : String(x); });
          if (Scratch.vm && Scratch.vm.runtime) Scratch.vm.runtime.requestRedraw();
          return { success: true, message: 'List "' + name + '" already exists (updated with ' + existing.value.length + ' items)' };
        }
        return { success: true, message: 'List "' + name + '" already exists' };
      }
      var id = 'bb_list_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      scopeTarget.createVariable(id, name, 'list', false);
      if (initItems && scopeTarget.variables[id]) {
        scopeTarget.variables[id].value = initItems.map(function (x) { return x === null || x === undefined ? '' : String(x); });
      }
      if (Scratch.vm && Scratch.vm.emitWorkspaceUpdate) Scratch.vm.emitWorkspaceUpdate();
      showActionToast('✨ Tạo List mới', name + (initItems ? ' (' + initItems.length + ' items)' : ''), 'success');
      return { success: true, message: 'Created list "' + name + '"' + (initItems ? ' with ' + initItems.length + ' initial item(s)' : '') };
    },

    set_list: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var list = getList(res.target, args.name) || getList(Scratch.vm.runtime.getTargetForStage(), args.name);
      if (!list) return { error: 'List not found: ' + args.name };
      if (!Array.isArray(args.value)) return { error: '"value" must be a JSON Array.' };
      list.value = args.value;
      if (Scratch.vm && Scratch.vm.runtime) Scratch.vm.runtime.requestRedraw();
      showActionToast('✨ Cập nhật List', args.name + ' (' + args.value.length + ' items)', 'success');
      return { success: true, message: 'Updated list ' + args.name + ' (' + args.value.length + ' items)' };
    },

    get_list: function (args) {
      var res = resolveTarget(args);
      if (res.error) return { error: res.error };
      var list = getList(res.target, args.name) || getList(Scratch.vm.runtime.getTargetForStage(), args.name);
      if (!list) return { error: 'List not found: ' + args.name };
      return { success: true, value: list.value };
    },

    run_project: function () {
      if (Scratch.vm && Scratch.vm.greenFlag) {
        Scratch.vm.greenFlag();
        highlightStage();
        showActionToast('▶ Chạy dự án', 'Green Flag', 'success');
        return { success: true, message: 'Started project (green flag)' };
      }
      return { error: 'VM greenFlag unavailable' };
    },

    stop_project: function () {
      if (Scratch.vm && Scratch.vm.stopAll) {
        Scratch.vm.stopAll();
        showActionToast('⏹ Đã dừng dự án', 'Stop All', 'info');
        return { success: true, message: 'Stopped all scripts' };
      }
      return { error: 'VM stopAll unavailable' };
    },

    inspect_project_tree: function () {
      if (!Scratch.vm || !Scratch.vm.runtime || !Scratch.vm.runtime.targets) {
        return { error: 'Scratch runtime targets unavailable' };
      }
      var stage = Scratch.vm.runtime.getTargetForStage ? Scratch.vm.runtime.getTargetForStage() : null;
      var tree = {
        stage: stage ? { name: stage.getName ? stage.getName() : 'Stage', isStage: true, blocks: Object.keys(stage.blocks && stage.blocks._blocks || {}).length, variables: stage.variables ? Object.keys(stage.variables).length : 0, lists: stage.variables ? Object.values(stage.variables).filter(function (v) { return v && v.isList; }).length : 0 } : null,
        sprites: []
      };
      Scratch.vm.runtime.targets.forEach(function (t) {
        if (!t || !t.isOriginal || t.isStage) return;
        var blocksMap = t.blocks && t.blocks._blocks ? t.blocks._blocks : {};
        var topLevel = [];
        Object.keys(blocksMap).forEach(function (id) {
          var b = blocksMap[id];
          if (b && b.topLevel) topLevel.push({ id: id, opcode: b.opcode || '', preview: serializeBlockNode(blocksMap, id, 0).slice(0, 120) });
        });
        var variables = [], lists = [];
        if (t.variables) {
          Object.values(t.variables).forEach(function (v) {
            if (!v) return;
            if (v.isList) lists.push({ name: v.name, length: Array.isArray(v.value) ? v.value.length : 0 });
            else variables.push({ name: v.name, value: v.value });
          });
        }
        var costumes = [], sounds = [];
        if (t.sprite) {
          if (t.sprite.costumes) t.sprite.costumes.forEach(function (c) { costumes.push({ name: c.name, format: c.dataFormat }); });
          if (t.sprite.sounds) t.sprite.sounds.forEach(function (s) { sounds.push(s.name); });
        }
        tree.sprites.push({ name: t.getName ? t.getName() : (t.sprite && t.sprite.name || 'Sprite'), blocks: topLevel.length, variables: variables, lists: lists, costumes: costumes, sounds: sounds, x: t.x, y: t.y, size: t.size, direction: t.direction, visible: t.visible });
      });
      return { success: true, tree: tree };
    },

    get_runtime_errors: function (args) {
      var clear = args && args.clear === true;
      var errors = getRuntimeErrors({ clear: clear });
      return { success: true, errors: errors, count: errors.length };
    },

    clear_runtime_errors: function () {
      clearRuntimeErrors();
      return { success: true, message: 'Runtime errors cleared' };
    },

    capture_stage_snapshot: function () {
      return new Promise(function (resolve) {
        var resolved = false;
        var vm = Scratch.vm;
        var renderer = vm && vm.runtime && vm.runtime.renderer;
        var canvas = null;
        try { canvas = document.querySelector('[class*="stage_stage"] canvas'); } catch (e) {}
        var timeoutId = setTimeout(function () {
          if (resolved) return;
          resolved = true;
          if (canvas) {
            try {
              var dataUrl = canvas.toDataURL('image/png');
              resolve({ success: true, metadata: { width: canvas.width, height: canvas.height, byteLength: dataUrl.length, note: 'snapshot via toDataURL fallback' }, dataUrl: dataUrl });
            } catch (e) { resolve({ error: 'Snapshot fallback failed: ' + e.message }); }
          } else {
            resolve({ error: 'Stage canvas not found' });
          }
        }, 500);
        if (renderer && typeof renderer.requestSnapshot === 'function') {
          renderer.requestSnapshot(function (dataUrl) {
            if (resolved) return;
            resolved = true;
            clearTimeout(timeoutId);
            try {
              var meta = { width: 480, height: 360, byteLength: String(dataUrl || '').length, note: 'snapshot via renderer.requestSnapshot' };
              resolve({ success: true, metadata: meta, dataUrl: dataUrl || '' });
            } catch (e) { resolve({ error: 'Snapshot callback failed: ' + e.message }); }
          });
        } else if (canvas) {
        } else {
          clearTimeout(timeoutId);
          resolved = true;
          resolve({ error: 'Stage renderer and canvas unavailable' });
        }
      }).then(function (result) {
        if (result.success && result.dataUrl) {
          return compressSnapshotForAI(result.dataUrl).then(function (compressedUrl) {
            var meta = Object.assign({}, result.metadata, { byteLength: String(compressedUrl || '').length });
            showActionToast('📸 Stage snapshot captured', meta.width + 'x' + meta.height, 'success');
            return { success: true, metadata: meta, snapshotDataUrl: compressedUrl };
          });
        }
        return makeAgentError('E_TOOL_ERROR', result.error || 'Snapshot failed');
      });
    },

    test_project: function (args) {
      args = args || {};
      var vm = Scratch.vm;
      if (!vm || !vm.runtime) return makeAgentError('E_WORKSPACE_UNAVAILABLE', 'Scratch runtime unavailable');
      var useFrames = args.frames !== undefined && Number(args.frames) > 0;
      var targetFrames = useFrames ? Math.min(Math.max(parseInt(args.frames, 10) || 30, 1), 600) : 0;
      var durationMs = Math.min(Math.max(parseInt(args.duration_ms, 10) || 1500, 150), 10000);
      var watchSprites = Array.isArray(args.watch_sprites) ? args.watch_sprites : [];
      var watchVars = Array.isArray(args.watch_vars) ? args.watch_vars : [];
      var inputQueue = Array.isArray(args.inputs) ? args.inputs.slice() : [];
      var captureSnap = !!args.capture_snapshot;

      function readSnapshotState() {
        var out = {};
        var stage = vm.runtime.getTargetForStage ? vm.runtime.getTargetForStage() : null;
        watchSprites.forEach(function (name) {
          var t = getTargetByName(name);
          if (t) {
            out[name] = {
              x: Math.round(t.x * 100) / 100,
              y: Math.round(t.y * 100) / 100,
              size: t.size,
              direction: Math.round(t.direction * 100) / 100,
              visible: t.visible,
              costume: t.getCurrentCostume ? (t.getCurrentCostume() && t.getCurrentCostume().name) : null
            };
          }
        });
        watchVars.forEach(function (ref) {
          var parts = String(ref).split('.');
          var targetName = parts.length > 1 ? parts[0] : '';
          var varName = parts.length > 1 ? parts.slice(1).join('.') : parts[0];
          var t = targetName ? getTargetByName(targetName) : (vm.editingTarget || stage);
          var v = (t && getVariable(t, varName)) || (stage && getVariable(stage, varName));
          if (v) out[ref] = v.value;
        });
        return out;
      }

      var beforeErrors = getRuntimeErrors().length;
      var before = readSnapshotState();
      var executedInputs = 0;

      return new Promise(function (resolve) {
        var timer = null;
        var rafId = null;
        var frameCount = 0;
        var done = false;

        function finish() {
          if (done) return;
          done = true;
          if (timer) clearTimeout(timer);
          if (rafId) clearTimeout(rafId);
          inputQueue.forEach(function (ev) {
            if (ev && ev.type === 'key_down' && ev.key) {
              try { vm.postIOData('keyboard', { key: String(ev.key), isDown: false }); } catch (e) {}
            }
          });
          var after = readSnapshotState();
          var afterErrors = getRuntimeErrors().length;
          var baseResult = {
            success: true,
            mode: useFrames ? 'frames' : 'time',
            frames_run: frameCount,
            duration_ms: useFrames ? Math.round(frameCount * 1000 / 60) : durationMs,
            inputs_sent: executedInputs,
            before: before,
            after: after,
            errors_before: beforeErrors,
            errors_after: afterErrors,
            new_errors: Math.max(0, afterErrors - beforeErrors)
          };
          if (captureSnap && AGENT_ACTIONS.capture_stage_snapshot) {
            Promise.resolve(AGENT_ACTIONS.capture_stage_snapshot()).then(function (snap) {
              try { vm.stopAll(); } catch (e) {}
              if (snap && snap.snapshotDataUrl) {
                baseResult.snapshotDataUrl = snap.snapshotDataUrl;
                baseResult.metadata = snap.metadata;
              }
              resolve(baseResult);
            }).catch(function () {
              try { vm.stopAll(); } catch (e) {}
              resolve(baseResult);
            });
          } else {
            try { vm.stopAll(); } catch (e) {}
            resolve(baseResult);
          }
        }

        vm.greenFlag();

        if (useFrames) {
          function tick() {
            if (done) return;
            inputQueue.forEach(function (ev) {
              if (ev && Number(ev.at_frame || 0) === frameCount) {
                if (postSimulatedInput(vm, ev)) executedInputs++;
              }
            });
            if (vm.runtime && typeof vm.runtime._step === 'function') {
              try { vm.runtime._step(); } catch (e) {}
            }
            frameCount++;
            if (frameCount >= targetFrames) { finish(); return; }
            rafId = setTimeout(tick, 16);
          }
          tick();
        } else {
          inputQueue.forEach(function (ev) {
            var delay = ev && ev.at_ms !== undefined ? Number(ev.at_ms) : (ev && ev.at_frame !== undefined ? Math.round(Number(ev.at_frame) * 1000 / 60) : 0);
            setTimeout(function () {
              if (!done && postSimulatedInput(vm, ev)) executedInputs++;
            }, Math.max(0, delay));
          });
          timer = setTimeout(finish, durationMs);
        }
      }).catch(function (e) {
        try { vm.stopAll(); } catch (e2) {}
        return makeAgentError('E_TOOL_ERROR', 'test_project failed: ' + e.message);
      });
    },

    simulate_input: function (args) {
      var vm = Scratch.vm;
      if (!vm || typeof vm.postIOData !== 'function') {
        return makeAgentError('E_WORKSPACE_UNAVAILABLE', 'VM postIOData unavailable');
      }
      var ok = postSimulatedInput(vm, args || {});
      if (!ok) {
        return makeAgentError('E_MISSING_ARG', 'Invalid input type. Use key_press, key_down, key_up, click_stage, mouse_down, mouse_up, or mouse_move.');
      }
      return { success: true, message: 'Simulated input: ' + (args.type || '') + (args.key ? ' key=' + args.key : '') };
    }
  };

  function buildDefaultSvgCostumeDataUrl(svgText) {
    var cleanSvg = String(svgText || '').trim();
    if (!cleanSvg || cleanSvg.indexOf('<svg') === -1) {
      cleanSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">' +
        '<circle cx="40" cy="40" r="28" fill="#4c97ff" stroke="#2c6cd1" stroke-width="4"/>' +
        '<circle cx="31" cy="34" r="4" fill="#fff"/><circle cx="49" cy="34" r="4" fill="#fff"/>' +
        '</svg>';
    }
    return new Blob([cleanSvg], { type: 'image/svg+xml' }).arrayBuffer().then(function (buf) {
      return new Uint8Array(buf);
    });
  }

  AGENT_ACTIONS.create_sprite = function (args) {
    if (!Scratch.vm || !Scratch.vm.runtime || typeof Scratch.vm.addSprite !== 'function') {
      return { error: 'Scratch.vm.addSprite is not available.' };
    }
    var rawName = String((args && (args.sprite_name || args.name)) || '').trim() || ('Sprite' + Date.now().toString().slice(-3));
    var finalName = rawName;
    var suffix = 2;
    while (getTargetByName(finalName)) { finalName = rawName + ' ' + (suffix++); }

    var x = (args && typeof args.x === 'number') ? args.x : 0;
    var y = (args && typeof args.y === 'number') ? args.y : 0;
    var size = (args && typeof args.size === 'number') ? args.size : 100;
    var direction = (args && typeof args.direction === 'number') ? args.direction : 90;
    var visible = (args && typeof args.visible === 'boolean') ? args.visible : true;
    var costumeName = String((args && args.costume_name) || 'costume1');

    return buildDefaultSvgCostumeDataUrl(args && args.svg).then(function (svgBytes) {
      var storage = Scratch.vm.runtime.storage;
      var asset = storage ? storage.createAsset(storage.AssetType.ImageVector, storage.DataFormat.SVG, svgBytes, null, true) : null;
      var costumeObj = {
        name: costumeName,
        dataFormat: 'svg',
        rotationCenterX: 40,
        rotationCenterY: 40,
        bitmapResolution: 1
      };
      if (asset) {
        costumeObj.assetId = asset.assetId;
        costumeObj.md5ext = asset.assetId + '.svg';
        costumeObj.asset = asset;
      }
      var spriteDef = {
        name: finalName,
        isStage: false,
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {},
        comments: {},
        currentCostume: 0,
        costumes: [costumeObj],
        sounds: [],
        volume: 100,
        visible: visible,
        x: x,
        y: y,
        size: size,
        direction: direction,
        draggable: false,
        rotationStyle: 'all around'
      };
      return Scratch.vm.addSprite(spriteDef).then(function () {
        var added = getTargetByName(finalName);
        if (added) {
          selectedSpriteName = finalName;
          if (Scratch.vm.setEditingTarget) Scratch.vm.setEditingTarget(added.id);
        }
        try { if (Scratch.vm.emitTargetsUpdate) Scratch.vm.emitTargetsUpdate(); } catch (e) {}
        showActionToast('✨ Đã tạo Sprite', finalName, 'success');
        return { success: true, message: 'Created sprite: ' + finalName, spriteName: finalName, id: added ? added.id : null };
      });
    }).catch(function (err) {
      return { error: 'create_sprite failed: ' + (err && err.message ? err.message : String(err)) };
    });
  };

  AGENT_ACTIONS.delete_sprite = function (args) {
    var res = resolveTarget(args);
    if (res.error) return { error: res.error };
    if (res.target.isStage) return { error: 'Cannot delete the Stage.' };
    if (!Scratch.vm || typeof Scratch.vm.deleteSprite !== 'function') {
      return { error: 'Scratch.vm.deleteSprite is not available.' };
    }
    try {
      Scratch.vm.deleteSprite(res.target.id);
      if (typeof revalidateSelectedSprites === 'function') revalidateSelectedSprites();
      try { if (Scratch.vm.emitTargetsUpdate) Scratch.vm.emitTargetsUpdate(); } catch (e) {}
      showActionToast('🗑 Đã xóa Sprite', res.spriteName, 'info');
      return { success: true, message: 'Deleted sprite: ' + res.spriteName };
    } catch (err) {
      return { error: 'delete_sprite failed: ' + (err && err.message ? err.message : String(err)) };
    }
  };

  AGENT_ACTIONS.rename_sprite = function (args) {
    var res = resolveTarget(args);
    if (res.error) return { error: res.error };
    if (res.target.isStage) return { error: 'Cannot rename the Stage.' };
    var newName = String((args && args.new_name) || '').trim();
    if (!newName) return { error: 'Missing new_name argument.' };
    if (getTargetByName(newName) && getTargetByName(newName).id !== res.target.id) {
      return { error: 'Sprite name already exists: ' + newName };
    }
    try {
      if (typeof Scratch.vm.renameSprite === 'function') {
        Scratch.vm.renameSprite(res.target.id, newName);
      } else if (res.target.sprite) {
        res.target.sprite.name = newName;
      }
      if (selectedSpriteName === res.spriteName) selectedSpriteName = newName;
      selectedSpriteNames = selectedSpriteNames.map(function (n) { return n === res.spriteName ? newName : n; });
      try { if (Scratch.vm.emitTargetsUpdate) Scratch.vm.emitTargetsUpdate(); } catch (e) {}
      return { success: true, message: 'Renamed sprite "' + res.spriteName + '" -> "' + newName + '"', spriteName: newName };
    } catch (err) {
      return { error: 'rename_sprite failed: ' + (err && err.message ? err.message : String(err)) };
    }
  };

  AGENT_ACTIONS.get_agent_logs = function (args) {
    var limit = Math.max(1, Math.min(100, parseInt((args && args.limit) || 20, 10) || 20));
    var level = args && args.level ? String(args.level).toLowerCase() : '';
    var list = agentLogs.filter(function (l) { return !level || String(l.level).toLowerCase() === level; });
    return {
      success: true,
      total: list.length,
      logs: list.slice(-limit)
    };
  };
  function dslEscXml(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function dslUnquote(s) {
    var t = String(s || '').trim();
    if (t.length >= 2 && ((t.charAt(0) === '"' && t.charAt(t.length - 1) === '"') || (t.charAt(0) === "'" && t.charAt(t.length - 1) === "'"))) {
      return t.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'");
    }
    return t;
  }

  function dslIsQuoted(s) {
    var t = String(s || '').trim();
    return t.length >= 2 && ((t.charAt(0) === '"' && t.charAt(t.length - 1) === '"') || (t.charAt(0) === "'" && t.charAt(t.length - 1) === "'"));
  }

  function dslFindVarId(varName, target, wantList) {
    var nm = String(varName || '').trim();
    if (!nm) return '';
    var sources = [target];
    try {
      var stage = Scratch.vm && Scratch.vm.runtime && Scratch.vm.runtime.getTargetForStage ? Scratch.vm.runtime.getTargetForStage() : null;
      if (stage && stage !== target) sources.push(stage);
    } catch (e) {}
    for (var s = 0; s < sources.length; s++) {
      var obj = sources[s];
      if (!obj || !obj.variables) continue;
      for (var vid in obj.variables) {
        var v = obj.variables[vid];
        var isList = Boolean(v && (v.isList === true || v.type === 'list'));
        if (v && v.name === nm && isList === !!wantList) return vid;
      }
    }
    return '';
  }

  function dslFindBroadcastId(msgName) {
    var nm = String(msgName || '').trim();
    if (!nm) return '';
    try {
      var stage = Scratch.vm && Scratch.vm.runtime && Scratch.vm.runtime.getTargetForStage ? Scratch.vm.runtime.getTargetForStage() : null;
      if (stage && stage.variables) {
        for (var vid in stage.variables) {
          var v = stage.variables[vid];
          if (v && v.type === 'broadcast_msg' && v.name === nm) return vid;
        }
      }
    } catch (e) {}
    return '';
  }

  function dslVarField(varName, target, wantList) {
    var vid = dslFindVarId(varName, target, wantList);
    return '<field name="' + (wantList ? 'LIST' : 'VARIABLE') + '"' + (vid ? ' id="' + dslEscXml(vid) + '"' : '') + '>' + dslEscXml(varName) + '</field>';
  }

  function dslBroadcastField(msgName) {
    var bid = dslFindBroadcastId(msgName);
    return '<field name="BROADCAST_OPTION"' +
      (bid ? ' id="' + dslEscXml(bid) + '" variabletype="broadcast_msg"' : '') +
      '>' + dslEscXml(msgName) + '</field>';
  }

  function dslNumOrExpr(expr, target) {
    var e = String(expr === undefined ? '0' : expr).trim();
    if (/^-?\d+(?:\.\d+)?$/.test(e)) {
      return '<shadow type="math_number"><field name="NUM">' + e + '</field></shadow>';
    }
    return dslCompileReporter(e, target, 'num');
  }

  function dslTextOrExpr(expr, target) {
    var e = String(expr === undefined ? '' : expr).trim();
    if (dslIsQuoted(e) || /^-?\d+(?:\.\d+)?$/.test(e)) {
      return '<shadow type="text"><field name="TEXT">' + dslEscXml(dslUnquote(e)) + '</field></shadow>';
    }
    return dslCompileReporter(e, target, 'text');
  }

  function dslPrevNonSpaceChar(str, idx) {
    for (var k = idx - 1; k >= 0; k--) {
      if (!/\s/.test(str.charAt(k))) return str.charAt(k);
    }
    return '';
  }

  function dslSplitBinaryOp(expr, ops) {
    var s = String(expr || '').trim();
    var depth = 0;
    var quote = null;
    for (var i = s.length - 1; i >= 0; i--) {
      var ch = s.charAt(i);
      if (quote) {
        if (ch === quote && s.charAt(i - 1) !== '\\') quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (ch === ')') { depth++; continue; }
      if (ch === '(') { depth--; continue; }
      if (depth !== 0) continue;
      for (var o = 0; o < ops.length; o++) {
        var op = ops[o];
        var startIdx = i - op.length + 1;
        if (startIdx < 0) continue;
        if (s.slice(startIdx, i + 1) === op) {
          if ((op === '-' || op === '+') && startIdx >= 0) {
            var prevCh = dslPrevNonSpaceChar(s, startIdx);
            if (!prevCh || /[+\-*\/%=(,<>&|]/.test(prevCh)) continue;
          }
          if (op === '=' && (s.charAt(startIdx - 1) === '=' || s.charAt(startIdx - 1) === '!' || s.charAt(startIdx - 1) === '<' || s.charAt(startIdx - 1) === '>')) continue;
          if ((op === '<' || op === '>') && s.charAt(i + 1) === '=') continue;
          if (/^[a-z]+$/i.test(op)) {
            var before = s.charAt(startIdx - 1);
            var after = s.charAt(i + 1);
            if (!before || !after || !/[\s)]/.test(before) || !/[\s(]/.test(after)) continue;
          }
          var left = s.slice(0, startIdx).trim();
          var right = s.slice(i + 1).trim();
          if (left && right) return { op: op, left: left, right: right };
        }
      }
    }
    return null;
  }

  function dslStripOuterParens(e) {
    var s = String(e || '').trim();
    while (s.length >= 2 && s.charAt(0) === '(' && s.charAt(s.length - 1) === ')') {
      var d = 0, wraps = true, q = null;
      for (var i = 0; i < s.length - 1; i++) {
        var ch = s.charAt(i);
        if (q) {
          if (ch === q && s.charAt(i - 1) !== '\\') q = null;
          continue;
        }
        if (ch === '"' || ch === "'") { q = ch; continue; }
        if (ch === '(') d++;
        else if (ch === ')') d--;
        if (d === 0) { wraps = false; break; }
      }
      if (!wraps) break;
      s = s.slice(1, -1).trim();
    }
    return s;
  }

  function dslCompileReporter(expr, target, hint) {
    var e = dslStripOuterParens(expr);
    if (!e) return hint === 'text' ? '<shadow type="text"><field name="TEXT"></field></shadow>' : '<shadow type="math_number"><field name="NUM">0</field></shadow>';
    if (dslIsQuoted(e)) return '<shadow type="text"><field name="TEXT">' + dslEscXml(dslUnquote(e)) + '</field></shadow>';
    if (/^-?\d+(?:\.\d+)?$/.test(e)) return '<shadow type="math_number"><field name="NUM">' + e + '</field></shadow>';

    var addSub = dslSplitBinaryOp(e, ['+', '-']);
    if (addSub) {
      var opAdd = addSub.op === '+' ? 'operator_add' : 'operator_subtract';
      return '<block type="' + opAdd + '"><value name="NUM1">' + dslNumOrExpr(addSub.left, target) + '</value><value name="NUM2">' + dslNumOrExpr(addSub.right, target) + '</value></block>';
    }
    var mulDiv = dslSplitBinaryOp(e, ['*', '/', 'mod', '%']);
    if (mulDiv) {
      var opMul = mulDiv.op === '*' ? 'operator_multiply' : (mulDiv.op === '/' ? 'operator_divide' : 'operator_mod');
      return '<block type="' + opMul + '"><value name="NUM1">' + dslNumOrExpr(mulDiv.left, target) + '</value><value name="NUM2">' + dslNumOrExpr(mulDiv.right, target) + '</value></block>';
    }

    var m;
    if ((m = e.match(/^var\s+("[^"]*"|'[^']*'|\S+)$/i))) {
      return '<block type="data_variable">' + dslVarField(dslUnquote(m[1]), target, false) + '</block>';
    }
    if ((m = e.match(/^random\s+(.+?)\s+to\s+(.+)$/i))) {
      return '<block type="operator_random"><value name="FROM">' + dslNumOrExpr(m[1], target) + '</value><value name="TO">' + dslNumOrExpr(m[2], target) + '</value></block>';
    }
    if ((m = e.match(/^round\s+(.+)$/i))) {
      return '<block type="operator_round"><value name="NUM">' + dslNumOrExpr(m[1], target) + '</value></block>';
    }
    if ((m = e.match(/^abs\s+(.+)$/i))) {
      return '<block type="operator_mathop"><field name="OPERATOR">abs</field><value name="NUM">' + dslNumOrExpr(m[1], target) + '</value></block>';
    }
    if ((m = e.match(/^join\s+("[^"]*"|'[^']*'|\S+)\s+(.+)$/i))) {
      return '<block type="operator_join"><value name="STRING1">' + dslTextOrExpr(m[1], target) + '</value><value name="STRING2">' + dslTextOrExpr(m[2], target) + '</value></block>';
    }
    if ((m = e.match(/^length\s+of\s+list\s+("[^"]*"|'[^']*'|\S+)$/i))) {
      return '<block type="data_lengthoflist">' + dslVarField(dslUnquote(m[1]), target, true) + '</block>';
    }
    if ((m = e.match(/^item\s+(.+?)\s+of\s+list\s+("[^"]*"|'[^']*'|\S+)$/i))) {
      return '<block type="data_itemoflist">' + dslVarField(dslUnquote(m[2]), target, true) + '<value name="INDEX">' + dslNumOrExpr(m[1], target) + '</value></block>';
    }
    if (/^(x\s*pos|x\s*position)$/i.test(e)) return '<block type="motion_xposition"></block>';
    if (/^(y\s*pos|y\s*position)$/i.test(e)) return '<block type="motion_yposition"></block>';
    if (/^direction$/i.test(e)) return '<block type="motion_direction"></block>';
    if (/^size$/i.test(e)) return '<block type="looks_size"></block>';
    if (/^timer$/i.test(e)) return '<block type="sensing_timer"></block>';
    if (/^mouse\s*x$/i.test(e)) return '<block type="sensing_mousex"></block>';
    if (/^mouse\s*y$/i.test(e)) return '<block type="sensing_mousey"></block>';

    if (dslFindVarId(e, target, false)) {
      return '<block type="data_variable">' + dslVarField(e, target, false) + '</block>';
    }
    if (hint === 'num' && /^[a-zA-Z_][\w]*$/.test(e)) {
      return '<block type="data_variable">' + dslVarField(e, target, false) + '</block>';
    }
    return '<shadow type="text"><field name="TEXT">' + dslEscXml(e) + '</field></shadow>';
  }

  function dslCompileCondition(expr, target) {
    var e = dslStripOuterParens(expr);
    if (!e) return '';
    var orSplit = dslSplitBinaryOp(e, ['or', '||']);
    if (orSplit) {
      return '<block type="operator_or"><value name="OPERAND1">' + dslCompileCondition(orSplit.left, target) + '</value><value name="OPERAND2">' + dslCompileCondition(orSplit.right, target) + '</value></block>';
    }
    var andSplit = dslSplitBinaryOp(e, ['and', '&&']);
    if (andSplit) {
      return '<block type="operator_and"><value name="OPERAND1">' + dslCompileCondition(andSplit.left, target) + '</value><value name="OPERAND2">' + dslCompileCondition(andSplit.right, target) + '</value></block>';
    }
    var m;
    if ((m = e.match(/^not\s+(.+)$/i))) {
      return '<block type="operator_not"><value name="OPERAND">' + dslCompileCondition(m[1], target) + '</value></block>';
    }
    if ((m = e.match(/^key\s+("[^"]*"|'[^']*'|\S+)\s+pressed$/i))) {
      return '<block type="sensing_keypressed"><value name="KEY_OPTION"><shadow type="sensing_keyoptions"><field name="KEY_OPTION">' + dslEscXml(dslUnquote(m[1])) + '</field></shadow></value></block>';
    }
    if ((m = e.match(/^touching\s+("[^"]*"|'[^']*'|\S+)$/i))) {
      var tgt = dslUnquote(m[1]);
      var lowerT = tgt.toLowerCase();
      if (lowerT === 'edge') tgt = '_edge_';
      else if (lowerT === 'mouse' || lowerT === 'mouse-pointer') tgt = '_mouse_';
      return '<block type="sensing_touchingobject"><value name="TOUCHINGOBJECTMENU"><shadow type="sensing_touchingobjectmenu"><field name="TOUCHINGOBJECTMENU">' + dslEscXml(tgt) + '</field></shadow></value></block>';
    }
    if (/^mouse\s*down$/i.test(e)) return '<block type="sensing_mousedown"></block>';

    var cmp = dslSplitBinaryOp(e, ['>=', '<=', '!=', '==', '=', '<', '>']);
    if (cmp) {
      var leftXml = dslTextOrExpr(cmp.left, target);
      var rightXml = dslTextOrExpr(cmp.right, target);
      if (cmp.op === '>=') {
        return '<block type="operator_not"><value name="OPERAND"><block type="operator_lt"><value name="OPERAND1">' + leftXml + '</value><value name="OPERAND2">' + rightXml + '</value></block></value></block>';
      }
      if (cmp.op === '<=') {
        return '<block type="operator_not"><value name="OPERAND"><block type="operator_gt"><value name="OPERAND1">' + leftXml + '</value><value name="OPERAND2">' + rightXml + '</value></block></value></block>';
      }
      if (cmp.op === '!=') {
        return '<block type="operator_not"><value name="OPERAND"><block type="operator_equals"><value name="OPERAND1">' + leftXml + '</value><value name="OPERAND2">' + rightXml + '</value></block></value></block>';
      }
      var opCmp = cmp.op === '<' ? 'operator_lt' : (cmp.op === '>' ? 'operator_gt' : 'operator_equals');
      return '<block type="' + opCmp + '"><value name="OPERAND1">' + leftXml + '</value><value name="OPERAND2">' + rightXml + '</value></block>';
    }
    return '';
  }

  function dslStripLineComment(rawLine) {
    var q = null;
    for (var i = 0; i < rawLine.length; i++) {
      var ch = rawLine.charAt(i);
      if (q) {
        if (ch === q && rawLine.charAt(i - 1) !== '\\') q = null;
        continue;
      }
      if (ch === '"' || ch === "'") { q = ch; continue; }
      if (ch === '/' && rawLine.charAt(i + 1) === '/') {
        return rawLine.slice(0, i);
      }
    }
    return rawLine;
  }

  function dslTokenizeLines(dsl) {
    var rawLines = String(dsl || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    var out = [];
    for (var i = 0; i < rawLines.length; i++) {
      var line = dslStripLineComment(rawLines[i]).trim();
      if (!line) continue;
      var buf = '';
      var q = null;
      for (var j = 0; j < line.length; j++) {
        var ch = line.charAt(j);
        if (q) {
          buf += ch;
          if (ch === q && line.charAt(j - 1) !== '\\') q = null;
          continue;
        }
        if (ch === '"' || ch === "'") { q = ch; buf += ch; continue; }
        if (ch === '{') {
          if (buf.trim()) out.push({ text: buf.trim() + ' {', line: i + 1 });
          else out.push({ text: '{', line: i + 1 });
          buf = '';
        } else if (ch === '}') {
          if (buf.trim()) out.push({ text: buf.trim(), line: i + 1 });
          out.push({ text: '}', line: i + 1 });
          buf = '';
        } else if (ch === ';') {
          if (buf.trim()) out.push({ text: buf.trim(), line: i + 1 });
          buf = '';
        } else {
          buf += ch;
        }
      }
      if (buf.trim()) out.push({ text: buf.trim(), line: i + 1 });
    }
    return out;
  }

  function dslIsCapBlock(xml) {
    if (!xml) return false;
    if (/^<block\s+type="control_forever"[\s>]/.test(xml)) return true;
    if (/^<block\s+type="control_delete_this_clone"[\s>]/.test(xml)) return true;
    if (/^<block\s+type="control_stop"[\s>]/.test(xml) && /<mutation\s+hasnext="false"/.test(xml)) return true;
    return false;
  }

  function dslChainBlocks(blocksXml, errors) {
    if (!blocksXml.length) return '';
    var trimmed = [];
    for (var k = 0; k < blocksXml.length; k++) {
      trimmed.push(blocksXml[k]);
      if (dslIsCapBlock(blocksXml[k]) && k < blocksXml.length - 1) {
        if (errors) errors.push('Cannot place statements directly after a cap block (forever / stop all / stop this script / delete this clone).');
        break;
      }
    }
    var acc = trimmed[trimmed.length - 1];
    for (var i = trimmed.length - 2; i >= 0; i--) {
      acc = trimmed[i].replace(/<\/block>$/, '<next>' + acc + '</next></block>');
    }
    return acc;
  }

  function compileScratchDslToXml(dsl, target) {
    var tokens = dslTokenizeLines(dsl);
    var pos = 0;
    var errors = [];
    var topStacks = [];
    var pendingX = null;
    var pendingY = null;

    function parseBlockBody() {
      var stmts = [];
      while (pos < tokens.length) {
        var tok = tokens[pos];
        if (tok.text === '}') { pos++; return stmts; }
        var compiled = parseStatement();
        if (compiled) stmts.push(compiled);
      }
      errors.push('Missing closing brace "}" at end of script.');
      return stmts;
    }

    function parseHeader(text, lineNum) {
      var t = text.replace(/\s*\{\s*$/, '').trim();
      var m;
      var hx = null, hy = null;
      var atMatch = t.match(/\s+at\s+(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/i);
      if (atMatch) {
        hx = Number(atMatch[1]);
        hy = Number(atMatch[2]);
        t = t.slice(0, atMatch.index).trim();
      } else if (pendingX !== null) {
        hx = pendingX; hy = pendingY;
        pendingX = null; pendingY = null;
      }
      var posAttrs = (hx !== null ? ' x="' + hx + '"' : '') + (hy !== null ? ' y="' + hy + '"' : '');

      if (/^when\s+(?:flag|green\s*flag)$/i.test(t)) return { open: '<block type="event_whenflagclicked"' + posAttrs + '></block>' };
      if (/^when\s+(?:clicked|sprite\s*clicked)$/i.test(t)) return { open: '<block type="event_whenthisspriteclicked"' + posAttrs + '></block>' };
      if (/^when\s+clone\s*starts?$/i.test(t)) return { open: '<block type="control_start_as_clone"' + posAttrs + '></block>' };
      if ((m = t.match(/^when\s+key\s+("[^"]*"|'[^']*'|\S+)(?:\s+pressed)?$/i))) {
        return { open: '<block type="event_whenkeypressed"' + posAttrs + '><field name="KEY_OPTION">' + dslEscXml(dslUnquote(m[1])) + '</field></block>' };
      }
      if ((m = t.match(/^when\s+(?:receive|broadcast)\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return { open: '<block type="event_whenbroadcastreceived"' + posAttrs + '>' + dslBroadcastField(dslUnquote(m[1])) + '</block>' };
      }
      errors.push('Line ' + lineNum + ': Unrecognized event/block header: "' + t + '"');
      return null;
    }

    function parseIfChain(condExpr) {
      var body = parseBlockBody();
      var bodyXml = dslChainBlocks(body, errors);
      var condXml = dslCompileCondition(condExpr, target);
      if (!condXml) {
        errors.push('Invalid condition in if statement: "' + condExpr + '"');
      }
      if (pos < tokens.length) {
        var nextTok = tokens[pos].text;
        var elseIfMatch = nextTok.match(/^else\s+if\s+(.+?)\s*\{\s*$/i);
        if (elseIfMatch) {
          pos++;
          var nestedIf = parseIfChain(elseIfMatch[1]);
          return '<block type="control_if_else">' +
            (condXml ? '<value name="CONDITION">' + condXml + '</value>' : '') +
            (bodyXml ? '<statement name="SUBSTACK">' + bodyXml + '</statement>' : '') +
            '<statement name="SUBSTACK2">' + nestedIf + '</statement>' +
            '</block>';
        }
        if (/^else\s*\{\s*$/i.test(nextTok)) {
          pos++;
          var elseBody = dslChainBlocks(parseBlockBody(), errors);
          return '<block type="control_if_else">' +
            (condXml ? '<value name="CONDITION">' + condXml + '</value>' : '') +
            (bodyXml ? '<statement name="SUBSTACK">' + bodyXml + '</statement>' : '') +
            (elseBody ? '<statement name="SUBSTACK2">' + elseBody + '</statement>' : '') +
            '</block>';
        }
      }
      return '<block type="control_if">' +
        (condXml ? '<value name="CONDITION">' + condXml + '</value>' : '') +
        (bodyXml ? '<statement name="SUBSTACK">' + bodyXml + '</statement>' : '') +
        '</block>';
    }

    function parseStatement() {
      if (pos >= tokens.length) return null;
      var tok = tokens[pos++];
      var t = tok.text.trim();
      var ln = tok.line;
      var m;

      if (/\{\s*$/.test(t)) {
        var hdr = t.replace(/\s*\{\s*$/, '').trim();
        if ((m = hdr.match(/^if\s+(.+)$/i))) {
          return parseIfChain(m[1]);
        }
        var body = parseBlockBody();
        var bodyXml = dslChainBlocks(body, errors);
        if (/^forever$/i.test(hdr)) {
          return '<block type="control_forever">' + (bodyXml ? '<statement name="SUBSTACK">' + bodyXml + '</statement>' : '') + '</block>';
        }
        if ((m = hdr.match(/^repeat\s+until\s+(.+)$/i))) {
          var ruCond = dslCompileCondition(m[1], target);
          return '<block type="control_repeat_until">' + (ruCond ? '<value name="CONDITION">' + ruCond + '</value>' : '') + (bodyXml ? '<statement name="SUBSTACK">' + bodyXml + '</statement>' : '') + '</block>';
        }
        if ((m = hdr.match(/^repeat\s+(.+)$/i))) {
          return '<block type="control_repeat"><value name="TIMES">' + dslNumOrExpr(m[1], target) + '</value>' + (bodyXml ? '<statement name="SUBSTACK">' + bodyXml + '</statement>' : '') + '</block>';
        }
        if ((m = hdr.match(/^every\s+(.+?)\s*seconds?$/i))) {
          var waitBlk = '<block type="control_wait"><value name="DURATION">' + dslNumOrExpr(m[1], target) + '</value></block>';
          var inner = dslChainBlocks([waitBlk].concat(body), errors);
          return '<block type="control_forever"><statement name="SUBSTACK">' + inner + '</statement></block>';
        }
        errors.push('Line ' + ln + ': Unrecognized block statement: "' + hdr + ' {"');
        return null;
      }

      if ((m = t.match(/^wait\s+until\s+(.+)$/i))) {
        var wu = dslCompileCondition(m[1], target);
        return '<block type="control_wait_until">' + (wu ? '<value name="CONDITION">' + wu + '</value>' : '') + '</block>';
      }
      if ((m = t.match(/^wait\s+(.+?)(?:\s*seconds?)?$/i))) {
        return '<block type="control_wait"><value name="DURATION">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^stop\s+(all|this\s*script|other\s*scripts(?:\s+in\s+sprite)?)$/i))) {
        var opt = m[1].toLowerCase().replace(/\s+/g, ' ');
        if (opt === 'other scripts') opt = 'other scripts in sprite';
        var hasNext = (opt === 'other scripts in sprite') ? 'true' : 'false';
        return '<block type="control_stop"><mutation hasnext="' + hasNext + '"></mutation><field name="STOP_OPTION">' + dslEscXml(opt) + '</field></block>';
      }
      if (/^create\s+clone$/i.test(t)) {
        return '<block type="control_create_clone_of"><value name="CLONE_OPTION"><shadow type="control_create_clone_of_menu"><field name="CLONE_OPTION">_myself_</field></shadow></value></block>';
      }
      if (/^delete\s+this\s+clone$/i.test(t)) return '<block type="control_delete_this_clone"></block>';
      if ((m = t.match(/^move\s+(.+?)(?:\s+steps?)?$/i))) {
        return '<block type="motion_movesteps"><value name="STEPS">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^turn\s+(?:left|ccw)\s+(.+)$/i))) {
        return '<block type="motion_turnleft"><value name="DEGREES">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^turn\s+(?:right|cw\s+)?(.+)$/i))) {
        return '<block type="motion_turnright"><value name="DEGREES">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^glide\s+(.+?)\s+(?:secs?|seconds?)\s+to\s+(.+)$/i))) {
        var glideCoords = m[2].trim().replace(/^\(\s*([\s\S]*?)\s*\)$/, '$1');
        var gxy = glideCoords.match(/^x\s*[:=]?\s*(.+?)\s*(?:,\s*|\s+)y\s*[:=]?\s*(.+)$/i) ||
                  glideCoords.match(/^(.+?)\s*,\s*(.+)$/) ||
                  glideCoords.match(/^(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)$/);
        if (gxy) {
          return '<block type="motion_glidesecstoxy"><value name="SECS">' + dslNumOrExpr(m[1], target) + '</value><value name="X">' + dslNumOrExpr(gxy[1].trim(), target) + '</value><value name="Y">' + dslNumOrExpr(gxy[2].trim(), target) + '</value></block>';
        }
      }
      if ((m = t.match(/^(?:go\s*to\s*(?:xy)?|gotoxy)\s+(.+)$/i))) {
        var gtRaw = m[1].trim();
        var gtUnwrapped = gtRaw.replace(/^\(\s*([\s\S]*?)\s*\)$/, '$1').trim();
        var gtNamed = gtUnwrapped.match(/^(?:"([^"]*)"|'([^']*)'|(mouse[- ]pointer|mouse|random[- ]position|random))$/i);
        if (gtNamed) {
          var gtVal = (gtNamed[1] || gtNamed[2] || gtNamed[3] || '').trim();
          if (/^mouse/i.test(gtVal)) gtVal = '_mouse_';
          else if (/^random/i.test(gtVal)) gtVal = '_random_';
          return '<block type="motion_goto"><value name="TO"><shadow type="motion_goto_menu"><field name="TO">' + dslEscXml(gtVal) + '</field></shadow></value></block>';
        }
        var xyMatch = gtUnwrapped.match(/^x\s*[:=]?\s*(.+?)\s*(?:,\s*|\s+)y\s*[:=]?\s*(.+)$/i) ||
                      gtUnwrapped.match(/^(.+?)\s*,\s*(.+)$/) ||
                      gtUnwrapped.match(/^(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)$/);
        if (xyMatch) {
          var xExpr = xyMatch[1].trim().replace(/^x\s*[:=]\s*/i, '');
          var yExpr = xyMatch[2].trim().replace(/^y\s*[:=]\s*/i, '');
          return '<block type="motion_gotoxy"><value name="X">' + dslNumOrExpr(xExpr, target) + '</value><value name="Y">' + dslNumOrExpr(yExpr, target) + '</value></block>';
        }
        if (/^\S+$/.test(gtUnwrapped)) {
          return '<block type="motion_goto"><value name="TO"><shadow type="motion_goto_menu"><field name="TO">' + dslEscXml(dslUnquote(gtUnwrapped)) + '</field></shadow></value></block>';
        }
      }
      if ((m = t.match(/^point\s+towards\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        var pt = dslUnquote(m[1]);
        if (/^mouse/i.test(pt)) pt = '_mouse_';
        return '<block type="motion_pointtowards"><value name="TOWARDS"><shadow type="motion_pointtowards_menu"><field name="TOWARDS">' + dslEscXml(pt) + '</field></shadow></value></block>';
      }
      if ((m = t.match(/^set\s+rotation\s+style\s+("[^"]*"|'[^']*'|.+$)/i))) {
        var rs = dslUnquote(m[1].trim()).toLowerCase();
        return '<block type="motion_setrotationstyle"><field name="STYLE">' + dslEscXml(rs) + '</field></block>';
      }
      if ((m = t.match(/^change\s+x\s+by\s+(.+)$/i))) {
        return '<block type="motion_changexby"><value name="DX">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^change\s+y\s+by\s+(.+)$/i))) {
        return '<block type="motion_changeyby"><value name="DY">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^set\s+x\s+(?:to\s+|=\s*)?(.+)$/i))) {
        return '<block type="motion_setx"><value name="X">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^set\s+y\s+(?:to\s+|=\s*)?(.+)$/i))) {
        return '<block type="motion_sety"><value name="Y">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^point\s+(?:in\s+direction\s+|=\s*)?(.+)$/i))) {
        return '<block type="motion_pointindirection"><value name="DIRECTION">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if (/^(?:bounce|if\s+on\s+edge\s+bounce)$/i.test(t)) return '<block type="motion_ifonedgebounce"></block>';
      if ((m = t.match(/^say\s+(.+?)\s+for\s+(.+?)(?:\s*seconds?|\s*secs?)?$/i))) {
        return '<block type="looks_sayforsecs"><value name="MESSAGE">' + dslTextOrExpr(m[1], target) + '</value><value name="SECS">' + dslNumOrExpr(m[2], target) + '</value></block>';
      }
      if ((m = t.match(/^say\s+(.+)$/i))) {
        return '<block type="looks_say"><value name="MESSAGE">' + dslTextOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^think\s+(.+?)\s+for\s+(.+?)(?:\s*seconds?|\s*secs?)?$/i))) {
        return '<block type="looks_thinkforsecs"><value name="MESSAGE">' + dslTextOrExpr(m[1], target) + '</value><value name="SECS">' + dslNumOrExpr(m[2], target) + '</value></block>';
      }
      if ((m = t.match(/^think\s+(.+)$/i))) {
        return '<block type="looks_think"><value name="MESSAGE">' + dslTextOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^switch\s+costume\s+(?:to\s+)?("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="looks_switchcostumeto"><value name="COSTUME"><shadow type="looks_costume"><field name="COSTUME">' + dslEscXml(dslUnquote(m[1])) + '</field></shadow></value></block>';
      }
      if (/^next\s+costume$/i.test(t)) return '<block type="looks_nextcostume"></block>';
      if (/^show$/i.test(t)) return '<block type="looks_show"></block>';
      if (/^hide$/i.test(t)) return '<block type="looks_hide"></block>';
      if ((m = t.match(/^set\s+size\s+(?:to\s+|=\s*)?(.+)$/i))) {
        return '<block type="looks_setsizeto"><value name="SIZE">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^change\s+size\s+by\s+(.+)$/i))) {
        return '<block type="looks_changesizeby"><value name="CHANGE">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^switch\s+backdrop\s+(?:to\s+)?("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="looks_switchbackdropto"><value name="BACKDROP"><shadow type="looks_backdrops"><field name="BACKDROP">' + dslEscXml(dslUnquote(m[1])) + '</field></shadow></value></block>';
      }
      if (/^next\s+backdrop$/i.test(t)) return '<block type="looks_nextbackdrop"></block>';
      if ((m = t.match(/^set\s+effect\s+("[^"]*"|'[^']*'|\S+)\s*(?:to|=)\s*(.+)$/i))) {
        return '<block type="looks_seteffectto"><field name="EFFECT">' + dslEscXml(dslUnquote(m[1]).toUpperCase()) + '</field><value name="VALUE">' + dslNumOrExpr(m[2], target) + '</value></block>';
      }
      if ((m = t.match(/^change\s+effect\s+("[^"]*"|'[^']*'|\S+)\s+by\s+(.+)$/i))) {
        return '<block type="looks_changeeffectby"><field name="EFFECT">' + dslEscXml(dslUnquote(m[1]).toUpperCase()) + '</field><value name="CHANGE">' + dslNumOrExpr(m[2], target) + '</value></block>';
      }
      if (/^clear\s+(?:graphic\s+)?effects$/i.test(t)) return '<block type="looks_cleargraphiceffects"></block>';
      if ((m = t.match(/^go\s+to\s+(front|back)(?:\s+layer)?$/i))) {
        return '<block type="looks_gotofrontback"><field name="FRONT_BACK">' + m[1].toLowerCase() + '</field></block>';
      }
      if ((m = t.match(/^go\s+(forward|backward)\s+(.+?)\s+layers?$/i))) {
        return '<block type="looks_goforwardbackwardlayers"><field name="FORWARD_BACKWARD">' + m[1].toLowerCase() + '</field><value name="NUM">' + dslNumOrExpr(m[2], target) + '</value></block>';
      }
      if ((m = t.match(/^play\s+sound\s+("[^"]*"|'[^']*'|\S+)\s+until\s+done$/i))) {
        return '<block type="sound_playuntildone"><value name="SOUND_MENU"><shadow type="sound_sounds_menu"><field name="SOUND_MENU">' + dslEscXml(dslUnquote(m[1])) + '</field></shadow></value></block>';
      }
      if ((m = t.match(/^play\s+sound\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="sound_play"><value name="SOUND_MENU"><shadow type="sound_sounds_menu"><field name="SOUND_MENU">' + dslEscXml(dslUnquote(m[1])) + '</field></shadow></value></block>';
      }
      if (/^stop\s+all\s+sounds$/i.test(t)) return '<block type="sound_stopallsounds"></block>';
      if ((m = t.match(/^set\s+volume\s+(?:to\s+|=\s*)?(.+)$/i))) {
        return '<block type="sound_setvolumeto"><value name="VOLUME">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^change\s+volume\s+by\s+(.+)$/i))) {
        return '<block type="sound_changevolumeby"><value name="VOLUME">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if (/^pen\s+down$/i.test(t)) return '<block type="pen_penDown"></block>';
      if (/^pen\s+up$/i.test(t)) return '<block type="pen_penUp"></block>';
      if (/^(?:erase\s+all|clear\s+pen)$/i.test(t)) return '<block type="pen_clear"></block>';
      if (/^stamp$/i.test(t)) return '<block type="pen_stamp"></block>';
      if ((m = t.match(/^set\s+pen\s+color\s+(?:to\s+|=\s*)?("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="pen_setPenColorToColor"><value name="COLOR"><shadow type="colour_picker"><field name="COLOUR">' + dslEscXml(dslUnquote(m[1])) + '</field></shadow></value></block>';
      }
      if ((m = t.match(/^set\s+pen\s+size\s+(?:to\s+|=\s*)?(.+)$/i))) {
        return '<block type="pen_setPenSizeTo"><value name="SIZE">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^change\s+pen\s+size\s+by\s+(.+)$/i))) {
        return '<block type="pen_changePenSizeBy"><value name="SIZE">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^ask\s+(.+?)(?:\s+and\s+wait)?$/i))) {
        return '<block type="sensing_askandwait"><value name="QUESTION">' + dslTextOrExpr(m[1], target) + '</value></block>';
      }
      if (/^reset\s+timer$/i.test(t)) return '<block type="sensing_resettimer"></block>';
      if ((m = t.match(/^insert\s+(.+?)\s+at\s+(.+?)\s+of\s+list\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="data_insertatlist">' + dslVarField(dslUnquote(m[3]), target, true) + '<value name="ITEM">' + dslTextOrExpr(m[1], target) + '</value><value name="INDEX">' + dslNumOrExpr(m[2], target) + '</value></block>';
      }
      if ((m = t.match(/^replace\s+item\s+(.+?)\s+of\s+list\s+("[^"]*"|'[^']*'|\S+)\s+with\s+(.+)$/i))) {
        return '<block type="data_replaceitemoflist">' + dslVarField(dslUnquote(m[2]), target, true) + '<value name="INDEX">' + dslNumOrExpr(m[1], target) + '</value><value name="ITEM">' + dslTextOrExpr(m[3], target) + '</value></block>';
      }
      if ((m = t.match(/^show\s+list\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="data_showlist">' + dslVarField(dslUnquote(m[1]), target, true) + '</block>';
      }
      if ((m = t.match(/^hide\s+list\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="data_hidelist">' + dslVarField(dslUnquote(m[1]), target, true) + '</block>';
      }
      if ((m = t.match(/^add\s+(.+?)\s+to\s+list\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="data_addtolist">' + dslVarField(dslUnquote(m[2]), target, true) + '<value name="ITEM">' + dslTextOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^delete\s+all\s+of\s+list\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="data_deletealloflist">' + dslVarField(dslUnquote(m[1]), target, true) + '</block>';
      }
      if ((m = t.match(/^delete\s+(.+?)\s+of\s+list\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="data_deleteoflist">' + dslVarField(dslUnquote(m[2]), target, true) + '<value name="INDEX">' + dslNumOrExpr(m[1], target) + '</value></block>';
      }
      if ((m = t.match(/^set\s+(?:var\s+)?("[^"]*"|'[^']*'|\S+)\s*(?:=|to)\s*(.+)$/i))) {
        var svName = dslUnquote(m[1]);
        return '<block type="data_setvariableto">' + dslVarField(svName, target, false) + '<value name="VALUE">' + dslTextOrExpr(m[2], target) + '</value></block>';
      }
      if ((m = t.match(/^change\s+(?:var\s+)?("[^"]*"|'[^']*'|\S+)\s+by\s+(.+)$/i))) {
        var cvName = dslUnquote(m[1]);
        return '<block type="data_changevariableby">' + dslVarField(cvName, target, false) + '<value name="VALUE">' + dslNumOrExpr(m[2], target) + '</value></block>';
      }
      if ((m = t.match(/^show\s+var\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="data_showvariable">' + dslVarField(dslUnquote(m[1]), target, false) + '</block>';
      }
      if ((m = t.match(/^hide\s+var\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="data_hidevariable">' + dslVarField(dslUnquote(m[1]), target, false) + '</block>';
      }
      if ((m = t.match(/^broadcast\s+("[^"]*"|'[^']*'|\S+)\s+and\s+wait$/i))) {
        return '<block type="event_broadcastandwait"><value name="BROADCAST_INPUT"><shadow type="event_broadcast_menu">' + dslBroadcastField(dslUnquote(m[1])) + '</shadow></value></block>';
      }
      if ((m = t.match(/^broadcast\s+("[^"]*"|'[^']*'|\S+)$/i))) {
        return '<block type="event_broadcast"><value name="BROADCAST_INPUT"><shadow type="event_broadcast_menu">' + dslBroadcastField(dslUnquote(m[1])) + '</shadow></value></block>';
      }

      errors.push('Line ' + ln + ': Unrecognized statement: "' + t + '"');
      return null;
    }

    while (pos < tokens.length) {
      var cur = tokens[pos];
      var atDirective = cur.text.match(/^@?at\s+(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/i);
      if (atDirective) {
        pendingX = Number(atDirective[1]);
        pendingY = Number(atDirective[2]);
        pos++;
        continue;
      }
      if (/^when\s+/i.test(cur.text) && /\{\s*$/.test(cur.text)) {
        pos++;
        var header = parseHeader(cur.text, cur.line);
        var bodyStmts = parseBlockBody();
        if (header) {
          topStacks.push(dslChainBlocks([header.open].concat(bodyStmts), errors));
        }
        continue;
      }
      var loose = parseStatement();
      if (loose) topStacks.push(loose);
    }

    if (errors.length) {
      return { valid: false, errors: errors, xml: '' };
    }
    if (!topStacks.length) {
      return { valid: false, errors: ['DSL produced no Scratch blocks.'], xml: '' };
    }
    return { valid: true, errors: [], xml: topStacks.join('\n') };
  }

  AGENT_ACTIONS.add_blocks_dsl = function (args) {
    var res = resolveTarget(args);
    if (res.error) return res;
    var dsl = String((args && (args.dsl || args.code)) || '').trim();
    if (!dsl) return makeAgentError('E_MISSING_ARG', 'Missing dsl argument.');
    var revErr = checkExpectedRevision(res.target, args, res.spriteName);
    if (revErr) return revErr;
    var compiled = compileScratchDslToXml(dsl, res.target);
    if (!compiled.valid) {
      return makeAgentError('E_BAD_DSL', 'DSL syntax error:\n' + compiled.errors.join('\n'), 'Check the DSL syntax and retry (you can test with dry_run: true).');
    }
    var xmlArgs = { sprite_name: res.spriteName, xml: compiled.xml, dry_run: !!(args && args.dry_run) };
    if (args.x !== undefined) xmlArgs.x = args.x;
    if (args.y !== undefined) xmlArgs.y = args.y;
    if (args.expected_revision !== undefined) xmlArgs.expected_revision = args.expected_revision;
    return AGENT_ACTIONS.add_blocks_xml(xmlArgs);
  };

  AGENT_ACTIONS.present_plan = function (args) {
    args = args || {};
    var title = String(args.title || 'Implementation Plan');
    var steps = Array.isArray(args.steps) ? args.steps : [];
    if (!steps.length) {
      return makeAgentError('E_MISSING_ARG', 'present_plan requires a non-empty "steps" array.', 'Include ordered steps with step, phase, tool, and description.');
    }
    var plan = {
      title: title,
      summary: String(args.summary || ''),
      sprites: Array.isArray(args.sprites) ? args.sprites : [],
      variables: Array.isArray(args.variables) ? args.variables : [],
      lists: Array.isArray(args.lists) ? args.lists : [],
      scripts: Array.isArray(args.scripts) ? args.scripts : [],
      steps: steps,
      verification: Array.isArray(args.verification) ? args.verification : [],
      markdown: String(args.markdown || '')
    };
    return {
      success: true,
      planPresented: true,
      plan: plan,
      title: title,
      steps: steps,
      message: 'Detailed plan presented for user review (' + steps.length + ' steps). Waiting for user to click "Implement Plan".'
    };
  };

  AGENT_ACTIONS.set_checklist = function (args) {
    var title = String((args && args.title) || '');
    var items = (args && Array.isArray(args.items)) ? args.items : [];
    agentChecklist = {
      title: title,
      items: items.map(function (it, idx) {
        return {
          id: String((it && it.id) !== undefined ? it.id : (idx + 1)),
          text: String((it && (it.text || it.title || it.description)) || ('Task ' + (idx + 1))),
          status: (it && it.status) || 'pending'
        };
      })
    };
    if (beabeaWindow && beabeaWindow.getContentElement()) renderChat(beabeaWindow.getContentElement());
    return { success: true, message: 'Checklist updated (' + agentChecklist.items.length + ' items)', checklist: agentChecklist };
  };

  AGENT_ACTIONS.update_checklist_item = function (args) {
    var id = String((args && args.id) !== undefined ? args.id : '');
    var status = String((args && args.status) || 'done');
    var item = agentChecklist.items.find(function (it) { return it.id === id; });
    if (!item) return { error: 'Checklist item not found: ' + id };
    item.status = status;
    if (args && args.text) item.text = String(args.text);
    if (beabeaWindow && beabeaWindow.getContentElement()) renderChat(beabeaWindow.getContentElement());
    return { success: true, message: 'Checklist item "' + item.text + '" -> ' + status, item: item };
  };

  AGENT_ACTIONS.search_blocks = function (args) {
    var query = String((args && (args.query || args.q || args.keyword)) || '').toLowerCase().trim();
    var tokens = query ? query.split(/\s+/).filter(Boolean) : [];
    var limit = Math.max(1, Math.min(40, Number(args && args.limit) || 20));
    var matches = [];
    var seen = {};
    try {
      var blockInfoList = (Scratch.vm && Scratch.vm.runtime && Scratch.vm.runtime._blockInfo) || [];
      blockInfoList.forEach(function (cat) {
        if (!cat || !Array.isArray(cat.blocks)) return;
        cat.blocks.forEach(function (blk) {
          if (!blk || !blk.info || !blk.info.opcode) return;
          var fullOp = blk.info.opcode;
          if (seen[fullOp]) return;
          var text = String(blk.info.text || '');
          var hay = (fullOp + ' ' + text + ' ' + (cat.name || '')).toLowerCase();
          if (tokens.length && !tokens.every(function (tok) { return hay.indexOf(tok) !== -1; })) return;
          seen[fullOp] = true;
          var argKeys = blk.info.arguments ? Object.keys(blk.info.arguments) : [];
          matches.push({
            opcode: fullOp,
            category: cat.name || cat.id || 'extension',
            type: blk.info.blockType || 'COMMAND',
            text: text,
            args: argKeys
          });
        });
      });
    } catch (e) {}
    try {
      var sb = getScratchBlocks();
      var sbBlocks = (sb && sb.Blocks) || {};
      Object.keys(sbBlocks).forEach(function (op) {
        if (seen[op] || matches.length >= limit * 2) return;
        var hay = op.toLowerCase();
        if (tokens.length && !tokens.every(function (tok) { return hay.indexOf(tok) !== -1; })) return;
        seen[op] = true;
        var spec = { opcode: op, category: op.split('_')[0] || 'core' };
        try {
          var json = sbBlocks[op] && sbBlocks[op].jsonInit_ ? null : null;
          if (json) spec.args = json.args0;
        } catch (e2) {}
        matches.push(spec);
      });
    } catch (e) {}

    var sliced = matches.slice(0, limit);
    return {
      success: true,
      query: query,
      totalFound: matches.length,
      blocks: sliced,
      message: 'Found ' + matches.length + ' block(s)' + (query ? ' matching "' + query + '"' : '') + ' (showing ' + sliced.length + ').'
    };
  };

  AGENT_ACTIONS.check_project = function (args) {
    var runtime = Scratch.vm && Scratch.vm.runtime;
    if (!runtime || !runtime.targets) return { error: 'VM runtime unavailable.' };
    var filterName = args && args.sprite_name ? String(args.sprite_name).toLowerCase() : null;
    var sb = getScratchBlocks();
    var sbBlocks = (sb && sb.Blocks) || {};
    var knownExtOps = {};
    try {
      (runtime._blockInfo || []).forEach(function (cat) {
        (cat && cat.blocks || []).forEach(function (b) {
          if (b && b.info && b.info.opcode) knownExtOps[b.info.opcode] = true;
        });
      });
    } catch (e) {}

    var issues = [];
    var checkedSprites = 0;
    var checkedBlocks = 0;
    var stage = runtime.getTargetForStage ? runtime.getTargetForStage() : null;

    runtime.targets.forEach(function (tgt) {
      if (!tgt.isOriginal || !tgt.sprite) return;
      var sName = tgt.getName ? tgt.getName() : tgt.sprite.name;
      if (filterName && sName.toLowerCase() !== filterName) return;
      checkedSprites++;
      var blocksMap = (tgt.blocks && tgt.blocks._blocks) || {};
      var costumeNames = {};
      (tgt.sprite.costumes || []).forEach(function (c) { costumeNames[c.name] = true; });
      var varNames = {};
      var listNames = {};
      function collectVars(source) {
        if (!source || !source.variables) return;
        Object.values(source.variables).forEach(function (v) {
          if (v.isList) listNames[v.name] = true;
          else varNames[v.name] = true;
        });
      }
      collectVars(tgt);
      if (stage && stage !== tgt) collectVars(stage);

      Object.keys(blocksMap).forEach(function (id) {
        var b = blocksMap[id];
        if (!b || !b.opcode) return;
        checkedBlocks++;
        if (Object.keys(sbBlocks).length > 0 && !sbBlocks[b.opcode] && !knownExtOps[b.opcode]) {
          issues.push({ severity: 'error', sprite: sName, blockId: id, opcode: b.opcode, message: 'Unknown/unloaded opcode: ' + b.opcode });
        }
        if (b.opcode === 'data_setvariableto' || b.opcode === 'data_changevariableby') {
          var vField = b.fields && b.fields.VARIABLE && b.fields.VARIABLE.value;
          if (vField && !varNames[vField]) {
            issues.push({ severity: 'warn', sprite: sName, blockId: id, opcode: b.opcode, message: 'Variable not found: "' + vField + '"' });
          }
        }
        if ((b.opcode === 'data_addtolist' || b.opcode === 'data_deleteoflist' || b.opcode === 'data_insertatlist') && b.fields && b.fields.LIST) {
          var lField = b.fields.LIST.value;
          if (lField && !listNames[lField]) {
            issues.push({ severity: 'warn', sprite: sName, blockId: id, opcode: b.opcode, message: 'List not found: "' + lField + '"' });
          }
        }
      });
    });

    return {
      success: true,
      valid: issues.filter(function (x) { return x.severity === 'error'; }).length === 0,
      checkedSprites: checkedSprites,
      checkedBlocks: checkedBlocks,
      issueCount: issues.length,
      issues: issues.slice(0, 30),
      message: issues.length === 0
        ? 'Project check passed (' + checkedSprites + ' sprite(s), ' + checkedBlocks + ' block(s), 0 issues).'
        : 'Project check found ' + issues.length + ' issue(s) across ' + checkedSprites + ' sprite(s).'
    };
  };

  function extractExtensionBlocksFromInfo(cat) {
    if (!cat || !Array.isArray(cat.blocks)) return [];
    return cat.blocks.filter(function (b) { return b && b.info && b.info.opcode; }).map(function (b) {
      var info = b.info;
      var argsObj = {};
      if (info.arguments && typeof info.arguments === 'object') {
        Object.keys(info.arguments).forEach(function (k) {
          var a = info.arguments[k] || {};
          argsObj[k] = { type: a.type || 'string', defaultValue: a.defaultValue !== undefined ? a.defaultValue : '' };
        });
      }
      return {
        opcode: info.opcode,
        type: info.blockType || 'command',
        text: String(info.text || ''),
        args: argsObj
      };
    });
  }

  var BUILTIN_EXTENSION_IDS = [
    { id: 'pen', name: 'Pen', desc: 'Draw with sprites' },
    { id: 'music', name: 'Music', desc: 'Play instruments and drums' },
    { id: 'videoSensing', name: 'Video Sensing', desc: 'Sense motion with the camera' },
    { id: 'text2speech', name: 'Text to Speech', desc: 'Make projects talk' },
    { id: 'translate', name: 'Translate', desc: 'Translate text into many languages' },
    { id: 'makeymakey', name: 'Makey Makey', desc: 'Make anything into a key' },
    { id: 'ev3', name: 'LEGO MINDSTORMS EV3', desc: 'Build interactive robots' },
    { id: 'wedo2', name: 'LEGO Education WeDo 2.0', desc: 'Build with motors and sensors' },
    { id: 'boost', name: 'LEGO BOOST', desc: 'Bring robotic creations to life' },
    { id: 'gdxfor', name: 'Go Direct Force & Acceleration', desc: 'Sense push, pull, motion, and spin' }
  ];

  AGENT_ACTIONS.list_extensions = function () {
    var em = Scratch.vm && Scratch.vm.extensionManager;
    var rt = Scratch.vm && Scratch.vm.runtime;
    if (!em || !rt) return { error: 'VM extensionManager/runtime unavailable.' };

    var loadedIds = [];
    if (em._loadedExtensions && typeof em._loadedExtensions.keys === 'function') {
      loadedIds = Array.from(em._loadedExtensions.keys());
    }
    var blockInfoMap = {};
    (rt._blockInfo || []).forEach(function (cat) {
      if (cat && cat.id) blockInfoMap[cat.id] = cat;
    });

    var loaded = loadedIds.map(function (id) {
      var cat = blockInfoMap[id];
      var blks = cat ? extractExtensionBlocksFromInfo(cat) : [];
      return {
        id: id,
        name: (cat && cat.name) || id,
        blockCount: blks.length
      };
    });

    var loadedSet = {};
    loadedIds.forEach(function (id) { loadedSet[id] = true; });
    var availableBuiltin = BUILTIN_EXTENSION_IDS.filter(function (e) { return !loadedSet[e.id]; });

    return {
      success: true,
      loaded: loaded,
      availableBuiltin: availableBuiltin,
      knownExtensions: Object.keys(KNOWN_EXTENSIONS).map(function (k) {
        return { key: k, id: KNOWN_EXTENSIONS[k].id, name: KNOWN_EXTENSIONS[k].name, desc: KNOWN_EXTENSIONS[k].desc };
      }),
      message: 'Loaded ' + loaded.length + ' extension(s): ' + (loadedIds.join(', ') || 'none')
    };
  };

  AGENT_ACTIONS.load_extension = function (args) {
    var em = Scratch.vm && Scratch.vm.extensionManager;
    var rt = Scratch.vm && Scratch.vm.runtime;
    if (!em || typeof em.loadExtensionURL !== 'function' || !rt) {
      return { error: 'VM extensionManager.loadExtensionURL unavailable.' };
    }
    var target = String((args && (args.id_or_url || args.url || args.extension_url || args.id || args.extension_id)) || '').trim();
    if (!target) return { error: 'Missing id_or_url argument (e.g. "pen", "music", or "https://...js").' };

    var beforeIds = {};
    (rt._blockInfo || []).forEach(function (cat) { if (cat && cat.id) beforeIds[cat.id] = true; });

    var isUrl = /^(https?:|data:|blob:)/i.test(target);
    var sm = em.securityManager;
    var prevGetSandboxMode = null;
    if (isUrl && args && args.unsandboxed && sm && typeof sm.getSandboxMode === 'function') {
      prevGetSandboxMode = sm.getSandboxMode;
      sm.getSandboxMode = function (u) {
        if (u === target) return 'unsandboxed';
        return prevGetSandboxMode.call(sm, u);
      };
    }

    return Promise.resolve(em.loadExtensionURL(target)).then(function () {
      if (prevGetSandboxMode && sm) sm.getSandboxMode = prevGetSandboxMode;
      if (Scratch.vm && Scratch.vm.emitWorkspaceUpdate) Scratch.vm.emitWorkspaceUpdate();

      var blockInfos = rt._blockInfo || [];
      var matched = blockInfos.filter(function (cat) {
        return cat && cat.id && (cat.id === target || !beforeIds[cat.id]);
      });

      var loadedExtensions = matched.map(function (cat) {
        var blocks = extractExtensionBlocksFromInfo(cat);
        return {
          id: cat.id,
          name: cat.name || cat.id,
          blockCount: blocks.length,
          blocks: blocks.slice(0, 60)
        };
      });

      var primary = loadedExtensions[0] || { id: target, name: target, blockCount: 0, blocks: [] };
      showActionToast('🧩 Đã nạp Extension', primary.name + ' (' + primary.blockCount + ' blocks)', 'success');
      return {
        success: true,
        extension: primary,
        allMatched: loadedExtensions,
        message: 'Loaded extension "' + primary.name + '" (id: ' + primary.id + ') with ' + primary.blockCount + ' block(s).'
      };
    }).catch(function (err) {
      if (prevGetSandboxMode && sm) sm.getSandboxMode = prevGetSandboxMode;
      return { error: 'Failed to load extension "' + target + '": ' + (err && err.message ? err.message : String(err)) };
    });
  };

  AGENT_ACTIONS.remove_extension = function (args) {
    var em = Scratch.vm && Scratch.vm.extensionManager;
    var rt = Scratch.vm && Scratch.vm.runtime;
    if (!em || typeof em.removeExtension !== 'function' || !rt) {
      return { error: 'VM extensionManager.removeExtension unavailable.' };
    }
    var extId = String((args && (args.extension_id || args.id || args.id_or_url)) || '').trim();
    if (!extId) return { error: 'Missing extension_id argument.' };
    if (extId === 'beabeaCodingAgent') {
      return { error: 'Cannot remove BeaBea Coding Agent itself.' };
    }
    if (typeof em.isExtensionLoaded === 'function' && !em.isExtensionLoaded(extId)) {
      return { error: 'Extension is not loaded: ' + extId };
    }

    var usedCount = 0;
    var prefix = extId + '_';
    (rt.targets || []).forEach(function (t) {
      if (!t || !t.isOriginal || !t.blocks || !t.blocks._blocks) return;
      Object.values(t.blocks._blocks).forEach(function (b) {
        if (b && b.opcode && b.opcode.indexOf(prefix) === 0) usedCount++;
      });
    });

    try {
      em.removeExtension(extId);
      if (Scratch.vm && Scratch.vm.emitWorkspaceUpdate) Scratch.vm.emitWorkspaceUpdate();
      if (Scratch.vm && Scratch.vm.emitTargetsUpdate) Scratch.vm.emitTargetsUpdate();
      showActionToast('🗑 Đã gỡ Extension', extId, 'info');
      return {
        success: true,
        removedId: extId,
        warning: usedCount > 0 ? ('Warning: ' + usedCount + ' block(s) from "' + extId + '" still exist in sprites.') : null,
        message: 'Removed extension "' + extId + '"' + (usedCount > 0 ? ' (note: ' + usedCount + ' block(s) still referenced).' : '.')
      };
    } catch (err) {
      return { error: 'Failed to remove extension "' + extId + '": ' + (err && err.message ? err.message : String(err)) };
    }
  };

  AGENT_ACTIONS.add_comment = function (args) {
    var res = resolveTarget(args);
    if (res.error) return { error: res.error };
    var text = String((args && args.text) || '').trim();
    if (!text) return { error: 'Missing comment text.' };
    var tgt = res.target;
    if (typeof tgt.createComment !== 'function') {
      return { error: 'target.createComment API is unavailable.' };
    }
    var blockId = (args && args.block_id) ? String(args.block_id) : null;
    if (blockId && (!tgt.blocks || !tgt.blocks._blocks || !tgt.blocks._blocks[blockId])) {
      return { error: 'Block not found for comment: ' + blockId + ' on ' + res.spriteName };
    }
    var x = (args && args.x !== undefined) ? Number(args.x) : 40;
    var y = (args && args.y !== undefined) ? Number(args.y) : 40;
    var width = (args && args.width !== undefined) ? Number(args.width) : 200;
    var height = (args && args.height !== undefined) ? Number(args.height) : 110;
    var minimized = !!(args && args.minimized);
    var commentId = 'bb_cmt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);

    try {
      if (Scratch.vm && Scratch.vm.editingTarget && Scratch.vm.editingTarget.id !== tgt.id && Scratch.vm.setEditingTarget) {
        Scratch.vm.setEditingTarget(tgt.id);
      }
      tgt.createComment(commentId, blockId, text, x, y, width, height, minimized);
      if (Scratch.vm && Scratch.vm.emitWorkspaceUpdate) Scratch.vm.emitWorkspaceUpdate();
      showActionToast('💬 Đã thêm comment', res.spriteName + (blockId ? ' (attached)' : ''), 'success');
      return {
        success: true,
        commentId: commentId,
        sprite: res.spriteName,
        blockId: blockId,
        message: 'Added comment to ' + res.spriteName + (blockId ? ' (attached to block ' + blockId + ')' : ' at (' + x + ', ' + y + ')') + '.'
      };
    } catch (err) {
      return { error: 'Failed to add comment: ' + (err && err.message ? err.message : String(err)) };
    }
  };

  AGENT_ACTIONS.get_sprite_scripts = function (args) {
    var res = resolveTarget(args);
    if (res.error) return { error: res.error };
    var tgt = res.target;
    var blocksMap = (tgt.blocks && tgt.blocks._blocks) ? tgt.blocks._blocks : {};
    var scripts = [];
    Object.keys(blocksMap).forEach(function (id) {
      var b = blocksMap[id];
      if (!b || !b.topLevel) return;
      scripts.push({
        id: id,
        x: Math.round(b.x || 0),
        y: Math.round(b.y || 0),
        code: serializeChain(blocksMap, id, 0)
      });
    });
    var comments = [];
    if (tgt.comments) {
      Object.values(tgt.comments).forEach(function (c) {
        if (!c) return;
        comments.push({ id: c.id, blockId: c.blockId || null, text: c.text || '' });
      });
    }
    return {
      success: true,
      sprite: res.spriteName,
      revision: computeSpriteRevision(tgt),
      scriptCount: scripts.length,
      scripts: scripts,
      comments: comments
    };
  };

  AGENT_ACTIONS.list_costumes = function (args) {
    var res = resolveTarget(args);
    if (res.error) return { error: res.error };
    var tgt = res.target;
    var list = (tgt.sprite && Array.isArray(tgt.sprite.costumes)) ? tgt.sprite.costumes : [];
    return {
      success: true,
      sprite: res.spriteName,
      currentCostumeIndex: tgt.currentCostume,
      costumes: list.map(function (c, idx) {
        return {
          index: idx,
          name: c.name,
          format: c.dataFormat,
          isCurrent: idx === tgt.currentCostume
        };
      })
    };
  };

  AGENT_ACTIONS.get_costume = function (args) {
    var res = resolveTarget(args);
    if (res.error) return { error: res.error };
    var tgt = res.target;
    var list = (tgt.sprite && Array.isArray(tgt.sprite.costumes)) ? tgt.sprite.costumes : [];
    if (!list.length) return { error: 'Sprite has no costumes: ' + res.spriteName };

    var idx = -1;
    if (args && args.costume_index !== undefined && args.costume_index !== null) {
      idx = Number(args.costume_index);
    } else if (args && args.costume_name) {
      var targetName = String(args.costume_name).toLowerCase();
      idx = list.findIndex(function (c) { return c && String(c.name || '').toLowerCase() === targetName; });
    } else {
      idx = tgt.currentCostume || 0;
    }

    if (isNaN(idx) || idx < 0 || idx >= list.length) {
      return { error: 'Costume not found on ' + res.spriteName };
    }
    var c = list[idx];
    var out = {
      success: true,
      sprite: res.spriteName,
      index: idx,
      name: c.name,
      format: c.dataFormat,
      isCurrent: idx === tgt.currentCostume,
      rotationCenterX: c.rotationCenterX,
      rotationCenterY: c.rotationCenterY,
      bitmapResolution: c.bitmapResolution || 1
    };
    if (c.size && Array.isArray(c.size)) {
      out.width = c.size[0];
      out.height = c.size[1];
    }
    if (c.dataFormat === 'svg' && c.asset && typeof c.asset.decodeText === 'function') {
      try {
        var svgText = c.asset.decodeText();
        out.svgLength = svgText.length;
        out.svg = svgText.length > 4000 ? svgText.slice(0, 4000) + '\n<!-- truncated -->' : svgText;
      } catch (e) {}
    } else if (c.dataFormat === 'svg' && c.asset && c.asset.data) {
      try {
        var dec = typeof TextDecoder !== 'undefined' ? new TextDecoder().decode(c.asset.data) : '';
        if (dec) {
          out.svgLength = dec.length;
          out.svg = dec.length > 4000 ? dec.slice(0, 4000) + '\n<!-- truncated -->' : dec;
        }
      } catch (e2) {}
    }
    return out;
  };

  AGENT_ACTIONS.replace_script = function (args) {
    var res = resolveTarget(args);
    if (res.error) return { error: res.error };
    var blockId = args && args.block_id;
    if (!blockId) return { error: 'Missing block_id argument. Call get_sprite_scripts first to get exact script IDs.' };
    var tgt = res.target;
    var existingBlock = tgt.blocks && tgt.blocks._blocks && tgt.blocks._blocks[blockId];
    if (!existingBlock) return { error: 'Script/block not found: ' + blockId + ' on ' + res.spriteName };

    var posX = existingBlock.x !== undefined ? existingBlock.x : 40;
    var posY = existingBlock.y !== undefined ? existingBlock.y : 40;

    var hasDsl = args && (args.dsl || args.code);
    var hasXml = args && args.xml;
    if (!hasDsl && !hasXml) {
      return { error: 'Provide either "dsl" or "xml" for the replacement script.' };
    }

    var compiledXml = '';
    if (hasDsl) {
      var comp = compileScratchDslToXml(String(args.dsl || args.code), tgt);
      if (!comp.valid) return { error: 'DSL syntax error:\n' + comp.errors.join('\n') };
      compiledXml = comp.xml;
    } else {
      compiledXml = String(args.xml);
    }

    var revErr = checkExpectedRevision(tgt, args, res.spriteName);
    if (revErr) return revErr;

    if (args && args.dry_run) {
      return AGENT_ACTIONS.add_blocks_xml({
        sprite_name: res.spriteName,
        xml: compiledXml,
        dry_run: true
      });
    }

    var delRes = AGENT_ACTIONS.delete_block({ sprite_name: res.spriteName, block_id: blockId });
    if (delRes && delRes.error) return delRes;

    return Promise.resolve(AGENT_ACTIONS.add_blocks_xml({
      sprite_name: res.spriteName,
      xml: compiledXml,
      x: posX,
      y: posY
    })).then(function (addRes) {
      if (addRes && addRes.success) {
        addRes.message = 'Replaced script ' + blockId + ' on ' + res.spriteName + ' at (' + Math.round(posX) + ', ' + Math.round(posY) + ').';
      }
      return addRes;
    });
  };

  var READ_ONLY_ACTIONS = {
    list_sprites: true,
    list_extensions: true,
    search_blocks: true,
    check_project: true,
    get_sprite_data: true,
    get_sprite_scripts: true,
    list_costumes: true,
    get_costume: true,
    get_variable: true,
    get_list: true,
    inspect_project_tree: true,
    get_runtime_errors: true,
    capture_stage_snapshot: true,
    get_agent_logs: true,
    recall_output: true,
    save_memory: true,
    recall_memory: true,
    present_plan: true,
    set_checklist: true,
    update_checklist_item: true
  };
  AGENT_ACTIONS.recall_output = function (args) {
    initModuleInstances();
    if (!outputStore) {
      return makeAgentError('E_UNAVAILABLE', 'Output store is not initialized yet.');
    }
    return outputStore.recall(args || {});
  };
  AGENT_ACTIONS.save_memory = function (args) {
    if (!bbMods.features || !bbMods.features.addMemoryEntry) {
      return makeAgentError('E_UNAVAILABLE', 'Memory module not loaded yet.');
    }
    var pKey = getCurrentProjectKey();
    var res = bbMods.features.addMemoryEntry(projectMemoryStore, pKey, (args && args.category) || 'fact', (args && args.text) || '');
    if (!res.ok) return makeAgentError('E_INVALID_ARGS', res.error || 'Could not save memory');
    persistProjectMemory();
    return { success: true, message: 'Saved to project memory (' + res.category + ', total ' + res.count + ').', key: pKey };
  };
  AGENT_ACTIONS.recall_memory = function (args) {
    if (!bbMods.features || !bbMods.features.recallMemory) {
      return makeAgentError('E_UNAVAILABLE', 'Memory module not loaded yet.');
    }
    var pKey = getCurrentProjectKey();
    var data = bbMods.features.recallMemory(projectMemoryStore, pKey, (args && args.query) || '');
    return { success: true, key: pKey, memory: data, message: 'Loaded ' + data.facts.length + ' fact(s), ' + data.decisions.length + ' decision(s).' };
  };
  var mcpRequestId = 1;

  function persistMcpServers() {
    safeSet('beabea_mcp_servers', JSON.stringify(mcpServers));
  }

  function sanitizeMcpServerId(raw) {
    var cleaned = String(raw || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
    return cleaned || ('mcp-' + Date.now().toString(36));
  }

  function summarizeMcpToolSchema(inputSchema) {
    if (!inputSchema || typeof inputSchema !== 'object' || !inputSchema.properties) return '{}';
    var required = Array.isArray(inputSchema.required) ? inputSchema.required : [];
    var allKeys = Object.keys(inputSchema.properties);
    var keys = allKeys.slice(0, 12);
    if (!keys.length) return '{}';
    var parts = keys.map(function (k) {
      return k + (required.indexOf(k) !== -1 ? '*' : '');
    });
    return '{' + parts.join(', ') + (allKeys.length > 12 ? ', ...' : '') + '}';
  }

  function formatMcpToolsForPrompt() {
    var lines = [];
    for (var i = 0; i < mcpServers.length; i++) {
      var srv = mcpServers[i];
      if (!srv || !srv.enabled || !Array.isArray(srv.tools) || !srv.tools.length) continue;
      for (var j = 0; j < srv.tools.length; j++) {
        var tool = srv.tools[j];
        if (!tool || !tool.name) continue;
        var desc = String(tool.description || '').replace(/\s+/g, ' ').slice(0, 120);
        lines.push('- mcp__' + srv.id + '__' + tool.name + ': ' + summarizeMcpToolSchema(tool.inputSchema) + (desc ? ' — ' + desc : ''));
      }
    }
    return lines.length ? ('Loaded MCP tools:\n' + lines.join('\n') + '\n') : '';
  }

  function parseMcpActionType(actionType) {
    if (!actionType || String(actionType).indexOf('mcp__') !== 0) return null;
    var rest = String(actionType).slice(5);
    for (var i = 0; i < mcpServers.length; i++) {
      var srv = mcpServers[i];
      if (!srv || !srv.id) continue;
      var prefix = srv.id + '__';
      if (rest.indexOf(prefix) === 0) {
        return { server: srv, toolName: rest.slice(prefix.length) };
      }
    }
    return null;
  }

  function parseMcpResponseBody(res) {
    var contentType = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
    if (contentType.indexOf('text/event-stream') !== -1) {
      return res.text().then(function (txt) {
        var lines = txt.split(/\r?\n/);
        var lastJson = null;
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i].trim();
          if (line.indexOf('data:') === 0) {
            var payload = line.slice(5).trim();
            if (!payload || payload === '[DONE]') continue;
            try { lastJson = JSON.parse(payload); } catch (e) {}
          }
        }
        if (lastJson) return lastJson;
        throw new Error('MCP SSE response contained no valid JSON data');
      });
    }
    return res.text().then(function (txt) {
      if (!txt || !txt.trim()) return {};
      try { return JSON.parse(txt); } catch (e) {
        throw new Error('Invalid JSON from MCP server: ' + e.message);
      }
    });
  }

  function mcpFetch(server, method, params, wantSSE) {
    if (!server || !server.url) {
      return Promise.reject(new Error('MCP server URL is missing'));
    }
    var isNotification = method.indexOf('notifications/') === 0;
    var body = { jsonrpc: '2.0', method: method };
    if (!isNotification) body.id = mcpRequestId++;
    if (params !== undefined) body.params = params;

    var headers = {
      'Content-Type': 'application/json',
      'Accept': wantSSE ? 'text/event-stream, application/json' : 'application/json, text/event-stream'
    };
    if (server.token) headers['Authorization'] = 'Bearer ' + server.token;
    if (mcpSessions[server.id]) headers['Mcp-Session-Id'] = mcpSessions[server.id];

    return fetch(server.url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body)
    }).catch(function (err) {
      throw new Error('Network/CORS error connecting to MCP server "' + (server.name || server.id) + '": ' + (err && err.message ? err.message : String(err)));
    }).then(function (res) {
      var sid = res.headers && res.headers.get && (res.headers.get('Mcp-Session-Id') || res.headers.get('mcp-session-id'));
      if (sid) mcpSessions[server.id] = sid;
      if (!res.ok) {
        return res.text().catch(function () { return ''; }).then(function (errText) {
          throw new Error('MCP HTTP ' + res.status + (errText ? (': ' + errText.slice(0, 200)) : ''));
        });
      }
      if (isNotification) return { ok: true };
      return parseMcpResponseBody(res).then(function (json) {
        if (json && json.error) {
          throw new Error('MCP error ' + (json.error.code || '') + ': ' + (json.error.message || JSON.stringify(json.error)));
        }
        return json ? json.result : null;
      });
    });
  }

  function testAndLoadMcpServer(server) {
    return mcpFetch(server, 'initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'BeaBeaCodingAgent', version: '1.0.0' }
    }, false).then(function () {
      return mcpFetch(server, 'notifications/initialized', {}, false).catch(function () {});
    }).then(function () {
      return mcpFetch(server, 'tools/list', {}, false);
    }).then(function (result) {
      var tools = (result && Array.isArray(result.tools)) ? result.tools : [];
      server.tools = tools.map(function (tItem) {
        return {
          name: String(tItem.name || ''),
          description: String(tItem.description || ''),
          inputSchema: tItem.inputSchema || {}
        };
      }).filter(function (tItem) { return !!tItem.name; });
      persistMcpServers();
      return server.tools;
    });
  }
  function formatCheckpointBytes(bytes) {
    if (!bytes || bytes < 1024) return (bytes || 0) + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function evictOldCheckpoints() {
    while (checkpoints.length > MAX_CHECKPOINTS) {
      checkpoints.shift();
    }
    var totalBytes = function () {
      return checkpoints.reduce(function (sum, c) { return sum + (c.sizeBytes || 0); }, 0);
    };
    while (checkpoints.length > 1 && totalBytes() > MAX_CHECKPOINT_BYTES) {
      checkpoints.shift();
    }
  }

  function buildJsonSnapshot() {
    var snap = [];
    if (!Scratch.vm || !Scratch.vm.runtime || !Scratch.vm.runtime.targets) return snap;
    var targets = Scratch.vm.runtime.targets;
    for (var i = 0; i < targets.length; i++) {
      var tObj = targets[i];
      if (!tObj || !tObj.isOriginal) continue;
      var varsCopy = {};
      var listsCopy = {};
      if (tObj.variables) {
        var vKeys = Object.keys(tObj.variables);
        for (var k = 0; k < vKeys.length; k++) {
          var v = tObj.variables[vKeys[k]];
          if (!v) continue;
          if (v.type === 'list') {
            listsCopy[vKeys[k]] = { id: v.id, name: v.name, type: v.type, value: Array.isArray(v.value) ? v.value.slice() : [] };
          } else {
            varsCopy[vKeys[k]] = { id: v.id, name: v.name, type: v.type || '', value: v.value };
          }
        }
      }
      var blocksCopy = null;
      try {
        blocksCopy = JSON.parse(JSON.stringify((tObj.blocks && tObj.blocks._blocks) || {}));
      } catch (e) { blocksCopy = null; }
      snap.push({
        id: tObj.id,
        name: tObj.getName ? tObj.getName() : (tObj.sprite && tObj.sprite.name) || '',
        isStage: !!tObj.isStage,
        x: tObj.x,
        y: tObj.y,
        direction: tObj.direction,
        size: tObj.size,
        visible: tObj.visible,
        currentCostume: tObj.currentCostume,
        variables: varsCopy,
        lists: listsCopy,
        blocks: blocksCopy
      });
    }
    return snap;
  }

  function createCheckpoint(label) {
    if (!Scratch.vm || !Scratch.vm.runtime) return Promise.resolve(null);
    var spriteNames = [];
    try {
      spriteNames = Scratch.vm.runtime.targets
        .filter(function (tObj) { return tObj && tObj.isOriginal; })
        .map(function (tObj) { return tObj.getName ? tObj.getName() : (tObj.sprite && tObj.sprite.name) || ''; });
    } catch (e) {}

    var id = 'cp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    var baseEntry = {
      id: id,
      timestamp: Date.now(),
      label: String(label || 'Manual checkpoint'),
      mode: currentMode,
      spriteNames: spriteNames
    };

    var finishEntry = function (entry) {
      checkpoints.push(entry);
      evictOldCheckpoints();
      addAgentLog('info', 'checkpoint_create', '-', entry.label + ' (' + entry.kind + ', ' + formatCheckpointBytes(entry.sizeBytes) + ')');
      if (beabeaWindow && activeTab === 'checkpoints') {
        var tabEl = beabeaWindow.getContentElement() && beabeaWindow.getContentElement().querySelector('#tabContent');
        if (tabEl) renderCheckpointsTab(tabEl);
      }
      return entry;
    };

    var fallbackToJson = function () {
      try {
        var jsonSnap = buildJsonSnapshot();
        var size = JSON.stringify(jsonSnap).length;
        return finishEntry(Object.assign({}, baseEntry, {
          kind: 'json',
          sizeBytes: size,
          sb3Buffer: null,
          jsonSnapshot: jsonSnap
        }));
      } catch (e) {
        addAgentLog('error', 'checkpoint_create', '-', 'Failed to create checkpoint: ' + (e.message || String(e)));
        return null;
      }
    };

    if (typeof Scratch.vm.saveProjectSb3 === 'function') {
      return Promise.resolve().then(function () {
        return Scratch.vm.saveProjectSb3();
      }).then(function (blob) {
        if (!blob || typeof blob.arrayBuffer !== 'function') return fallbackToJson();
        return blob.arrayBuffer().then(function (buf) {
          return finishEntry(Object.assign({}, baseEntry, {
            kind: 'sb3',
            sizeBytes: buf.byteLength,
            sb3Buffer: buf,
            jsonSnapshot: null
          }));
        });
      }).catch(function () {
        return fallbackToJson();
      });
    }
    return Promise.resolve(fallbackToJson());
  }

  function revalidateSelectedSprites() {
    var existing = {};
    try {
      var targets = (Scratch.vm && Scratch.vm.runtime && Scratch.vm.runtime.targets) || [];
      for (var i = 0; i < targets.length; i++) {
        var tObj = targets[i];
        if (!tObj || !tObj.isOriginal) continue;
        var nm = tObj.getName ? tObj.getName() : (tObj.sprite && tObj.sprite.name);
        if (nm) existing[nm] = true;
      }
    } catch (e) {}
    if (selectedSpriteName && !existing[selectedSpriteName]) selectedSpriteName = null;
    if (Array.isArray(selectedSpriteNames)) {
      selectedSpriteNames = selectedSpriteNames.filter(function (n) { return !!existing[n]; });
    }
  }

  function applyJsonSnapshot(snapshot) {
    if (!Array.isArray(snapshot) || !Scratch.vm || !Scratch.vm.runtime || !Scratch.vm.runtime.targets) return;
    var targets = Scratch.vm.runtime.targets;
    for (var i = 0; i < snapshot.length; i++) {
      var s = snapshot[i];
      var tObj = targets.find(function (cand) {
        if (!cand || !cand.isOriginal) return false;
        var nm = cand.getName ? cand.getName() : (cand.sprite && cand.sprite.name);
        return cand.id === s.id || nm === s.name;
      });
      if (!tObj) continue;
      if (!tObj.isStage) {
        if (typeof s.x === 'number' && typeof tObj.setXY === 'function') tObj.setXY(s.x, s.y);
        if (typeof s.direction === 'number' && typeof tObj.setDirection === 'function') tObj.setDirection(s.direction);
        if (typeof s.size === 'number' && typeof tObj.setSize === 'function') tObj.setSize(s.size);
        if (typeof s.visible === 'boolean' && typeof tObj.setVisible === 'function') tObj.setVisible(s.visible);
      }
      if (typeof s.currentCostume === 'number' && typeof tObj.setCostume === 'function') {
        try { tObj.setCostume(s.currentCostume); } catch (e) {}
      }
      if (tObj.variables && s.variables) {
        Object.keys(s.variables).forEach(function (vk) {
          var sv = s.variables[vk];
          if (tObj.variables[vk]) tObj.variables[vk].value = sv.value;
        });
      }
      if (tObj.variables && s.lists) {
        Object.keys(s.lists).forEach(function (lk) {
          var sl = s.lists[lk];
          if (tObj.variables[lk]) tObj.variables[lk].value = Array.isArray(sl.value) ? sl.value.slice() : [];
        });
      }
      if (s.blocks && tObj.blocks && tObj.blocks._blocks) {
        try {
          tObj.blocks._blocks = JSON.parse(JSON.stringify(s.blocks));
          if (typeof tObj.blocks.resetCache === 'function') tObj.blocks.resetCache();
        } catch (e) {}
      }
    }
    try { if (typeof Scratch.vm.emitTargetsUpdate === 'function') Scratch.vm.emitTargetsUpdate(); } catch (e) {}
    try { if (typeof Scratch.vm.emitWorkspaceUpdate === 'function') Scratch.vm.emitWorkspaceUpdate(); } catch (e) {}
  }

  function revertToCheckpoint(id) {
    var cp = checkpoints.find(function (c) { return c.id === id; });
    if (!cp) return Promise.resolve({ error: 'Checkpoint not found' });
    if (!confirm('Khôi phục dự án về checkpoint "' + cp.label + '"? Thay đổi hiện tại chưa lưu sẽ bị ghi đè.')) {
      return Promise.resolve({ cancelled: true });
    }
    try { if (Scratch.vm && typeof Scratch.vm.stopAll === 'function') Scratch.vm.stopAll(); } catch (e) {}

    var afterRestore = function () {
      revalidateSelectedSprites();
      addAgentLog('success', 'checkpoint_revert', '-', 'Reverted to: ' + cp.label + ' (' + cp.kind + ')');
      showActionToast('✅ Đã khôi phục checkpoint', cp.label, 'success');
      if (beabeaWindow && beabeaWindow.getContentElement()) renderWindowContent();
      return { success: true };
    };

    if (cp.kind === 'sb3' && cp.sb3Buffer && Scratch.vm && typeof Scratch.vm.loadProject === 'function') {
      return Promise.resolve(Scratch.vm.loadProject(cp.sb3Buffer.slice(0))).then(function () {
        try { if (typeof Scratch.vm.emitTargetsUpdate === 'function') Scratch.vm.emitTargetsUpdate(); } catch (e) {}
        try { if (typeof Scratch.vm.emitWorkspaceUpdate === 'function') Scratch.vm.emitWorkspaceUpdate(); } catch (e) {}
        return afterRestore();
      }).catch(function (err) {
        var msg = err && err.message ? err.message : String(err);
        addAgentLog('error', 'checkpoint_revert', '-', 'Failed to revert SB3 checkpoint: ' + msg);
        showActionToast('❌ Khôi phục thất bại', msg, 'error');
        return { error: msg };
      });
    }
    if (cp.kind === 'json' && cp.jsonSnapshot) {
      applyJsonSnapshot(cp.jsonSnapshot);
      return Promise.resolve(afterRestore());
    }
    return Promise.resolve({ error: 'Checkpoint data unavailable' });
  }

  function deleteCheckpoint(id) {
    checkpoints = checkpoints.filter(function (c) { return c.id !== id; });
    if (beabeaWindow && activeTab === 'checkpoints') {
      var tabEl = beabeaWindow.getContentElement() && beabeaWindow.getContentElement().querySelector('#tabContent');
      if (tabEl) renderCheckpointsTab(tabEl);
    }
  }

  var TOOL_SCHEMAS = {
    get_sprite_data: { required: ['sprite_name'], types: { sprite_name: 'string' }, example: { sprite_name: 'Player' } },
    get_sprite_scripts: { required: ['sprite_name'], types: { sprite_name: 'string' }, example: { sprite_name: 'Player' } },
    list_costumes: { required: ['sprite_name'], types: { sprite_name: 'string' }, example: { sprite_name: 'Player' } },
    get_costume: { required: ['sprite_name'], types: { sprite_name: 'string', costume_name: 'string', costume_index: 'number' }, example: { sprite_name: 'Player', costume_name: 'costume1' } },
    create_sprite: { required: ['sprite_name'], types: { sprite_name: 'string', x: 'number', y: 'number', size: 'number', direction: 'number', visible: 'boolean', svg: 'string' }, example: { sprite_name: 'Enemy', x: 0, y: 0, size: 100 } },
    delete_sprite: { required: ['sprite_name'], types: { sprite_name: 'string' }, example: { sprite_name: 'Enemy' } },
    rename_sprite: { required: ['sprite_name', 'new_name'], types: { sprite_name: 'string', new_name: 'string' }, example: { sprite_name: 'Sprite1', new_name: 'Player' } },
    select_sprite: { required: ['sprite_name'], types: { sprite_name: 'string' }, example: { sprite_name: 'Player' } },
    add_blocks_dsl: { required: ['sprite_name'], types: { sprite_name: 'string', dsl: 'string', x: 'number', y: 'number', dry_run: 'boolean', expected_revision: 'string' }, example: { sprite_name: 'Player', dsl: 'when flag {\n  go to 0, 0;\n}' } },
    add_blocks_xml: { required: ['sprite_name', 'xml'], types: { sprite_name: 'string', xml: 'string', x: 'number', y: 'number', dry_run: 'boolean', expected_revision: 'string' }, example: { sprite_name: 'Player', xml: '<block type="event_whenflagclicked"></block>' } },
    replace_script: { required: ['sprite_name', 'block_id'], types: { sprite_name: 'string', block_id: 'string', dsl: 'string', xml: 'string', dry_run: 'boolean', expected_revision: 'string' }, example: { sprite_name: 'Player', block_id: 'abc123', dsl: 'when flag {\n  go to 0, 0;\n}' } },
    delete_block: { required: ['sprite_name', 'block_id'], types: { sprite_name: 'string', block_id: 'string', expected_revision: 'string' }, example: { sprite_name: 'Player', block_id: 'abc123' } },
    clear_sprite_scripts: { required: ['sprite_name'], types: { sprite_name: 'string', expected_revision: 'string' }, example: { sprite_name: 'Player' } },
    draw_costume: { required: ['sprite_name'], types: { sprite_name: 'string', costume_name: 'string', svg: 'string', commands: 'array', width: 'number', height: 'number' }, example: { sprite_name: 'Player', costume_name: 'Hero', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><circle cx="30" cy="30" r="25" fill="#e11d48"/></svg>' } },
    switch_costume: { required: ['sprite_name', 'costume'], types: { sprite_name: 'string' }, example: { sprite_name: 'Player', costume: 'Hero' } },
    set_sprite_properties: { required: ['sprite_name'], types: { sprite_name: 'string', x: 'number', y: 'number', size: 'number', direction: 'number', visible: 'boolean' }, example: { sprite_name: 'Player', x: 0, y: 0, size: 100, visible: true } },
    create_variable: { required: ['name'], types: { sprite_name: 'string', name: 'string', is_global: 'boolean' }, example: { sprite_name: 'Player', name: 'score', value: 0, is_global: true } },
    set_variable: { required: ['name', 'value'], types: { sprite_name: 'string', name: 'string' }, example: { sprite_name: 'Player', name: 'score', value: 10 } },
    get_variable: { required: ['name'], types: { sprite_name: 'string', name: 'string' }, example: { sprite_name: 'Player', name: 'score' } },
    create_list: { required: ['name'], types: { sprite_name: 'string', name: 'string', value: 'array', items: 'array', is_global: 'boolean' }, example: { sprite_name: 'Stage', name: 'items', value: ['coin', 'gem'], is_global: true } },
    set_list: { required: ['name', 'value'], types: { sprite_name: 'string', name: 'string', value: 'array' }, example: { sprite_name: 'Stage', name: 'items', value: ['a', 'b'] } },
    get_list: { required: ['name'], types: { sprite_name: 'string', name: 'string' }, example: { sprite_name: 'Stage', name: 'items' } },
    recall_output: { required: ['id'], types: { id: 'string', offset: 'number', limit: 'number', query: 'string' }, example: { id: 'out_1', offset: 0, limit: 2000 } },
    load_extension: { required: ['id_or_url'], types: { id_or_url: 'string', unsandboxed: 'boolean' }, example: { id_or_url: 'pen' } },
    remove_extension: { required: ['extension_id'], types: { extension_id: 'string' }, example: { extension_id: 'pen' } },
    add_comment: { required: ['sprite_name', 'text'], types: { sprite_name: 'string', text: 'string', block_id: 'string', x: 'number', y: 'number', width: 'number', height: 'number', minimized: 'boolean' }, example: { sprite_name: 'Player', text: 'Player physics loop' } },
    present_plan: { required: ['steps'], types: { title: 'string', summary: 'string', steps: 'array', sprites: 'array', variables: 'array', lists: 'array', scripts: 'array', verification: 'array' }, example: { title: 'Game Plan', steps: [{ step: 1, phase: 'Code', tool: 'add_blocks_dsl', description: 'Add movement' }] } },
    set_checklist: { required: ['items'], types: { title: 'string', items: 'array' }, example: { title: 'Tasks', items: [{ id: '1', text: 'Create vars', status: 'pending' }] } },
    update_checklist_item: { required: ['id', 'status'], types: { id: 'string', status: 'string', text: 'string' }, example: { id: '1', status: 'done' } },
    test_project: { required: [], types: { duration_ms: 'number', frames: 'number', inputs: 'array', watch_sprites: 'array', watch_vars: 'array', capture_snapshot: 'boolean' }, example: { frames: 40, watch_sprites: ['Player'] } },
    simulate_input: { required: ['type'], types: { type: 'string', key: 'string', x: 'number', y: 'number', duration_ms: 'number' }, example: { type: 'key_press', key: 'space', duration_ms: 150 } }
  };

  function validateAndCoerceAction(actionType, rawArgs) {
    var args = (rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)) ? Object.assign({}, rawArgs) : {};
    var schema = TOOL_SCHEMAS[actionType];
    if (!schema) return { ok: true, args: args };

    if (actionType === 'add_blocks_dsl' && !args.dsl && args.code) args.dsl = args.code;
    if (actionType === 'create_list' && !Array.isArray(args.value) && Array.isArray(args.items)) args.value = args.items;
    if (actionType === 'load_extension' && !args.id_or_url) args.id_or_url = args.url || args.extension_url || args.id || args.extension_id;
    if (actionType === 'remove_extension' && !args.extension_id) args.extension_id = args.id || args.id_or_url;
    if (actionType === 'search_blocks' && !args.query) args.query = args.q || args.keyword;
    if (actionType === 'switch_costume' && args.costume === undefined && args.costume_name !== undefined) args.costume = args.costume_name;
    if (!args.sprite_name && args.sprite) args.sprite_name = args.sprite;
    if (!args.sprite_name && args.target) args.sprite_name = args.target;

    if (schema.required.indexOf('sprite_name') !== -1 && !args.sprite_name) {
      var fallbackName = selectedSpriteName || (Scratch.vm && Scratch.vm.editingTarget && Scratch.vm.editingTarget.getName ? Scratch.vm.editingTarget.getName() : '');
      if (fallbackName) args.sprite_name = fallbackName;
    }

    var missing = [];
    (schema.required || []).forEach(function (k) {
      if (args[k] === undefined || args[k] === null || args[k] === '') missing.push(k);
    });
    if (missing.length) {
      return {
        ok: false,
        error: makeAgentError(
          'E_MISSING_ARG',
          'Missing required argument(s) for "' + actionType + '": ' + missing.join(', '),
          'Include all required arguments and retry.',
          { missing: missing, example: { type: actionType, args: schema.example } }
        )
      };
    }

    var types = schema.types || {};
    var typeKeys = Object.keys(types);
    for (var i = 0; i < typeKeys.length; i++) {
      var k = typeKeys[i];
      var expected = types[k];
      if (args[k] === undefined || args[k] === null) continue;
      var val = args[k];
      if (expected === 'number') {
        if (typeof val === 'string' && val.trim() !== '' && !isNaN(Number(val))) {
          args[k] = Number(val);
        } else if (typeof val !== 'number' || isNaN(val)) {
          return {
            ok: false,
            error: makeAgentError('E_BAD_ARG_TYPE', 'Argument "' + k + '" on "' + actionType + '" must be a number (got ' + typeof val + ').', 'Pass a numeric value.', { example: { type: actionType, args: schema.example } })
          };
        }
      } else if (expected === 'boolean') {
        if (val === 'true' || val === '1') args[k] = true;
        else if (val === 'false' || val === '0') args[k] = false;
        else if (typeof val !== 'boolean') {
          return {
            ok: false,
            error: makeAgentError('E_BAD_ARG_TYPE', 'Argument "' + k + '" on "' + actionType + '" must be a boolean (got ' + typeof val + ').', 'Pass true or false.', { example: { type: actionType, args: schema.example } })
          };
        }
      } else if (expected === 'array') {
        if (typeof val === 'string') {
          var parsedArr = tryParseAndRepairJson(val);
          if (parsedArr.ok && Array.isArray(parsedArr.value)) args[k] = parsedArr.value;
          else {
            return {
              ok: false,
              error: makeAgentError('E_BAD_ARG_TYPE', 'Argument "' + k + '" on "' + actionType + '" must be a JSON array.', 'Pass an array like ["a","b"].', { example: { type: actionType, args: schema.example } })
            };
          }
        } else if (!Array.isArray(val)) {
          return {
            ok: false,
            error: makeAgentError('E_BAD_ARG_TYPE', 'Argument "' + k + '" on "' + actionType + '" must be a JSON array.', 'Pass an array.', { example: { type: actionType, args: schema.example } })
          };
        }
      } else if (expected === 'string' && typeof val !== 'string') {
        args[k] = String(val);
      }
    }

    if (actionType !== 'create_sprite' && schema.required.indexOf('sprite_name') !== -1 && args.sprite_name) {
      if (!getTargetByName(args.sprite_name)) {
        var allNames = getAllSpritesData().map(function (s) { return s.name; });
        var sugg = suggestClosestMatches(args.sprite_name, allNames, 4, 3);
        return {
          ok: false,
          error: makeAgentError(
            'E_NOT_FOUND',
            'Sprite not found: "' + args.sprite_name + '".',
            sugg.length
              ? ('Did you mean: ' + sugg.join(', ') + '? Available sprites: ' + allNames.join(', '))
              : ('Available sprites: ' + (allNames.join(', ') || 'none') + '. Call create_sprite first if needed.'),
            { availableSprites: allNames, suggestions: sugg }
          )
        };
      }
    }

    return { ok: true, args: args };
  }

  function executeAction(action) {
    var actionType = String((action && action.type) || '');
    var isMcp = actionType.indexOf('mcp__') === 0;
    var handler = AGENT_ACTIONS[actionType];
    if (!isMcp && !handler) {
      var knownTools = Object.keys(AGENT_ACTIONS);
      var toolSugg = suggestClosestMatches(actionType, knownTools, 4, 3);
      var unknownErr = makeAgentError(
        'E_UNKNOWN_ACTION',
        'Unknown action: "' + actionType + '".',
        toolSugg.length
          ? ('Did you mean: ' + toolSugg.join(', ') + '?')
          : 'Use only documented tool names from the system prompt.',
        { suggestions: toolSugg }
      );
      addAgentLog('error', actionType, action.args && action.args.sprite_name, 'Unknown action', unknownErr.error + (toolSugg.length ? ' -> ' + toolSugg.join(', ') : ''));
      return Promise.resolve(unknownErr);
    }
    var isReadOnlyAction = !!READ_ONLY_ACTIONS[actionType];
    var permDecision = (bbMods.guards && bbMods.guards.evaluatePermission)
      ? bbMods.guards.evaluatePermission({
          tool: actionType,
          mode: currentMode,
          isReadOnly: isReadOnlyAction,
          autoConfirm: true,
          sessionAllows: sessionAllows,
          askDestructive: false,
          askMcp: false
        })
      : (((currentMode === 'ask' || currentMode === 'plan') && !isReadOnlyAction) ? 'deny' : 'allow');
    if (permDecision === 'deny') {
      var blockedErr = makeAgentError(
        'E_MODE_BLOCKED',
        'Blocked: mutations disabled in ' + currentMode + ' mode (' + actionType + ').',
        currentMode === 'plan'
          ? 'In Plan mode call present_plan instead so the user can approve and switch to Code mode.'
          : 'Switch to Code or Debug mode to perform mutations.'
      );
      addAgentLog('warn', actionType, action.args && action.args.sprite_name, 'Blocked: ' + actionType + ' not allowed in ' + currentMode + ' mode');
      showActionToast('🚫 Blocked in ' + currentMode + ' mode', actionType, 'error');
      return Promise.resolve(blockedErr);
    }
    if (!isMcp) {
      var validation = validateAndCoerceAction(actionType, action.args || {});
      if (!validation.ok) {
        addAgentLog('error', actionType, (action.args && action.args.sprite_name) || '-', '[' + validation.error.code + '] ' + validation.error.error, JSON.stringify(action.args || {}));
        return Promise.resolve(validation.error);
      }
      action = Object.assign({}, action, { args: validation.args });
    }
    if (isMcp) {
      var parsed = parseMcpActionType(actionType);
      if (!parsed) {
        var notFoundErr = { error: 'MCP server not found for tool: ' + actionType };
        addAgentLog('error', actionType, '-', notFoundErr.error);
        return Promise.resolve(notFoundErr);
      }
      if (!parsed.server.enabled) {
        var disabledErr = { error: 'MCP server "' + (parsed.server.name || parsed.server.id) + '" is disabled' };
        addAgentLog('warn', actionType, '-', disabledErr.error);
        return Promise.resolve(disabledErr);
      }
      updateMiniHudStatus('MCP: ' + parsed.toolName);
      return mcpFetch(parsed.server, 'tools/call', { name: parsed.toolName, arguments: action.args || {} }, false).then(function (mcpRes) {
        var out = { success: !(mcpRes && mcpRes.isError), result: mcpRes };
        if (mcpRes && Array.isArray(mcpRes.content)) {
          out.message = mcpRes.content.map(function (c) { return c.text || JSON.stringify(c); }).join('\n').slice(0, 1200);
        } else {
          out.message = JSON.stringify(mcpRes || {}).slice(0, 1200);
        }
        actionHistory.push({ action: action, result: out, timestamp: Date.now() });
        persistActionHistory();
        addAgentLog(out.success ? 'success' : 'error', actionType, parsed.server.id, out.message.slice(0, 200));
        return out;
      }).catch(function (e) {
        var mcpErr = { error: e.message || String(e) };
        actionHistory.push({ action: action, result: mcpErr, timestamp: Date.now() });
        persistActionHistory();
        addAgentLog('error', actionType, parsed.server.id, mcpErr.error);
        return mcpErr;
      });
    }
    var isMutating = !READ_ONLY_ACTIONS[actionType];
    if (isMutating && vmBusyBySessionId && vmBusyBySessionId !== activeSessionId) {
      var busySess = sessions.find(function (s) { return s.id === vmBusyBySessionId; });
      var busyMsg = t('vmBusyWarning', (busySess && busySess.title) || vmBusyBySessionId);
      addAgentLog('warn', actionType, '-', busyMsg);
      return Promise.resolve({ error: busyMsg });
    }
    if (isMutating) vmBusyBySessionId = activeSessionId;
    var releaseVmLock = function () {
      if (isMutating && vmBusyBySessionId === activeSessionId) vmBusyBySessionId = null;
    };
    var spriteLabel = (action.args && action.args.sprite_name) || selectedSpriteName || '-';
    updateMiniHudStatus('Đang thực hiện: ' + action.type + ' (' + spriteLabel + ')');
    try {
      return Promise.resolve(handler(action.args || {})).then(function (rawResult) {
        releaseVmLock();
        var result = enrichAgentError(rawResult);
        actionHistory.push({ action: action, result: result, timestamp: Date.now() });
        persistActionHistory();
        addAgentLog(
          result && result.success ? 'success' : 'error',
          action.type,
          spriteLabel,
          (result && (result.message || (result.code ? '[' + result.code + '] ' : '') + result.error)) || 'Done',
          JSON.stringify(action.args || {})
        );
        return result;
      }).catch(function (e) {
        releaseVmLock();
        var err = enrichAgentError({ error: e.message || String(e) });
        actionHistory.push({ action: action, result: err, timestamp: Date.now() });
        persistActionHistory();
        addAgentLog('error', action.type, spriteLabel, (err.code ? '[' + err.code + '] ' : '') + err.error, JSON.stringify(action.args || {}));
        return err;
      });
    } catch (e) {
      releaseVmLock();
      var syncErr = enrichAgentError({ error: e.message || String(e) });
      actionHistory.push({ action: action, result: syncErr, timestamp: Date.now() });
      persistActionHistory();
      addAgentLog('error', action.type, spriteLabel, (syncErr.code ? '[' + syncErr.code + '] ' : '') + syncErr.error, JSON.stringify(action.args || {}));
      return Promise.resolve(syncErr);
    }
  }
  function parsePlan(text) {
    var match = String(text || '').match(/<plan>([\s\S]*?)<\/plan>/);
    if (!match) return { steps: [], isComplete: false };
    try {
      var cleanJson = match[1].replace(/```json/gi, '').replace(/```/g, '').trim();
      var steps = JSON.parse(cleanJson);
      if (!Array.isArray(steps)) return { steps: [], isComplete: false };
      var validSteps = steps.filter(function (s) { return s && s.tool && s.description; }).map(function (s) {
        return { tool: s.tool, args: s.args || {}, description: s.description, status: 'pending' };
      });
      return { steps: validSteps, isComplete: validSteps.length > 0 };
    } catch (e) {
      return { steps: [], isComplete: false };
    }
  }

  function parseDecision(text) {
    var match = String(text || '').match(/<decision>([\s\S]*?)<\/decision>/);
    if (!match) return { action: 'continue', reason: '' };
    try {
      var cleanJson = match[1].replace(/```json/gi, '').replace(/```/g, '').trim();
      var decision = JSON.parse(cleanJson);
      if (decision && ['continue', 'replan', 'finish', 'retry', 'skip'].indexOf(decision.action) !== -1) {
        return decision;
      }
      return { action: 'continue', reason: '' };
    } catch (e) {
      return { action: 'continue', reason: '' };
    }
  }

  function extractPlanAndDecision(text) {
    var planResult = parsePlan(text);
    var decisionResult = parseDecision(text);
    var cleanContent = String(text || '')
      .replace(/<plan>[\s\S]*?<\/plan>/g, '')
      .replace(/<decision>[\s\S]*?<\/decision>/g, '')
      .trim();
    return { content: cleanContent, plan: planResult, decision: decisionResult };
  }

  function runAutonomousLoop(goal, contentEl) {
    isAutonomousMode = true;
    autoStepCount = 0;
    consecutiveFailures = 0;
    currentTask = {
      id: Date.now(),
      goal: goal,
      plan: [],
      currentStep: 0,
      status: 'planning',
      startTime: Date.now()
    };
    addAgentLog('info', 'autonomous_start', '-', 'Bắt đầu tác vụ tự động', goal);
    if (typeof createCheckpoint === 'function') {
      try { createCheckpoint('autonomous_start'); } catch (e) {}
    }
    if (autoMinimizeOnRun) minimizeToMiniBar();
    renderChat(contentEl);

    requestPlan(goal).then(function (planResult) {
      if (!isAutonomousMode || !currentTask) return;
      if (!planResult.plan.isComplete || !planResult.plan.steps.length) {
        finishTask('no_plan', 'Không thể tạo kế hoạch. Vui lòng thử lại với mục tiêu rõ ràng hơn.');
        return;
      }
      currentTask.plan = planResult.plan.steps;
      currentTask.status = 'executing';
      executeNextStep(contentEl);
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return;
      finishTask('plan_failed', 'Lỗi khi lập kế hoạch: ' + err.message);
    });
  }

  function requestPlan(goal) {
    var messages = [
      { role: 'system', content: buildSystemPrompt() },
      { role: 'user', content: 'GOAL: ' + goal + '\n\nCreate a detailed, minimal step-by-step execution plan to achieve this goal. Return a JSON array inside a <plan> tag.' }
    ];
    return sendToAI('', { stream: false, messages: messages }).then(function (parsed) {
      var extracted = extractPlanAndDecision(parsed.content);
      return { plan: extracted.plan, content: extracted.content };
    });
  }

  function requestReplan(reason) {
    var messages = [
      { role: 'system', content: buildSystemPrompt() },
      { role: 'user', content: 'The previous plan needs adjustment. Reason: ' + reason + '\nOriginal goal: ' + currentTask.goal + '\n\nCreate a revised plan as a JSON array inside a <plan> tag.' }
    ];
    return sendToAI('', { stream: false, messages: messages }).then(function (parsed) {
      return extractPlanAndDecision(parsed.content).plan;
    });
  }

  function executeNextStep(contentEl) {
    if (!isAutonomousMode || !currentTask) return;
    if (autoStepCount >= maxAutoSteps) {
      finishTask('max_steps', 'Đã đạt giới hạn ' + maxAutoSteps + ' bước tự động.');
      return;
    }
    if (currentTask.currentStep >= currentTask.plan.length) {
      finishTask('completed', 'Hoàn thành mục tiêu!');
      return;
    }

    var step = currentTask.plan[currentTask.currentStep];
    step.status = 'executing';
    currentTask.status = 'executing';
    renderChat(contentEl);

    executeAction({ type: step.tool, args: step.args }).then(function (result) {
      if (!isAutonomousMode || !currentTask) return;
      step.result = result;
      step.status = result.success ? 'completed' : 'failed';

      if (result.success) {
        currentTask.currentStep++;
        autoStepCount++;
        consecutiveFailures = 0;
        if (currentTask.currentStep >= currentTask.plan.length) {
          finishTask('completed', 'Hoàn thành tất cả ' + currentTask.plan.length + ' bước!');
          return;
        }
        sendObservationToAI(step, result).then(function (decisionResult) {
          if (!isAutonomousMode || !currentTask) return;
          var decision = decisionResult.decision;
          if (decision.action === 'continue') executeNextStep(contentEl);
          else if (decision.action === 'replan') {
            requestReplan(decision.reason).then(function (newPlan) {
              if (!isAutonomousMode || !currentTask) return;
              if (newPlan.isComplete && newPlan.steps.length) {
                currentTask.plan = newPlan.steps;
                currentTask.currentStep = 0;
                executeNextStep(contentEl);
              } else {
                finishTask('replan_failed', 'Không thể lập kế hoạch lại: ' + decision.reason);
              }
            }).catch(function (err) { finishTask('replan_error', err.message); });
          } else if (decision.action === 'finish') {
            finishTask('completed', decision.reason || 'Mục tiêu đã hoàn thành');
          }
        }).catch(function () {
          executeNextStep(contentEl);
        });
      } else {
        consecutiveFailures++;
        autoStepCount++;
        handleStepError(result.error || 'Unknown error', step, contentEl);
      }
    });
  }

  function sendObservationToAI(step, result) {
    var observationMsg = 'Step ' + currentTask.currentStep + '/' + currentTask.plan.length + ' completed:\n' +
      'Tool: ' + step.tool + '\nResult: ' + JSON.stringify(result).slice(0, 600);
    var messages = [
      { role: 'system', content: buildSystemPrompt() },
      { role: 'user', content: observationMsg + '\n\nDecide the next action inside a <decision> tag: {"action":"continue|replan|finish","reason":"..."}' }
    ];
    return sendToAI('', { stream: false, messages: messages }).then(function (parsed) {
      return { decision: extractPlanAndDecision(parsed.content).decision };
    });
  }

  function handleStepError(errorMsg, step, contentEl) {
    step.error = errorMsg;
    step.status = 'failed';
    if (consecutiveFailures >= maxConsecutiveFailures) {
      finishTask('max_failures', 'Too many consecutive failures (' + consecutiveFailures + '). Stopped autonomous mode.');
      return;
    }
    var messages = [
      { role: 'system', content: buildSystemPrompt() },
      { role: 'user', content: 'Step ' + (currentTask.currentStep + 1) + ' failed: ' + errorMsg + '\nChoose retry, skip, replan, or finish inside a <decision> tag.' }
    ];
    sendToAI('', { stream: false, messages: messages }).then(function (parsed) {
      if (!isAutonomousMode || !currentTask) return;
      var decision = extractPlanAndDecision(parsed.content).decision;
      if (decision.action === 'replan') {
        requestReplan(errorMsg).then(function (newPlan) {
          if (newPlan.isComplete && newPlan.steps.length) {
            currentTask.plan = newPlan.steps;
            currentTask.currentStep = 0;
            executeNextStep(contentEl);
          } else finishTask('replan_failed', 'Không thể lập kế hoạch lại');
        });
      } else if (decision.action === 'finish') {
        finishTask('failed', 'Dừng do lỗi: ' + errorMsg);
      } else if (decision.action === 'retry') {
        executeNextStep(contentEl);
      } else {
        currentTask.currentStep++;
        executeNextStep(contentEl);
      }
    }).catch(function (err) {
      finishTask('decision_failed', err.message);
    });
  }

  function finishTask(status, message) {
    if (!currentTask) return;
    currentTask.status = status;
    currentTask.endTime = Date.now();
    currentTask.message = message;
    isAutonomousMode = false;
    autoStepCount = 0;
    isProcessing = false;
    updateMiniHudStatus('Sẵn sàng');

    var statusIcon = status === 'completed' ? '✅' : '⚠️';
    var okCount = currentTask.plan.filter(function (s) { return s.status === 'completed'; }).length;
    var finalMsg = statusIcon + ' **Kết thúc tác vụ**: ' + message +
      (currentTask.plan.length ? ('\n\n**Tiến độ**: ' + okCount + '/' + currentTask.plan.length + ' bước thành công') : '');

    chatHistory.push({ role: 'assistant', content: finalMsg });
    persistChatHistory();
    addAgentLog(status === 'completed' ? 'success' : 'warn', 'autonomous_end', '-', message, okCount + '/' + currentTask.plan.length);

    if (beabeaWindow && beabeaWindow.getContentElement()) {
      renderChat(beabeaWindow.getContentElement());
    }
    taskQueue.push(currentTask);
    try { localStorage.setItem('beabea_task_queue', JSON.stringify(taskQueue.slice(-50))); } catch (e) {}
    currentTask = null;
  }

  function stopAllAgentWork() {
    if (abortController) {
      try { abortController.abort(); } catch (e) {}
      abortController = null;
    }
    streamingTimers.forEach(function (tid) { clearTimeout(tid); });
    streamingTimers = [];
    isProcessing = false;
    isAutonomousMode = false;
    autoStepCount = 0;
    if (currentTask) {
      currentTask.status = 'stopped';
      taskQueue.push(currentTask);
      try { localStorage.setItem('beabea_task_queue', JSON.stringify(taskQueue.slice(-50))); } catch (e) {}
      currentTask = null;
    }
    updateMiniHudStatus('Đã dừng');
    addAgentLog('warn', 'stop', '-', 'Người dùng đã dừng Agent');
    if (beabeaWindow && beabeaWindow.getContentElement()) {
      chatHistory = chatHistory.filter(function (m) { return !m.isThinking; });
      chatHistory.push({ role: 'assistant', content: t('stoppedByUser'), wasInterrupted: true });
      persistChatHistory();
      renderChat(beabeaWindow.getContentElement());
    }
  }

  function maybeGenerateSessionTitle(contentEl) {
    if (!bbMods.features || !bbMods.features.shouldGenerateTitle) return;
    var sess = getActiveSession();
    if (!sess) return;
    var sid = sess.id;
    var used = titleAttempts[sid] || 0;
    if (!bbMods.features.shouldGenerateTitle({ autoTitled: sess.autoTitled, attempts: used, messages: chatHistory })) return;
    var reqMsgs = bbMods.features.buildTitleMessages(chatHistory);
    if (!reqMsgs) return;
    titleAttempts[sid] = used + 1;
    callAuxAI(reqMsgs, 15000).then(function (parsed) {
      var title = bbMods.features.cleanTitleText(parsed && parsed.content);
      if (title && sess.autoTitled) {
        sess.title = title;
        sess.autoTitled = false;
        persistSessions();
        if (contentEl) refreshTaskSidebar(contentEl);
      }
    }).catch(function () {});
  }

  function drainPromptQueue(contentEl) {
    if (isProcessing || isAutonomousMode || !promptQueue.length) return;
    var nextTxt = promptQueue.shift();
    if (!nextTxt || !nextTxt.trim()) return;
    chatHistory.push({ role: 'user', content: nextTxt });
    persistChatHistory();
    if (contentEl) renderChat(contentEl);
    doSend(nextTxt, contentEl, 0);
  }
  function clearStreamingTimers() {
    streamingTimers.forEach(function (tid) { clearTimeout(tid); });
    streamingTimers = [];
  }

  function simulateStreaming(content, reasoning, onChunk) {
    clearStreamingTimers();
    var fullContent = content || '';
    var fullReasoning = reasoning || '';
    var chunkSize = 40;
    var delayOffset = 0;

    if (fullReasoning) {
      var reasonChunks = fullReasoning.match(new RegExp('[\\s\\S]{1,' + chunkSize + '}', 'g')) || [fullReasoning];
      reasonChunks.forEach(function (chunk, idx) {
        var tid = setTimeout(function () {
          onChunk({ reasoning: chunk, reasoningAccumulated: reasonChunks.slice(0, idx + 1).join('') });
        }, idx * 25);
        streamingTimers.push(tid);
      });
      delayOffset = reasonChunks.length * 25;
    }

    if (fullContent) {
      var contentChunks = fullContent.match(new RegExp('[\\s\\S]{1,' + chunkSize + '}', 'g')) || [fullContent];
      contentChunks.forEach(function (chunk, idx) {
        var tid = setTimeout(function () {
          onChunk({ content: chunk, contentAccumulated: contentChunks.slice(0, idx + 1).join('') });
          if (idx === contentChunks.length - 1) {
            onChunk({ done: true, content: fullContent, reasoning: fullReasoning });
          }
        }, delayOffset + idx * 18);
        streamingTimers.push(tid);
      });
    } else {
      var tidDone = setTimeout(function () {
        onChunk({ done: true, content: '', reasoning: fullReasoning });
      }, delayOffset);
      streamingTimers.push(tidDone);
    }
  }

  function callOnDeviceAI(messages, onChunk, signal) {
    var detected = detectOnDeviceAPI();
    if (!detected) {
      return Promise.reject(new Error(t('onDeviceUnavailable')));
    }
    var systemParts = [];
    var convParts = [];
    var lastUserMsg = '';
    messages.forEach(function (m) {
      if (m.role === 'system') systemParts.push(m.content);
      else convParts.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content });
    });
    if (convParts.length && convParts[convParts.length - 1].role === 'user') {
      lastUserMsg = convParts.pop().content;
    } else if (convParts.length) {
      lastUserMsg = convParts.map(function (c) { return c.role + ': ' + c.content; }).join('\n');
      convParts = [];
    }

    var createOpts = {
      monitor: function (m) {
        if (m && m.addEventListener) {
          m.addEventListener('downloadprogress', function (e) {
            var pct = e && typeof e.loaded === 'number' ? Math.round(e.loaded * 100) : 0;
            updateMiniHudStatus('Đang tải On-Device AI: ' + pct + '%');
          });
        }
      }
    };
    if (signal) createOpts.signal = signal;

    var sysText = systemParts.join('\n\n');
    if (detected.apiType === 'LanguageModel') {
      var initialPrompts = [];
      if (sysText) initialPrompts.push({ role: 'system', content: sysText });
      convParts.slice(-8).forEach(function (c) { initialPrompts.push(c); });
      if (initialPrompts.length) createOpts.initialPrompts = initialPrompts;
    } else {
      if (sysText) createOpts.systemPrompt = sysText;
      if (convParts.length) {
        lastUserMsg = convParts.slice(-6).map(function (c) { return c.role + ': ' + c.content; }).join('\n') + '\nuser: ' + lastUserMsg;
      }
    }

    return detected.api.create(createOpts).then(function (session) {
      if (typeof session.promptStreaming === 'function' && onChunk) {
        var stream = session.promptStreaming(lastUserMsg, signal ? { signal: signal } : undefined);
        var reader = stream.getReader();
        var accumulated = '';
        var isDeltaMode = null;

        function pump() {
          return reader.read().then(function (step) {
            if (step.done) {
              if (typeof session.destroy === 'function') { try { session.destroy(); } catch (e) {} }
              onChunk({ done: true, content: accumulated, reasoning: '' });
              return { content: accumulated, reasoning: '' };
            }
            var val = String(step.value || '');
            if (isDeltaMode === null && accumulated.length > 0) {
              isDeltaMode = val.indexOf(accumulated) !== 0;
            }
            if (isDeltaMode === false || (isDeltaMode === null && accumulated && val.indexOf(accumulated) === 0)) {
              accumulated = val;
            } else {
              accumulated += val;
            }
            onChunk({ content: val, contentAccumulated: accumulated });
            return pump();
          });
        }
        return pump().catch(function (err) {
          if (typeof session.destroy === 'function') { try { session.destroy(); } catch (e) {} }
          throw err;
        });
      }

      return Promise.resolve(session.prompt(lastUserMsg, signal ? { signal: signal } : undefined)).then(function (reply) {
        if (typeof session.destroy === 'function') { try { session.destroy(); } catch (e) {} }
        var text = String(reply || '');
        if (onChunk) simulateStreaming(text, '', onChunk);
        return { content: text, reasoning: '' };
      }).catch(function (err) {
        if (typeof session.destroy === 'function') { try { session.destroy(); } catch (e) {} }
        throw err;
      });
    });
  }

  function callAIProvider(messages, onChunk) {
    abortController = new AbortController();
    var signal = abortController.signal;
    var pid = PROVIDERS[currentProvider] ? currentProvider : 'pollinations';
    var prov = PROVIDERS[pid];

    if (prov.format === 'ondevice') {
      return callOnDeviceAI(messages, onChunk, signal);
    }

    var useModel = getActiveModel(pid);
    if (pid === 'pollinations' && useModel === 'openai-reasoning') useModel = 'openai';

    var apiKey = getProviderKey(pid);
    var url = getProviderEndpoint(pid);

    if (prov.requiresKey && !apiKey) {
      return Promise.reject(new Error(t('apiKeyMissing', prov.name)));
    }
    if (!url) {
      return Promise.reject(new Error('Missing Endpoint URL for provider: ' + prov.name));
    }

    var headers = { 'Content-Type': 'application/json' };
    var body;
    var useStream = false;
    var useAnthropicStream = false;

    if (prov.format === 'anthropic') {
      headers['x-api-key'] = apiKey;
      headers['anthropic-version'] = '2023-06-01';
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
      var systemParts = [];
      var anthMessages = [];
      messages.forEach(function (m) {
        if (m.role === 'system') {
          systemParts.push(typeof m.content === 'string' ? m.content : JSON.stringify(m.content));
          return;
        }
        var anthContent = m.content;
        if (Array.isArray(m.content)) {
          anthContent = m.content.map(function (part) {
            if (part && part.type === 'image_url' && part.image_url && part.image_url.url) {
              var dm = String(part.image_url.url).match(/^data:([^;]+);base64,(.+)$/);
              if (dm) {
                return { type: 'image', source: { type: 'base64', media_type: dm[1], data: dm[2] } };
              }
            }
            return part && part.type === 'text' ? { type: 'text', text: String(part.text || '') } : { type: 'text', text: '' };
          });
        }
        anthMessages.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: anthContent });
      });
      body = {
        model: useModel,
        max_tokens: 4096,
        system: systemParts.join('\n\n'),
        messages: anthMessages
      };
      if (bbMods.tools && bbMods.tools.shouldUseNativeTools({ toolMode: toolMode, providerId: pid, modelId: useModel, unsupportedMap: nativeToolUnsupported })) {
        var anthTools = bbMods.tools.buildAnthropicTools({
          toolSchemas: TOOL_SCHEMAS,
          mcpServers: mcpServers,
          readOnlyActions: READ_ONLY_ACTIONS,
          mode: currentMode,
          providerId: pid,
          lowerTypeArrays: bbMods.transport && bbMods.transport.lowerTypeArrays
        });
        if (anthTools.length) body.tools = anthTools;
      }
      if (onChunk && bbMods.transport && bbMods.transport.parseAnthropicSseStream) {
        useAnthropicStream = true;
        headers.Accept = 'text/event-stream';
        body.stream = true;
      }
    } else {
      if (apiKey) headers.Authorization = 'Bearer ' + apiKey;
      if (pid === 'openrouter') {
        headers['HTTP-Referer'] = window.location.origin || 'https://turbowarp.org';
        headers['X-Title'] = 'BeaBea Coding Agent';
      }
      body = { messages: messages, model: useModel };
      if (pid === 'pollinations') body.seed = Math.floor(Math.random() * 2147483647);
      if (bbMods.tools && bbMods.tools.shouldUseNativeTools({ toolMode: toolMode, providerId: pid, modelId: useModel, unsupportedMap: nativeToolUnsupported })) {
        var oaTools = bbMods.tools.buildOpenAITools({
          toolSchemas: TOOL_SCHEMAS,
          mcpServers: mcpServers,
          readOnlyActions: READ_ONLY_ACTIONS,
          mode: currentMode,
          providerId: pid,
          lowerTypeArrays: bbMods.transport && bbMods.transport.lowerTypeArrays
        });
        if (oaTools.length) body.tools = oaTools;
      }
      if (onChunk && providerIsStreamable(pid)) {
        useStream = true;
        headers.Accept = 'text/event-stream';
        body.stream = true;
        if (pid === 'openai' || pid === 'deepseek' || pid === 'openrouter' || pid === 'kilogateway' || pid === 'kilogateway_apikey' || pid === 'xai' || pid === 'groq') {
          body.stream_options = { include_usage: true };
        }
      }
    }

    var stallNotify = function () {
      updateMiniHudStatus(t('stallWarning'));
      showActionToast('⏳ ' + t('stallWarning'), prov.name, 'info');
    };

    return fetch(url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body),
      signal: signal
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (text) {
          var detail = '';
          try {
            var errObj = JSON.parse(text);
            detail = (errObj.error && (errObj.error.message || errObj.error)) || text.slice(0, 200);
          } catch (e) { detail = text.slice(0, 200); }
          var httpErr = new Error(prov.name + ' HTTP ' + res.status + (detail ? ': ' + detail : ''));
          httpErr.statusCode = res.status;
          httpErr.responseBody = text;
          httpErr.responseHeaders = res.headers;
          throw httpErr;
        });
      }
      var contentType = String(res.headers.get('Content-Type') || '').toLowerCase();
      if (useAnthropicStream && res.body && res.body.getReader && contentType.indexOf('text/event-stream') !== -1) {
        return bbMods.transport.parseAnthropicSseStream(res.body.getReader(), onChunk, { onStall: stallNotify });
      }
      if (useStream && res.body && res.body.getReader && contentType.indexOf('text/event-stream') !== -1) {
        var reader = res.body.getReader();
        if (bbMods.transport && bbMods.transport.parseOpenAISseStream) {
          return bbMods.transport.parseOpenAISseStream(reader, onChunk, { onStall: stallNotify });
        }
        return parseSseEventStream(reader, onChunk).then(function () {
          return { content: '', reasoning: '' };
        });
      }
      return res.text().then(function (text) {
        var parsed = parseAiReply(text);
        if (onChunk) simulateStreaming(parsed.content, parsed.reasoning, onChunk);
        return parsed;
      });
    }).catch(function (err) {
      if (err && err.name === 'AbortError') throw err;
      throw err;
    });
  }

  function stripImagesFromMessages(msgs) {
    return (Array.isArray(msgs) ? msgs : []).map(function (m) {
      if (!m || !Array.isArray(m.content)) return m;
      var text = m.content.map(function (p) {
        if (p && p.type === 'text') return String(p.text || '');
        if (p && p.type === 'image_url') return '[Image omitted: model is text-only]';
        return '';
      }).filter(Boolean).join('\n');
      return Object.assign({}, m, { content: text });
    });
  }

  function messagesContainImages(msgs) {
    return (Array.isArray(msgs) ? msgs : []).some(function (m) {
      return m && Array.isArray(m.content) && m.content.some(function (p) { return p && p.type === 'image_url'; });
    });
  }

  function translateUserRequestToEnglish(rawText) {
    var clean = String(rawText || '').trim();
    if (!clean || !needsEnglishTranslation(clean)) return Promise.resolve('');
    var sys = 'Translate the user request for a Scratch/TurboWarp coding agent into clear, concise English. ' +
      'Preserve exact @sprite_name mentions, quoted sprite/variable/list/costume/broadcast names, numbers, and code tokens verbatim. ' +
      'Output ONLY the English translation with no preamble, no quotes, and no <action> tags.';
    var timerId = null;
    // Auxiliary request controller — NEVER overwrite global abortController!
    var controller = new AbortController();
    var timeoutPromise = new Promise(function (_, reject) {
      timerId = setTimeout(function () {
        try { controller.abort(); } catch (e) {}
        reject(new Error('Translation timeout'));
      }, 12000);
    });
    var pid = PROVIDERS[currentProvider] ? currentProvider : 'pollinations';
    var prov = PROVIDERS[pid];
    var callPromise;
    if (prov.format === 'ondevice') {
      callPromise = callOnDeviceAI([{ role: 'system', content: sys }, { role: 'user', content: clean }], null, controller.signal);
    } else {
      var useModel = getActiveModel(pid);
      if (pid === 'pollinations' && useModel === 'openai-reasoning') useModel = 'openai';
      var apiKey = getProviderKey(pid);
      var url = getProviderEndpoint(pid);
      if ((prov.requiresKey && !apiKey) || !url) {
        clearTimeout(timerId);
        return Promise.resolve('');
      }
      var headers = { 'Content-Type': 'application/json' };
      var body;
      if (prov.format === 'anthropic') {
        headers['x-api-key'] = apiKey;
        headers['anthropic-version'] = '2023-06-01';
        headers['anthropic-dangerous-direct-browser-access'] = 'true';
        body = { model: useModel, max_tokens: 512, system: sys, messages: [{ role: 'user', content: clean }] };
      } else {
        if (apiKey) headers.Authorization = 'Bearer ' + apiKey;
        if (pid === 'openrouter') {
          headers['HTTP-Referer'] = window.location.origin || 'https://turbowarp.org';
          headers['X-Title'] = 'BeaBea Coding Agent';
        }
        body = { model: useModel, messages: [{ role: 'system', content: sys }, { role: 'user', content: clean }] };
        if (pid === 'pollinations') body.seed = Math.floor(Math.random() * 2147483647);
      }
      callPromise = fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body), signal: controller.signal })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (text) { return parseAiReply(text); });
    }
    return Promise.race([callPromise, timeoutPromise]).then(function (parsed) {
      clearTimeout(timerId);
      var out = String((parsed && parsed.content) || '')
        .replace(/<action>[\s\S]*?<\/action>/gi, '')
        .replace(/<think>[\s\S]*?<\/think>/gi, '')
        .replace(/^["'`]+|["'`]+$/g, '')
        .trim();
      if (!out || out.length > clean.length * 4 + 200) return '';
      return out;
    }).catch(function (err) {
      clearTimeout(timerId);
      if (err && err.name === 'AbortError' && !isProcessing) throw err;
      addAgentLog('warn', 'translate_en', '-', 'Skipped EN pre-translation: ' + (err && err.message ? err.message : 'error'));
      return '';
    });
  }

  function formatTruncatedToolFeedback(rawObj, label, maxChars) {
    initModuleInstances();
    var str = typeof rawObj === 'string' ? rawObj : JSON.stringify(rawObj);
    if (outputStore && outputStore.truncate) {
      var res = outputStore.truncate(str, { maxChars: maxChars || 2400, maxLines: 90, direction: 'head_tail', label: label || 'tool' });
      return res.content;
    }
    return str.slice(0, maxChars || 2400);
  }

  function callAuxAI(messages, timeoutMs) {
    var controller = new AbortController();
    var timerId = setTimeout(function () {
      try { controller.abort(); } catch (e) {}
    }, timeoutMs || 35000);
    var pid = PROVIDERS[currentProvider] ? currentProvider : 'pollinations';
    var prov = PROVIDERS[pid];
    var p;
    if (prov.format === 'ondevice') {
      p = callOnDeviceAI(messages, null, controller.signal);
    } else {
      var useModel = getActiveModel(pid);
      if (pid === 'pollinations' && useModel === 'openai-reasoning') useModel = 'openai';
      var apiKey = getProviderKey(pid);
      var url = getProviderEndpoint(pid);
      if ((prov.requiresKey && !apiKey) || !url) {
        clearTimeout(timerId);
        return Promise.reject(new Error('Provider not configured'));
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
          if (m.role === 'system') sysParts.push(String(m.content || ''));
          else anthMsgs.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '') });
        });
        body = { model: useModel, max_tokens: 2048, system: sysParts.join('\n\n'), messages: anthMsgs };
      } else {
        if (apiKey) headers.Authorization = 'Bearer ' + apiKey;
        if (pid === 'openrouter') {
          headers['HTTP-Referer'] = window.location.origin || 'https://turbowarp.org';
          headers['X-Title'] = 'BeaBea Coding Agent';
        }
        body = { model: useModel, messages: messages };
        if (pid === 'pollinations') body.seed = Math.floor(Math.random() * 2147483647);
      }
      p = fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body), signal: controller.signal })
        .then(function (res) {
          if (!res.ok) {
            return res.text().then(function (txt) {
              var e = new Error('HTTP ' + res.status + ': ' + txt.slice(0, 180));
              e.statusCode = res.status;
              throw e;
            });
          }
          return res.text();
        })
        .then(function (text) { return parseAiReply(text); });
    }
    return p.finally(function () { clearTimeout(timerId); });
  }

  function getContextStats() {
    if (!bbMods.context || !bbMods.context.measureContextUsage) {
      return { effectiveTokens: 0, usable: 60000, percent: 0, shouldCompact: false, thresholdPercent: compactionThreshold };
    }
    var pid = PROVIDERS[currentProvider] ? currentProvider : 'pollinations';
    var mid = getActiveModel(pid);
    var discMeta = null;
    try {
      var d = providerDiscoveredModels[pid];
      if (d && Array.isArray(d.models)) {
        discMeta = d.models.find(function (m) { return String(m.id || m) === mid; }) || null;
      }
    } catch (e) {}
    var activeMsgs = chatHistory.filter(function (m) { return m && !m.isThinking && !m.streaming && !m.isCompactionDivider; });
    var pendingMsgs = [];
    for (var i = activeMsgs.length - 1; i >= 0; i--) {
      if (activeMsgs[i].role === 'assistant') break;
      pendingMsgs.unshift(activeMsgs[i]);
    }
    return bbMods.context.measureContextUsage({
      providerId: pid,
      modelId: mid,
      discoveredMeta: discMeta,
      thresholdPercent: compactionThreshold,
      systemPrompt: buildSystemPrompt() + (compactedSummary ? ('\n\n' + compactedSummary) : ''),
      messages: activeMsgs,
      pendingMessages: pendingMsgs,
      lastReportedInputTokens: lastReportedInputTokens
    });
  }

  var isCompacting = false;
  function maybeCompactContext(contentEl, force) {
    if (isCompacting || !bbMods.context || !bbMods.context.measureContextUsage) {
      return Promise.resolve(false);
    }
    var stats = getContextStats();
    if (!force && !stats.shouldCompact) return Promise.resolve(false);

    // Step 1: free pruning of old [TOOL_RESULT] feedback before calling LLM
    var pruned = bbMods.context.pruneToolOutputs(chatHistory, 6);
    var afterPrune = getContextStats();
    if (pruned.prunedCount > 0) {
      addAgentLog('info', 'context_prune', '-', 'Pruned ' + pruned.prunedCount + ' old tool result(s), saved ~' + pruned.savedTokens + ' tokens');
    }
    if (!force && !afterPrune.shouldCompact) {
      if (contentEl) renderStatusBar(contentEl);
      return Promise.resolve(true);
    }

    // Step 2: structured LLM summarization using Kilocode SUMMARY_TEMPLATE
    var compactable = chatHistory.filter(function (m) { return m && !m.isThinking && !m.streaming && !m.isCompactionDivider; });
    var split = bbMods.context.selectCompactionSplit(compactable, force ? 2500 : 6000);
    if (!split.toCompact.length) {
      if (force) showActionToast('ℹ️ Chưa đủ lịch sử để nén', '', 'info');
      return Promise.resolve(false);
    }

    isCompacting = true;
    updateMiniHudStatus(t('compactingStatus'));
    var beforeTokens = afterPrune.effectiveTokens;

    function runSummarize(recoveryMode) {
      var reqMsgs = bbMods.context.buildCompactionMessages({
        priorSummary: compactedSummary,
        messages: split.toCompact,
        recoveryMode: recoveryMode
      });
      return callAuxAI(reqMsgs, 45000);
    }

    return runSummarize(false).catch(function (err) {
      if (bbMods.context.isPayloadTooLargeError(err && err.message)) {
        addAgentLog('warn', 'context_compact', '-', 'Compaction hit payload limit; retrying stripped recovery payload');
        return runSummarize(true);
      }
      throw err;
    }).then(function (parsed) {
      var summary = String((parsed && parsed.content) || '').trim();
      if (!summary) return false;
      compactedSummary = summary;
      lastReportedInputTokens = 0;
      if (bbMods.features && bbMods.features.setMemoryDigest) {
        bbMods.features.setMemoryDigest(projectMemoryStore, getCurrentProjectKey(), summary);
        persistProjectMemory();
      }
      var savedEst = Math.max(0, beforeTokens - bbMods.context.estimateTokens(summary) - bbMods.context.estimateTokens(split.keepRecent));
      var visibleKept = split.keepRecent.filter(function (m) { return m && !m.hiddenInUI; });
      // Keep UI history intact for user scrolling, mark compacted cutoff for API context
      var cutoffId = Date.now();
      chatHistory.forEach(function (m) {
        if (m && split.toCompact.indexOf(m) !== -1) m._compacted = true;
      });
      chatHistory.push({
        role: 'assistant',
        content: summary,
        isCompactionDivider: true,
        savedTokens: savedEst,
        compactedAt: cutoffId,
        visibleCountKept: visibleKept.length
      });
      persistChatHistory();
      addAgentLog('success', 'context_compact', '-', 'Compacted context (saved ~' + savedEst + ' tokens)');
      showActionToast('🗜 ' + t('compactionDividerLabel', bbMods.transport ? bbMods.transport.formatTokenCount(savedEst) : savedEst), '', 'info');
      if (contentEl) renderChat(contentEl);
      return true;
    }).catch(function (err) {
      addAgentLog('warn', 'context_compact', '-', 'Auto-compaction failed: ' + (err && err.message ? err.message : 'error'));
      if (force) showActionToast('⚠️ Compaction failed', (err && err.message) || 'error', 'error');
      return false;
    }).finally(function () {
      isCompacting = false;
      if (contentEl) renderStatusBar(contentEl);
    });
  }

  function sendToAI(userText, options) {
    options = options || {};
    var isStreaming = options.stream !== false;
    var onChunk = options.onChunk;
    var disableImages = !!options.disableImages;
    var messages;
    var attachedImage = false;
    var pid = PROVIDERS[currentProvider] ? currentProvider : 'pollinations';
    var modelId = getActiveModel(pid);
    var visionCap = getModelVisionCapability(pid, modelId);

    if (options.messages) {
      messages = disableImages ? stripImagesFromMessages(options.messages) : options.messages;
      attachedImage = messagesContainImages(messages);
    } else {
      var spriteRefs = parseSpriteReferences(userText);
      var spritesToUse = selectedSpriteNames.length > 0 ? selectedSpriteNames : spriteRefs;
      var contextMd = '';
      if (spritesToUse.length > 0) {
        spritesToUse.forEach(function (name) {
          var ctx = extractSpriteContext(name);
          if (ctx) contextMd += formatSpriteDataForAI(ctx);
        });
        selectedSpriteName = spritesToUse[spritesToUse.length - 1];
      }
      var sysPrompt = buildSystemPrompt({ selectedSpriteDetails: contextMd });
      messages = [{ role: 'system', content: sysPrompt }];
      if (compactedSummary) {
        messages.push({
          role: 'user',
          content: '[PRIOR CONVERSATION SUMMARY — carried forward for continuity]:\n' + compactedSummary
        });
      }

      // Inject persistent mode-switch reminder when mode changed (KiloModeReminders pattern)
      if (bbMods.prompts && lastModeForReminder && lastModeForReminder !== currentMode) {
        var swText = bbMods.prompts.buildModeSwitchReminder(lastModeForReminder, currentMode);
        if (swText) {
          chatHistory.push({ role: 'user', content: swText, hiddenInUI: true, isModeReminder: true });
        }
        lastModeForReminder = currentMode;
        safeSet('beabea_last_mode', currentMode);
      } else if (!lastModeForReminder) {
        lastModeForReminder = currentMode;
        safeSet('beabea_last_mode', currentMode);
      }

      var nonCompacted = chatHistory.filter(function (m) {
        return m && !m.isThinking && !m.isCompactionDivider && !m._compacted;
      });
      var slice = nonCompacted.slice(-30);
      var lastPendingIdx = -1;
      for (var pIdx = slice.length - 1; pIdx >= 0; pIdx--) {
        if (slice[pIdx] && slice[pIdx].role === 'user' && slice[pIdx].pendingImageUrl) {
          lastPendingIdx = pIdx;
          break;
        }
      }
      var latestUserIdx = -1;
      for (var uIdx = slice.length - 1; uIdx >= 0; uIdx--) {
        if (slice[uIdx] && !slice[uIdx].isThinking && slice[uIdx].role === 'user' && !slice[uIdx].isModeReminder) {
          latestUserIdx = uIdx;
          break;
        }
      }
      slice.forEach(function (m, idx) {
        if (!m || m.isThinking || !m.content) return;
        var textContent = '';
        if (Array.isArray(m.content)) {
          textContent = m.content.map(function (p) { return (p && p.type === 'text') ? p.text : ''; }).filter(Boolean).join('\n');
        } else {
          textContent = String(m.content);
        }
        if (m.role === 'user' && m.translatedEn) {
          textContent = '[ENGLISH INTENT]: ' + m.translatedEn + '\n[ORIGINAL USER MESSAGE]: ' + textContent;
        }
        var shouldAttachImg = !disableImages && visionCap.supported && idx === lastPendingIdx && idx === latestUserIdx && m.pendingImageUrl;
        if (shouldAttachImg) {
          attachedImage = true;
          messages.push({
            role: 'user',
            content: [
              { type: 'text', text: textContent + '\nAttached is the live Stage screenshot (compressed):' },
              { type: 'image_url', image_url: { url: m.pendingImageUrl } }
            ]
          });
        } else {
          if (idx === lastPendingIdx && m.pendingImageUrl && !shouldAttachImg && idx === latestUserIdx) {
            textContent += '\n(Note: Stage screenshot was captured and displayed to the user, but omitted from this API call because model "' + modelId + '" is ' + (disableImages ? 'using text-only fallback' : 'not confirmed to support vision input') + '. Rely on numeric/script diagnostics.)';
          }
          messages.push({ role: m.role, content: textContent });
          if (m.role === 'assistant' && Array.isArray(m.reasoningDetails) && m.reasoningDetails.length && (pid === 'openrouter' || pid === 'kilogateway' || pid === 'kilogateway_apikey')) {
            messages[messages.length - 1].reasoning_details = m.reasoningDetails;
          }
        }
      });

      // Transient mode reminders for Plan / Ask modes (not persisted)
      if (bbMods.prompts) {
        if (currentMode === 'plan' && bbMods.prompts.buildTransientPlanReminder) {
          messages.push({ role: 'user', content: bbMods.prompts.buildTransientPlanReminder() });
        } else if (currentMode === 'ask' && bbMods.prompts.buildTransientAskReminder) {
          messages.push({ role: 'user', content: bbMods.prompts.buildTransientAskReminder() });
        }
      }
    }

    var reqPromise = callAIProvider(messages, isStreaming ? onChunk : null);
    reqPromise._hadImages = attachedImage;
    return reqPromise;
  }
  function formatToolFeedbackErrors(result) {
    if (!result || result.success) return '';
    var parts = [];
    if (result.code) parts.push('code=' + result.code);
    if (result.error) parts.push(result.error);
    if (result.hint) parts.push('hint: ' + result.hint);
    return parts.join(' | ');
  }

  function trackToolErrorLoop(actionType, result) {
    if (!result || result.success) {
      lastToolErrorSig = '';
      consecutiveSameErrors = 0;
      return '';
    }
    var sig = String(actionType || '') + '::' + String(result.code || '') + '::' + String(result.error || '').slice(0, 80);
    if (sig === lastToolErrorSig) {
      consecutiveSameErrors++;
    } else {
      lastToolErrorSig = sig;
      consecutiveSameErrors = 1;
    }
    if (consecutiveSameErrors >= 3) {
      consecutiveSameErrors = 0;
      lastToolErrorSig = '';
      return '\n[RECOVERY_DIRECTIVE]: This exact error occurred 3 times in a row. STOP repeating the same call. Try a different approach (inspect state first, switch from add_blocks_xml to add_blocks_dsl, use dry_run:true, or ask the user for clarification).';
    }
    return '';
  }

  function doSend(userText, contentEl, agentHop, sendOpts) {
    var hop = agentHop || 0;
    sendOpts = sendOpts || {};
    if (hop === 0 && !sendOpts.skipEmptyCheck && (!userText.trim() || isProcessing)) return;
    if (hop === 0) {
      doSend._nudgeCount = 0;
      doSend._incompleteRetries = 0;
      lastToolErrorSig = '';
      consecutiveSameErrors = 0;
      if (malformedToolGuard) malformedToolGuard.reset(activeSessionId || 'default');
    }
    isProcessing = true;
    retryCount = 0;
    var visionFallbackTried = false;
    var disableImagesNow = !!sendOpts.disableImages;
    updateMiniHudStatus('BeaBea đang suy nghĩ...');
    if (hop === 0 && autoMinimizeOnRun) minimizeToMiniBar();
    renderChat(contentEl);

    function startMainLoop() {
      ensureBeaBeaModules().then(function () {
        if (!isProcessing) return;
        initModuleInstances();
        return maybeCompactContext(contentEl, false);
      }).then(function () {
        if (!isProcessing) return;
        attemptSend();
      }).catch(function () {
        if (!isProcessing) return;
        attemptSend();
      });
    }

    if (hop === 0 && !sendOpts.skipTranslate && autoTranslateToEn && needsEnglishTranslation(userText)) {
      var targetUserMsg = null;
      for (var um = chatHistory.length - 1; um >= 0; um--) {
        if (chatHistory[um] && chatHistory[um].role === 'user' && !chatHistory[um].hiddenInUI) {
          targetUserMsg = chatHistory[um];
          break;
        }
      }
      if (targetUserMsg && !targetUserMsg.translatedEn) {
        updateMiniHudStatus(t('translatingToEn'));
        translateUserRequestToEnglish(userText).then(function (enText) {
          if (!isProcessing) return;
          if (enText && enText.toLowerCase() !== userText.trim().toLowerCase()) {
            targetUserMsg.translatedEn = enText;
            persistChatHistory();
            addAgentLog('info', 'translate_en', '-', enText.slice(0, 140), userText.slice(0, 140));
            renderChat(contentEl);
          }
          startMainLoop();
        }).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          startMainLoop();
        });
        return;
      }
    }

    function attemptSend() {
      var thinkingMsg = retryCount > 0 ? t('retryAttempt', retryCount, maxRetries) : t('aiThinking');
      chatHistory.push({ role: 'assistant', content: thinkingMsg, isThinking: true });
      renderChat(contentEl);
      var streamingMsgIndex = chatHistory.length - 1;
      var streamingContent = '';
      var streamingReasoning = '';
      var currentSendReq = null;

      currentSendReq = sendToAI(userText, {
        stream: true,
        disableImages: disableImagesNow,
        onChunk: function (chunk) {
          if (!isProcessing) return;
          if (chunk.done) {
            if (visionFallbackTried && disableImagesNow) {
              var failPid = PROVIDERS[currentProvider] ? currentProvider : 'pollinations';
              var failModel = getActiveModel(failPid);
              markModelVisionFailed(failPid, failModel, 'Image request failed; text-only succeeded');
              addAgentLog('warn', 'vision_fallback', failModel, t('visionFallbackToast'));
              showActionToast('📝 ' + t('visionFallbackToast'), failModel, 'info');
            }
            // Recover empty/unknown incomplete responses (max 2x, mirrors Kilocode processor.ts)
            if (bbMods.transport && bbMods.transport.isReplayableIncomplete && bbMods.transport.isReplayableIncomplete({
              finishReason: chunk.finishReason,
              hasText: !!String(streamingContent || '').trim(),
              hasReasoning: !!String(streamingReasoning || '').trim(),
              hasTool: /<action[\s>]/i.test(streamingContent || ''),
              usage: chunk.usage
            }) && (doSend._incompleteRetries || 0) < (bbMods.transport.INCOMPLETE_RESPONSE_RETRIES || 2)) {
              doSend._incompleteRetries = (doSend._incompleteRetries || 0) + 1;
              chatHistory.pop();
              var incWait = bbMods.transport.parseRetryDelay(doSend._incompleteRetries, null);
              updateMiniHudStatus(t('incompleteRetryStatus', doSend._incompleteRetries, 2));
              addAgentLog('warn', 'incomplete_retry', '-', 'Empty/incomplete response, retrying in ' + Math.round(incWait / 1000) + 's');
              setTimeout(attemptSend, Math.min(incWait, 6000));
              return;
            }
            doSend._incompleteRetries = 0;

            if (chunk.usage) {
              if (chunk.usage.input > 0) {
                lastReportedInputTokens = chunk.usage.input + (chunk.usage.cacheRead || 0);
                sessionTokens.input = (sessionTokens.input || 0) + chunk.usage.input;
              }
              sessionTokens.output = (sessionTokens.output || 0) + (chunk.usage.output || 0);
              sessionTokens.reasoning = (sessionTokens.reasoning || 0) + (chunk.usage.reasoning || 0);
              sessionTokens.cacheRead = (sessionTokens.cacheRead || 0) + (chunk.usage.cacheRead || 0);
            }
            if (chunk.metrics && chunk.metrics.generation) {
              lastMetricsRate = chunk.metrics.generation;
            }
            if (chunk.lengthWarning) {
              showActionToast('⚠️ ' + chunk.lengthWarning, getActiveModel(currentProvider), 'info');
              addAgentLog('warn', 'length_limit', getActiveModel(currentProvider), chunk.lengthWarning);
            }

            chatHistory[streamingMsgIndex] = {
              role: 'assistant',
              content: streamingContent,
              reasoning: streamingReasoning,
              reasoningDetails: chunk.reasoningDetails || null,
              usage: chunk.usage || null,
              metrics: chunk.metrics ? { generation: chunk.metrics.generation, elapsedMs: chunk.elapsedMs } : null,
              finishReason: chunk.finishReason || '',
              isThinking: false
            };
            persistChatHistory();
            renderChat(contentEl);
            bindActionButtons(contentEl);

            var extracted = extractActionsWithErrors(streamingContent);
            var actions = extracted.actions;
            var parseErrors = extracted.errors;
            if (Array.isArray(chunk.toolCalls) && chunk.toolCalls.length) {
              chunk.toolCalls.forEach(function (tc) {
                if (!tc || !tc.name) return;
                if (tc.args && tc.args._rawParseError) {
                  parseErrors.push('Native tool "' + tc.name + '" invalid JSON args: ' + tc.args._rawParseError);
                } else {
                  var normName = (typeof TOOL_ALIASES === 'object' && TOOL_ALIASES[tc.name]) ? TOOL_ALIASES[tc.name] : tc.name;
                  actions.push({ type: normName, args: tc.args || {}, _nativeId: tc.id });
                }
              });
            }
            if (extracted.repairedCount > 0) {
              addAgentLog('info', 'action_repair', '-', 'Auto-repaired ' + extracted.repairedCount + ' tool JSON block(s)');
            }

            if (parseErrors.length > 0 && actions.length === 0) {
              if (malformedToolGuard) {
                var mfRes = malformedToolGuard.inspect(activeSessionId || 'default', true, 'parse_action');
                if (mfRes.tripped) {
                  isProcessing = false;
                  updateMiniHudStatus(t('statusReady'));
                  chatHistory.push({ role: 'assistant', content: '🛑 ' + mfRes.message });
                  persistChatHistory();
                  addAgentLog('error', 'malformed_guard', '-', mfRes.message);
                  renderChat(contentEl);
                  return;
                }
              }
              if (hop < Math.min(maxAutoSteps, 50)) {
                var parseErrMsg = '[TOOL_RESULT parse_error]: Your <action> tag could not be parsed:\n- ' +
                  parseErrors.join('\n- ') + '\nPlease fix the JSON and retry the tool call now.';
                addAgentLog('warn', 'action_parse', '-', parseErrors[0]);
                chatHistory.push({ role: 'user', content: parseErrMsg, hiddenInUI: true });
                updateMiniHudStatus(t('parseErrorRetrying'));
                doSend('', contentEl, hop + 1);
                return;
              }
            }

            var extraParseErrNote = parseErrors.length > 0
              ? ('\n[PARSE_ERRORS — some tool calls in your reply could NOT be parsed and were skipped]:\n- ' + parseErrors.join('\n- '))
              : '';
            if (parseErrors.length > 0) {
              addAgentLog('warn', 'action_parse_partial', '-', parseErrors[0]);
            }

            if (actions.length > 0) {
              var mutatingActions = actions.filter(function (a) { return !READ_ONLY_ACTIONS[a.type]; });
              var hasMutating = mutatingActions.length > 0;

              if ((currentMode === 'ask' || currentMode === 'plan') && hasMutating) {
                var blockedNames = mutatingActions.map(function (a) { return a.type; }).join(', ');
                var blockMsg = '[TOOL_RESULT code=E_MODE_BLOCKED]: Mutations are blocked in ' + currentMode + ' mode (' +
                  blockedNames + ' were not executed). ' +
                  (currentMode === 'plan' ? 'Call present_plan instead and wait for user to click Implement.' : 'Switch to Code or Debug mode.');
                chatHistory.push({ role: 'user', content: blockMsg, hiddenInUI: true });
                persistChatHistory();
                showActionToast('🚫 ' + t('blockedModeToast', currentMode), blockedNames, 'error');
                if (hop < maxAutoSteps) {
                  doSend('', contentEl, hop + 1);
                } else {
                  isProcessing = false;
                  updateMiniHudStatus(t('statusReady'));
                  renderChat(contentEl);
                }
                return;
              }

              if (actions.length === 1) {
                var action = actions[0];
                var singlePerm = (bbMods.guards && bbMods.guards.evaluatePermission)
                  ? bbMods.guards.evaluatePermission({
                      tool: action.type,
                      mode: currentMode,
                      isReadOnly: !!READ_ONLY_ACTIONS[action.type],
                      autoConfirm: autoConfirmActions,
                      sessionAllows: sessionAllows,
                      askDestructive: askDestructiveActions,
                      askMcp: askMcpActions
                    })
                  : ((autoConfirmActions || READ_ONLY_ACTIONS[action.type]) ? 'allow' : 'ask');

                if (singlePerm === 'ask') {
                  isProcessing = false;
                  updateMiniHudStatus(t('statusReady'));
                  renderChat(contentEl);
                  renderPermissionAskCard(action, contentEl, hop, extraParseErrNote);
                  return;
                }

                if (doomLoopGuard) {
                  var dlCheck = doomLoopGuard.record(action.type, action.args || {});
                  if (dlCheck.triggered) {
                    isProcessing = false;
                    updateMiniHudStatus(t('statusReady'));
                    addAgentLog('warn', 'doom_loop', action.type, 'Detected 3 identical consecutive calls');
                    renderChat(contentEl);
                    renderDoomLoopCard(dlCheck, action, contentEl, hop, extraParseErrNote);
                    return;
                  }
                }

                if (singlePerm === 'allow' && hop < maxAutoSteps) {
                  if (!READ_ONLY_ACTIONS[action.type] && typeof createCheckpoint === 'function') {
                    try { createCheckpoint('auto:' + action.type); } catch (e) {}
                  }
                  executeAction(action).then(function (result) {
                    var isMalformedErr = result && !result.success && (result.code === 'E_INVALID_ARGS' || result.code === 'E_BAD_JSON' || result.code === 'E_UNKNOWN_ACTION');
                    if (malformedToolGuard) {
                      var guardOut = malformedToolGuard.inspect(activeSessionId || 'default', isMalformedErr, action.type);
                      if (guardOut.tripped) {
                        isProcessing = false;
                        updateMiniHudStatus(t('statusReady'));
                        chatHistory.push({ role: 'assistant', content: '🛑 ' + guardOut.message });
                        persistChatHistory();
                        addAgentLog('error', 'malformed_guard', action.type, guardOut.message);
                        renderChat(contentEl);
                        return;
                      }
                    }
                    var resultSummary = result.success
                      ? '✅ ' + (result.message || t('actionExecuted', action.type))
                      : '❌ ' + (formatToolFeedbackErrors(result) || t('actionFailed', action.type));
                    var toolResultMsg = { role: 'assistant', content: resultSummary, isToolResult: true };
                    if (result.snapshotDataUrl) toolResultMsg.snapshotDataUrl = result.snapshotDataUrl;
                    if (action.type === 'present_plan' && result.success && result.plan) {
                      chatHistory[streamingMsgIndex].approvedPlanData = result.plan;
                    }
                    chatHistory.push(toolResultMsg);
                    persistChatHistory();
                    renderChat(contentEl);
                    if (action.type === 'present_plan' && result.success) {
                      isProcessing = false;
                      updateMiniHudStatus(t('statusReady'));
                      renderChat(contentEl);
                      return;
                    }
                    var cleanResultForText = result;
                    if (result && result.snapshotDataUrl) {
                      cleanResultForText = Object.assign({}, result);
                      delete cleanResultForText.snapshotDataUrl;
                    }
                    var recoveryHint = trackToolErrorLoop(action.type, result);
                    var nextUserPrompt = '[TOOL_RESULT for ' + action.type + ']: ' + formatTruncatedToolFeedback(cleanResultForText, action.type, 2400) +
                      extraParseErrNote + recoveryHint +
                      '\nContinue if more steps are needed, or summarize what was done for the user.';
                    var nextUserMsg = { role: 'user', content: nextUserPrompt, hiddenInUI: true };
                    if (result && result.snapshotDataUrl) {
                      nextUserMsg.pendingImageUrl = result.snapshotDataUrl;
                    }
                    chatHistory.push(nextUserMsg);
                    doSend('', contentEl, hop + 1);
                  });
                  return;
                }
                if (singlePerm === 'allow' && hop >= maxAutoSteps) {
                  isProcessing = false;
                  updateMiniHudStatus(t('statusReady'));
                  chatHistory.push({ role: 'assistant', content: '⏸ ' + t('maxStepsReachedTitle', maxAutoSteps), showContinueBtn: true });
                  persistChatHistory();
                  renderChat(contentEl);
                  return;
                }
                isProcessing = false;
                updateMiniHudStatus(t('statusReady'));
                renderChat(contentEl);
                return;
              }

              if (autoConfirmActions && !hasMutating) {
                executeBatchActions(actions, contentEl, hop, extraParseErrNote);
                return;
              }
              if (autoConfirmActions && hasMutating && hop >= maxAutoSteps) {
                isProcessing = false;
                updateMiniHudStatus(t('statusReady'));
                chatHistory.push({ role: 'assistant', content: '⏸ ' + t('maxStepsReachedTitle', maxAutoSteps), showContinueBtn: true });
                persistChatHistory();
                renderChat(contentEl);
                return;
              }
              if (!autoConfirmActions && hasMutating) {
                isProcessing = false;
                updateMiniHudStatus(t('statusReady'));
                renderChat(contentEl);
                renderBatchConfirmCard(actions, contentEl, hop);
                return;
              }
              if (hop < maxAutoSteps) {
                executeBatchActions(actions, contentEl, hop, extraParseErrNote);
                return;
              }
            }

            var hasPendingChecklist = (currentMode === 'code' || currentMode === 'debug') &&
              agentChecklist && Array.isArray(agentChecklist.items) &&
              agentChecklist.items.some(function (it) { return it.status === 'pending' || it.status === 'in_progress'; });
            if (hasPendingChecklist && hop < maxAutoSteps && doSend._nudgeCount < 2) {
              doSend._nudgeCount = (doSend._nudgeCount || 0) + 1;
              var pendingList = agentChecklist.items
                .filter(function (it) { return it.status === 'pending' || it.status === 'in_progress'; })
                .slice(0, 5)
                .map(function (it) { return '- [' + it.id + '] ' + it.text; })
                .join('\n');
              chatHistory.push({
                role: 'user',
                content: '[SYSTEM_NUDGE]: You did not emit any <action> tool call in your last reply, but your checklist still has unfinished tasks:\n' +
                  pendingList + '\nDo not just describe what you plan to do — call the next tool NOW (prefer add_blocks_dsl for scripts), and mark finished items with update_checklist_item.',
                hiddenInUI: true
              });
              doSend('', contentEl, hop + 1);
              return;
            }
            doSend._nudgeCount = 0;

            isProcessing = false;
            updateMiniHudStatus(t('statusReady'));
            renderChat(contentEl);
            maybeGenerateSessionTitle(contentEl);
            drainPromptQueue(contentEl);
            return;
          }

          if (chunk.toolDelta && chunk.toolDelta.name) {
            updateMiniHudStatus(t('draftingToolStatus', chunk.toolDelta.name));
          }

          if (chunk.reasoning) {
            streamingReasoning = chunk.reasoningAccumulated || streamingReasoning;
            chatHistory[streamingMsgIndex] = {
              role: 'assistant',
              content: streamingContent,
              reasoning: streamingReasoning,
              isThinking: true,
              streaming: true
            };
            renderChat(contentEl);
          }

          if (chunk.content) {
            streamingContent = chunk.contentAccumulated || streamingContent;
            chatHistory[streamingMsgIndex] = {
              role: 'assistant',
              content: streamingContent,
              reasoning: streamingReasoning,
              isThinking: false,
              streaming: true
            };
            renderChat(contentEl);
          }
        }
      });

      currentSendReq.catch(function (err) {
        if (err && err.name === 'AbortError') return;
        chatHistory.pop();
        var msg = (err && err.message) || '';
        var hadImages = !!(currentSendReq && currentSendReq._hadImages);
        var isImageError = hadImages && /400|413|415|422|500|502|503|504|image|vision|multimodal|modality|unsupported/i.test(msg);

        if (isImageError && !visionFallbackTried && isProcessing) {
          visionFallbackTried = true;
          disableImagesNow = true;
          updateMiniHudStatus(t('retryingTextOnly'));
          addAgentLog('warn', 'vision_retry', getActiveModel(currentProvider), 'Image call failed (' + msg.slice(0, 100) + '), retrying text-only');
          setTimeout(attemptSend, 400);
          return;
        }

        var pidNow = PROVIDERS[currentProvider] ? currentProvider : 'pollinations';
        var midNow = getActiveModel(pidNow);
        var modelKeyNow = pidNow + ':' + midNow;
        if (bbMods.tools && bbMods.tools.isToolSchemaRejectedError && bbMods.tools.isToolSchemaRejectedError(msg) && !nativeToolUnsupported[modelKeyNow] && isProcessing) {
          nativeToolUnsupported[modelKeyNow] = true;
          addAgentLog('warn', 'native_tools_fallback', midNow, 'Provider rejected tools schema; falling back to XML');
          showActionToast('↩ ' + t('nativeFallbackToast'), midNow, 'info');
          setTimeout(attemptSend, 300);
          return;
        }
        failedModelsMap[modelKeyNow] = msg.slice(0, 120);

        var classified = (bbMods.transport && bbMods.transport.classifyRetryable)
          ? bbMods.transport.classifyRetryable(msg, err && err.statusCode, err && err.responseBody)
          : { retryable: !/400|401|403|404|API Key|Endpoint URL/i.test(msg), reason: 'legacy' };

        if (classified.reason === 'context_overflow' && !doSend._overflowCompactTried && isProcessing) {
          doSend._overflowCompactTried = true;
          updateMiniHudStatus(t('compactingStatus'));
          maybeCompactContext(contentEl, true).then(function (ok) {
            if (ok && isProcessing) attemptSend();
            else {
              chatHistory.push({ role: 'assistant', content: '❌ ' + msg });
              persistChatHistory();
              isProcessing = false;
              updateMiniHudStatus(t('statusReady'));
              renderChat(contentEl);
            }
          });
          return;
        }
        doSend._overflowCompactTried = false;

        retryCount++;
        var maxRetryLimit = (bbMods.transport && bbMods.transport.RETRY_MAX_RETRIES) || maxRetries;
        if (retryCount <= maxRetryLimit && classified.retryable && isProcessing) {
          var waitMs = (bbMods.transport && bbMods.transport.parseRetryDelay)
            ? bbMods.transport.parseRetryDelay(retryCount, err && err.responseHeaders)
            : ([1200, 2600, 4800][Math.min(retryCount - 1, 2)]);
          updateMiniHudStatus(t('retryingWithDelay', (waitMs / 1000).toFixed(1), retryCount, maxRetryLimit));
          addAgentLog('warn', 'retry_backoff', '-', 'Retry #' + retryCount + ' in ' + Math.round(waitMs) + 'ms (' + classified.reason + ')', msg.slice(0, 200));
          setTimeout(attemptSend, waitMs);
        } else {
          var errorMsg = !classified.retryable ? ('❌ ' + msg) : t('maxRetriesReached', maxRetryLimit) + (msg ? (' (' + msg + ')') : '');
          chatHistory.push({ role: 'assistant', content: errorMsg });
          persistChatHistory();
          addAgentLog('error', 'ai_request', '-', errorMsg, msg);
          isProcessing = false;
          updateMiniHudStatus('Lỗi kết nối');
          renderChat(contentEl);
        }
      });
    }
    startMainLoop();
  }

  function executeBatchActions(actions, contentEl, startHop, extraParseErrNote) {
    var idx = 0;
    var results = [];
    var hop = startHop || 0;
    var autoCheckpointDone = false;
    var pausedForPlan = false;
    var hitStepLimit = false;
    var lastSnapshotUrl = '';

    function runNext() {
      if (pausedForPlan || hitStepLimit || idx >= actions.length) {
        var summaryLines = results.map(function (r, i) {
          var icon = r.success ? '✅' : '❌';
          return icon + ' **' + actions[i].type + '**: ' + (r.success ? (r.message || 'ok') : (formatToolFeedbackErrors(r) || 'failed'));
        }).join('\n');
        if (summaryLines) {
          var sumMsg = { role: 'assistant', content: summaryLines, isToolResult: true };
          if (lastSnapshotUrl) sumMsg.snapshotDataUrl = lastSnapshotUrl;
          chatHistory.push(sumMsg);
        }
        if (pausedForPlan) {
          isProcessing = false;
          updateMiniHudStatus(t('statusReady'));
          persistChatHistory();
          renderChat(contentEl);
          return;
        }
        if (hitStepLimit) {
          isProcessing = false;
          updateMiniHudStatus(t('statusReady'));
          chatHistory.push({ role: 'assistant', content: '⏸ ' + t('maxStepsReachedTitle', maxAutoSteps), showContinueBtn: true });
          persistChatHistory();
          renderChat(contentEl);
          return;
        }
        var cleanResults = results.map(function (r) {
          if (r && r.snapshotDataUrl) {
            var copy = Object.assign({}, r);
            delete copy.snapshotDataUrl;
            return copy;
          }
          return r;
        });
        var failedSteps = [];
        cleanResults.forEach(function (r, i) {
          if (!r || !r.success) failedSteps.push('#' + (i + 1) + ' ' + actions[i].type + ' (' + ((r && r.code) || 'ERR') + ')');
        });
        var failSummary = failedSteps.length ? ('\n[FAILED_STEPS]: ' + failedSteps.join(', ') + '. Fix these before concluding.') : '';
        var nextUserPrompt = '[TOOL_RESULT batch (' + cleanResults.length + ' actions)]: ' + formatTruncatedToolFeedback(cleanResults, 'batch', 3400) +
          failSummary + (extraParseErrNote || '') +
          '\nContinue if more steps are needed, or summarize what was done for the user.';
        var nextBatchUserMsg = { role: 'user', content: nextUserPrompt, hiddenInUI: true };
        if (lastSnapshotUrl) nextBatchUserMsg.pendingImageUrl = lastSnapshotUrl;
        chatHistory.push(nextBatchUserMsg);
        persistChatHistory();
        renderChat(contentEl);
        doSend('', contentEl, hop + 1);
        return;
      }
      var action = actions[idx];
      if (!autoCheckpointDone && !READ_ONLY_ACTIONS[action.type] && typeof createCheckpoint === 'function') {
        try { createCheckpoint('batch:' + action.type); } catch (e) {}
        autoCheckpointDone = true;
      }
      if (hop + idx >= maxAutoSteps) {
        hitStepLimit = true;
        runNext();
        return;
      }
      executeAction(action).then(function (result) {
        if (result && result.snapshotDataUrl) lastSnapshotUrl = result.snapshotDataUrl;
        results.push(result);
        if (action.type === 'present_plan' && result && result.success) {
          pausedForPlan = true;
        }
        idx++;
        runNext();
      }).catch(function (e) {
        results.push(enrichAgentError({ error: e.message || String(e) }));
        idx++;
        runNext();
      });
    }
    runNext();
  }

  function renderBatchConfirmCard(actions, contentEl, hop) {
    if (!contentEl) return;
    var box = contentEl.querySelector('#chatBox');
    if (!box) return;
    var cardHtml =
      '<div class="bb-chat-row"><div class="bb-bubble bb-bubble-bot bb-batch-card">' +
      '<div style="font-size:12px;color:var(--bb-accent);font-weight:600;margin-bottom:6px">⚡ Batch Confirmation (' + actions.length + ' actions)</div>' +
      '<div style="font-family:monospace;font-size:11px;color:var(--bb-mut);margin-bottom:8px;max-height:150px;overflow-y:auto">' +
      actions.map(function (a) { return '- ' + escHtml(a.type) + ' on ' + escHtml((a.args && a.args.sprite_name) || '-'); }).join('<br>') +
      '</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">' +
      '<button class="bb-btn bb-btn-secondary" id="bbBatchRevise">' + escHtml(t('actionRevise')) + '</button>' +
      '<button class="bb-btn" id="bbBatchAcceptAll">' + escHtml(t('actionAccept')) + ' All</button>' +
      '</div></div></div>';
    box.insertAdjacentHTML('beforeend', cardHtml);
    box.scrollTop = box.scrollHeight;
    bindBatchConfirmButtons(contentEl, actions, hop);
  }

  function bindBatchConfirmButtons(contentEl, actions, hop) {
    if (!contentEl) return;
    var acceptBtn = contentEl.querySelector('#bbBatchAcceptAll');
    var reviseBtn = contentEl.querySelector('#bbBatchRevise');
    if (acceptBtn) {
      acceptBtn.onclick = function () {
        var card = acceptBtn.closest('.bb-bubble');
        if (card) card.remove();
        acceptBtn.onclick = null;
        reviseBtn.onclick = null;
        isProcessing = true;
        renderChat(contentEl);
        executeBatchActions(actions, contentEl, hop);
      };
    }
    if (reviseBtn) {
      reviseBtn.onclick = function () {
        var card = reviseBtn.closest('.bb-bubble');
        if (card) card.remove();
        acceptBtn.onclick = null;
        reviseBtn.onclick = null;
        var inp = contentEl.querySelector('#chatInput');
        if (inp) { inp.value = 'BeaBea ơi, mình muốn điều chỉnh lại kế hoạch: '; inp.focus(); }
      };
    }
  }

  function renderDoomLoopCard(dlInfo, action, contentEl, hop, extraParseErrNote) {
    if (!contentEl) return;
    var box = contentEl.querySelector('#chatBox');
    if (!box) return;
    var cardHtml =
      '<div class="bb-chat-row"><div class="bb-bubble bb-bubble-bot bb-doom-card">' +
      '<div style="font-size:12px;color:#f59e0b;font-weight:700;margin-bottom:4px">⚠️ ' + escHtml(t('doomLoopTitle', dlInfo.tool)) + '</div>' +
      '<div style="font-size:11.5px;color:var(--bb-text);margin-bottom:6px">' + escHtml(t('doomLoopDesc', dlInfo.tool, dlInfo.count)) + '</div>' +
      '<div style="font-family:monospace;font-size:10.5px;color:var(--bb-mut);max-height:90px;overflow:auto;background:var(--bb-code);padding:6px;border-radius:6px">' + escHtml(JSON.stringify(dlInfo.args || {}, null, 2).slice(0, 400)) + '</div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">' +
      '<button class="bb-btn bb-btn-secondary" id="bbDoomStop">' + escHtml(t('stopAuto')) + '</button>' +
      '<button class="bb-btn" id="bbDoomAllow">' + escHtml(t('doomLoopAllowOnce')) + '</button>' +
      '</div></div></div>';
    box.insertAdjacentHTML('beforeend', cardHtml);
    box.scrollTop = box.scrollHeight;
    var allowBtn = contentEl.querySelector('#bbDoomAllow');
    var stopBtn = contentEl.querySelector('#bbDoomStop');
    if (allowBtn) {
      allowBtn.onclick = function () {
        var row = allowBtn.closest('.bb-chat-row');
        if (row) row.remove();
        if (doomLoopGuard) doomLoopGuard.allowOnce(dlInfo.signature);
        isProcessing = true;
        renderChat(contentEl);
        executeAction(action).then(function (result) {
          var nextPrompt = '[TOOL_RESULT for ' + action.type + ']: ' + formatTruncatedToolFeedback(result, action.type, 2400) + (extraParseErrNote || '') + '\nProceed carefully with a different strategy if stuck.';
          chatHistory.push({ role: 'user', content: nextPrompt, hiddenInUI: true });
          doSend('', contentEl, hop + 1);
        });
      };
    }
    if (stopBtn) {
      stopBtn.onclick = function () {
        var row = stopBtn.closest('.bb-chat-row');
        if (row) row.remove();
        chatHistory.push({ role: 'assistant', content: '🛑 ' + t('doomLoopTitle', dlInfo.tool) });
        persistChatHistory();
        renderChat(contentEl);
      };
    }
  }

  function renderPermissionAskCard(action, contentEl, hop, extraParseErrNote) {
    if (!contentEl) return;
    var box = contentEl.querySelector('#chatBox');
    if (!box) return;
    var targetHint = (action.args && action.args.sprite_name) ? (' → @' + escHtml(action.args.sprite_name)) : '';
    var cardHtml =
      '<div class="bb-chat-row"><div class="bb-bubble bb-bubble-bot bb-doom-card">' +
      '<div style="font-size:12px;color:var(--bb-accent);font-weight:700;margin-bottom:4px">🔐 ' + escHtml(t('permAskTitle', action.type)) + targetHint + '</div>' +
      '<div style="font-family:monospace;font-size:10.5px;color:var(--bb-mut);max-height:110px;overflow:auto;background:var(--bb-code);padding:6px;border-radius:6px">' + escHtml(JSON.stringify(action.args || {}, null, 2).slice(0, 500)) + '</div>' +
      '<div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px">' +
      '<button class="bb-btn bb-btn-secondary" id="bbPermRevise">' + escHtml(t('actionRevise')) + '</button>' +
      '<button class="bb-btn bb-btn-secondary" id="bbPermAlways">' + escHtml(t('permAllowAlways')) + '</button>' +
      '<button class="bb-btn" id="bbPermAllow">' + escHtml(t('actionAccept')) + '</button>' +
      '</div></div></div>';
    box.insertAdjacentHTML('beforeend', cardHtml);
    box.scrollTop = box.scrollHeight;
    var runApproved = function () {
      isProcessing = true;
      renderChat(contentEl);
      if (!READ_ONLY_ACTIONS[action.type] && typeof createCheckpoint === 'function') {
        try { createCheckpoint('perm:' + action.type); } catch (e) {}
      }
      executeAction(action).then(function (result) {
        var resultSummary = result.success
          ? '✅ ' + (result.message || t('actionExecuted', action.type))
          : '❌ ' + (formatToolFeedbackErrors(result) || t('actionFailed', action.type));
        chatHistory.push({ role: 'assistant', content: resultSummary, isToolResult: true });
        var cleanRes = result && result.snapshotDataUrl ? Object.assign({}, result, { snapshotDataUrl: undefined }) : result;
        var nextUserMsg = { role: 'user', content: '[TOOL_RESULT for ' + action.type + ']: ' + formatTruncatedToolFeedback(cleanRes, action.type, 2400) + (extraParseErrNote || '') + '\nContinue or summarize.', hiddenInUI: true };
        if (result && result.snapshotDataUrl) nextUserMsg.pendingImageUrl = result.snapshotDataUrl;
        chatHistory.push(nextUserMsg);
        persistChatHistory();
        doSend('', contentEl, hop + 1);
      });
    };
    var allowBtn = contentEl.querySelector('#bbPermAllow');
    var alwaysBtn = contentEl.querySelector('#bbPermAlways');
    var revBtn = contentEl.querySelector('#bbPermRevise');
    if (allowBtn) allowBtn.onclick = function () { var r = allowBtn.closest('.bb-chat-row'); if (r) r.remove(); runApproved(); };
    if (alwaysBtn) alwaysBtn.onclick = function () {
      var r = alwaysBtn.closest('.bb-chat-row'); if (r) r.remove();
      sessionAllows[action.type] = true;
      persistSessions();
      runApproved();
    };
    if (revBtn) revBtn.onclick = function () {
      var r = revBtn.closest('.bb-chat-row'); if (r) r.remove();
      var inp = contentEl.querySelector('#chatInput');
      if (inp) { inp.value = 'BeaBea ơi, hãy điều chỉnh bước ' + action.type + ': '; inp.focus(); }
    };
  }

  function executePlanSteps(planSteps, contentEl) {
    if (isProcessing || isAutonomousMode) return;
    isProcessing = true;
    isAutonomousMode = true;
    autoStepCount = 0;
    currentTask = {
      id: Date.now(),
      goal: 'plan_approved',
      plan: planSteps.map(function (s, i) { return { tool: s.tool, args: s.args || {}, description: s.description, status: 'pending' }; }),
      currentStep: 0,
      status: 'executing',
      startTime: Date.now()
    };
    addAgentLog('info', 'plan_approved', '-', 'Kế hoạch được phê duyệt, bắt đầu thực hiện', planSteps.length + ' bước');
    if (typeof createCheckpoint === 'function') {
      try { createCheckpoint('plan_start'); } catch (e) {}
    }
    renderChat(contentEl);
    executePlanStepNext(contentEl);
  }

  function executePlanStepNext(contentEl) {
    if (!isAutonomousMode || !currentTask) return;
    if (autoStepCount >= maxAutoSteps) {
      finishTask('max_steps', 'Đã đạt giới hạn ' + maxAutoSteps + ' bước tự động.');
      return;
    }
    if (currentTask.currentStep >= currentTask.plan.length) {
      finishTask('completed', 'Hoàn thành kế hoạch!');
      return;
    }
    var step = currentTask.plan[currentTask.currentStep];
    step.status = 'executing';
    currentTask.status = 'executing';
    renderChat(contentEl);

    executeAction({ type: step.tool, args: step.args }).then(function (result) {
      if (!isAutonomousMode || !currentTask) return;
      step.result = result;
      step.status = result.success ? 'completed' : 'failed';
      if (result.success) {
        currentTask.currentStep++;
        autoStepCount++;
        if (currentTask.currentStep >= currentTask.plan.length) {
          finishTask('completed', 'Hoàn thành tất cả ' + currentTask.plan.length + ' bước!');
          return;
        }
        executePlanStepNext(contentEl);
      } else {
        finishTask('failed', 'Bước ' + (currentTask.currentStep + 1) + ' thất bại: ' + (result.error || 'Unknown error'));
      }
    }).catch(function (e) {
      finishTask('failed', 'Lỗi thực hiện bước: ' + (e.message || String(e)));
    });
  }

  function bindActionButtons(contentEl) {
    if (!contentEl) return;
    var execs = contentEl.querySelectorAll('[data-action-exec]');
    for (var i = 0; i < execs.length; i++) {
      execs[i].onclick = function () {
        var act = JSON.parse(decodeURIComponent(this.getAttribute('data-action-exec')));
        if (!READ_ONLY_ACTIONS[act.type] && typeof createCheckpoint === 'function') {
          try { createCheckpoint('accept:' + act.type); } catch (e) {}
        }
        executeAction(act).then(function (result) {
          var resultMsg = result.success
            ? '✅ ' + (result.message || t('actionExecuted', act.type))
            : '❌ ' + (result.error || t('actionFailed', act.type));
          var pushMsg = { role: 'assistant', content: resultMsg };
          if (result.snapshotDataUrl) pushMsg.snapshotDataUrl = result.snapshotDataUrl;
          chatHistory.push(pushMsg);
          persistChatHistory();
          renderChat(contentEl);
          bindActionButtons(contentEl);
        });
      };
    }
    var revs = contentEl.querySelectorAll('[data-action-revise]');
    for (var j = 0; j < revs.length; j++) {
      revs[j].onclick = function () {
        var inp = contentEl.querySelector('#chatInput');
        if (inp) { inp.value = 'BeaBea ơi, mình muốn điều chỉnh lại: '; inp.focus(); }
      };
    }
    var planApproves = contentEl.querySelectorAll('[data-plan-approve]');
    for (var k = 0; k < planApproves.length; k++) {
      planApproves[k].onclick = function () {
        if (isProcessing || isAutonomousMode) return;
        var planEncoded = this.getAttribute('data-plan-approve');
        var planObj = null;
        try {
          var decoded = JSON.parse(decodeURIComponent(planEncoded));
          planObj = Array.isArray(decoded) ? { title: 'Execution Plan', steps: decoded } : decoded;
        } catch (e) { return; }
        var steps = (planObj && Array.isArray(planObj.steps)) ? planObj.steps : [];
        if (!steps.length) return;

        var msgIdxAttr = this.getAttribute('data-plan-msg-idx');
        var msgIdx = msgIdxAttr !== null ? parseInt(msgIdxAttr, 10) : -1;
        if (msgIdx >= 0 && chatHistory[msgIdx]) {
          chatHistory[msgIdx].planApproved = true;
          chatHistory[msgIdx].approvedPlanData = planObj;
        }

        currentMode = 'code';
        safeSet('beabea_mode', 'code');
        var ms = contentEl.querySelector('#modeSelect');
        if (ms) ms.value = 'code';

        agentChecklist = {
          title: planObj.title || 'Implementation Plan',
          items: steps.map(function (s, idx) {
            return {
              id: String(s.step !== undefined ? s.step : (idx + 1)),
              text: (s.phase ? ('[' + s.phase + '] ') : '') + String(s.description || s.tool || ('Step ' + (idx + 1))),
              status: 'pending'
            };
          })
        };

        var implSummary = '[APPROVED_PLAN — START IMPLEMENTATION NOW]\n' +
          'The user approved your plan and switched to CODE & DRAW mode.\n' +
          'Execute every step in the checklist using the real tools (batch related steps when safe, use add_blocks_dsl / replace_script / create_variable / create_list / draw_costume, update checklist items via update_checklist_item, and verify with check_project + test_project).\n\n' +
          'APPROVED PLAN:\n' + JSON.stringify(planObj).slice(0, 3500);

        chatHistory.push({
          role: 'user',
          content: implSummary,
          hiddenInUI: true
        });
        addAgentLog('info', 'plan_implement', '-', 'User clicked Implement Plan: ' + (planObj.title || 'Plan'), steps.length + ' steps');
        if (typeof createCheckpoint === 'function') {
          try { createCheckpoint('plan_implement'); } catch (e) {}
        }
        persistChatHistory();
        renderChat(contentEl);
        doSend('', contentEl, 0, { skipEmptyCheck: true, skipTranslate: true });
      };
    }
    var contBtns = contentEl.querySelectorAll('[data-continue-steps]');
    for (var cb = 0; cb < contBtns.length; cb++) {
      contBtns[cb].onclick = function () {
        if (isProcessing) return;
        maxAutoSteps = Math.min(50, maxAutoSteps + 10);
        safeSet('beabea_max_auto_steps', String(maxAutoSteps));
        this.remove();
        chatHistory.push({ role: 'user', content: 'Continue from where you stopped and finish the remaining tasks.', hiddenInUI: true });
        doSend('', contentEl, 0, { skipEmptyCheck: true, skipTranslate: true });
      };
    }
    var resumeBtns = contentEl.querySelectorAll('[data-resume-task]');
    for (var rb = 0; rb < resumeBtns.length; rb++) {
      resumeBtns[rb].onclick = function () {
        if (isProcessing) return;
        var resumeMsg = (bbMods.features && bbMods.features.RESUMPTION_PROMPT)
          ? bbMods.features.RESUMPTION_PROMPT
          : '[TASK RESUMPTION] Resume the interrupted task using the existing conversation. Check current state first.';
        this.remove();
        chatHistory.push({ role: 'user', content: resumeMsg, hiddenInUI: true });
        doSend('', contentEl, 0, { skipEmptyCheck: true, skipTranslate: true });
      };
    }
    var planRevises = contentEl.querySelectorAll('[data-plan-revise]');
    for (var l = 0; l < planRevises.length; l++) {
      planRevises[l].onclick = function () {
        var inp = contentEl.querySelector('#chatInput');
        if (inp) { inp.value = t('revisePlanPrefix'); inp.focus(); }
      };
    }
    var msgCopies = contentEl.querySelectorAll('[data-msg-copy]');
    for (var mc = 0; mc < msgCopies.length; mc++) {
      msgCopies[mc].onclick = function () {
        var idx = parseInt(this.getAttribute('data-msg-copy'), 10);
        var msg = chatHistory[idx];
        if (!msg) return;
        var text = Array.isArray(msg.content) ? msg.content.map(function (p) { return (p && p.text) || ''; }).join('\n') : String(msg.content || '');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            showActionToast('📋 ' + t('msgCopy'), '', 'info');
          }).catch(function () {});
        }
      };
    }
    var msgDels = contentEl.querySelectorAll('[data-msg-del]');
    for (var md = 0; md < msgDels.length; md++) {
      msgDels[md].onclick = function () {
        if (isProcessing) return;
        var idx = parseInt(this.getAttribute('data-msg-del'), 10);
        if (isNaN(idx) || idx < 0 || idx >= chatHistory.length) return;
        var removed = chatHistory[idx];
        if (removed && removed.snapshotDataUrl && chatHistory[idx + 1] && chatHistory[idx + 1].hiddenInUI && chatHistory[idx + 1].pendingImageUrl) {
          delete chatHistory[idx + 1].pendingImageUrl;
        }
        chatHistory.splice(idx, 1);
        persistChatHistory();
        renderChat(contentEl);
      };
    }
    var msgTruncs = contentEl.querySelectorAll('[data-msg-truncate]');
    for (var mt = 0; mt < msgTruncs.length; mt++) {
      msgTruncs[mt].onclick = function () {
        if (isProcessing) return;
        var idx = parseInt(this.getAttribute('data-msg-truncate'), 10);
        if (isNaN(idx) || idx < 0 || idx >= chatHistory.length) return;
        var countAfter = chatHistory.slice(idx).filter(function (m) { return m && !m.hiddenInUI; }).length;
        if (countAfter > 1 && !confirm(t('confirmTruncate', countAfter - 1))) return;
        chatHistory = chatHistory.slice(0, idx);
        doSend._nudgeCount = 0;
        lastToolErrorSig = '';
        consecutiveSameErrors = 0;
        persistChatHistory();
        renderChat(contentEl);
      };
    }
  }
  var CSS_TEXT = '';
  CSS_TEXT += '.bb-window{width:100%;height:100%;display:flex;flex-direction:column;background:var(--bb-win);color:var(--bb-text);overflow:hidden;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}';
  CSS_TEXT += '.theme-dark{--bb-win:#191918;--bb-text:#ecebe6;--bb-head:#1f1f1d;--bb-line:rgba(255,255,255,.09);--bb-input:#242422;--bb-card:#222220;--bb-code:#141413;--bb-codetx:#7ee787;--bb-mut:#9e9c95;--bb-bot:transparent;--bb-user:#2c2b28;--bb-accent:#d97757;--bb-accent-soft:rgba(217,119,87,.14)}';
  CSS_TEXT += '.theme-light{--bb-win:#faf9f5;--bb-text:#1f1f1d;--bb-head:#f4f3ee;--bb-line:#e6e4dc;--bb-input:#ffffff;--bb-card:#ffffff;--bb-code:#f2f1ec;--bb-codetx:#166534;--bb-mut:#6f6d66;--bb-bot:transparent;--bb-user:#eeece4;--bb-accent:#c96442;--bb-accent-soft:rgba(201,100,66,.12)}';
  CSS_TEXT += '.bb-header{height:48px;padding:0 16px;display:flex;justify-content:space-between;align-items:center;background:var(--bb-head);border-bottom:1px solid var(--bb-line);flex-shrink:0}';
  CSS_TEXT += '.bb-tabs{display:flex;padding:6px 14px;gap:4px;background:var(--bb-head);border-bottom:1px solid var(--bb-line);flex-shrink:0;overflow-x:auto}';
  CSS_TEXT += '.bb-tab-btn{padding:6px 12px;background:transparent;border:none;color:var(--bb-mut);cursor:pointer;font-size:12.5px;font-weight:500;border-radius:999px;transition:all .15s;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}';
  CSS_TEXT += '.bb-tab-btn:hover{background:var(--bb-line);color:var(--bb-text)}.bb-tab-btn.active{color:var(--bb-text);font-weight:600;background:var(--bb-card);box-shadow:0 1px 2px rgba(0,0,0,.06)}';
  CSS_TEXT += '.bb-content{flex:1;padding:16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;background:var(--bb-win);min-height:0}';
  CSS_TEXT += '.bb-content input,.bb-content select,.bb-content textarea{width:100%;background:var(--bb-input);border:1px solid var(--bb-line);border-radius:10px;padding:8px 11px;color:var(--bb-text);font-size:13px;box-sizing:border-box;transition:border-color .15s,box-shadow .15s}';
  CSS_TEXT += '.bb-content input:focus,.bb-content select:focus,.bb-content textarea:focus{outline:none;border-color:var(--bb-accent);box-shadow:0 0 0 3px var(--bb-accent-soft)}';
  CSS_TEXT += '.bb-btn{background:var(--bb-accent);color:#fff;border:none;border-radius:10px;padding:7px 14px;font-size:12.5px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:all .15s}';
  CSS_TEXT += '.bb-btn:hover{filter:brightness(1.06)}.bb-btn:disabled{opacity:.45;cursor:not-allowed}';
  CSS_TEXT += '.bb-btn-secondary{background:var(--bb-card);color:var(--bb-text);border:1px solid var(--bb-line)}';
  CSS_TEXT += '.bb-btn-secondary:hover{border-color:var(--bb-mut)}';
  CSS_TEXT += '.bb-icon-btn{width:30px;height:30px;border-radius:8px;background:transparent;border:none;color:var(--bb-mut);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:all .15s}';
  CSS_TEXT += '.bb-icon-btn:hover{background:var(--bb-line);color:var(--bb-text)}';
  CSS_TEXT += '.bb-quick-chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px}';
  CSS_TEXT += '.bb-chip{background:var(--bb-card);border:1px solid var(--bb-line);color:var(--bb-text);padding:6px 12px;border-radius:999px;font-size:12px;font-weight:500;cursor:pointer;transition:all .15s;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(0,0,0,.04)}';
  CSS_TEXT += '.bb-chip:hover{border-color:var(--bb-accent);background:var(--bb-accent-soft);color:var(--bb-accent)}';
  CSS_TEXT += '.bb-chat-messages{flex:1 1 auto;overflow-y:auto;display:flex;flex-direction:column;gap:14px;min-height:110px;padding:4px 6px 12px}';
  CSS_TEXT += '.bb-empty-state{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 16px;gap:10px}';
  CSS_TEXT += '.bb-greeting{font-family:Georgia,"Times New Roman",serif;font-size:26px;font-weight:400;letter-spacing:-.02em;color:var(--bb-text);margin:0}';
  CSS_TEXT += '.bb-chat-row{display:flex;gap:10px;max-width:100%;animation:bbFadeIn .18s ease-out}.bb-chat-row-user{align-self:flex-end;max-width:82%}';
  CSS_TEXT += '@keyframes bbFadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}';
  CSS_TEXT += '.bb-avatar{width:28px;height:28px;border-radius:50%;border:1px solid var(--bb-line);flex-shrink:0;object-fit:cover;margin-top:2px}';
  CSS_TEXT += '.bb-bubble{padding:6px 4px;border-radius:14px;font-size:13.5px;line-height:1.6;color:var(--bb-text);max-width:100%;word-wrap:break-word}';
  CSS_TEXT += '.bb-bubble-user{background:var(--bb-user);color:var(--bb-text);padding:10px 14px;border-radius:16px;border:1px solid var(--bb-line)}.bb-bubble-bot{background:var(--bb-bot);flex:1;min-width:0}';
  CSS_TEXT += '.bb-composer{background:var(--bb-input);border:1px solid var(--bb-line);border-radius:18px;padding:10px 12px;box-shadow:0 4px 16px rgba(0,0,0,.05);display:flex;flex-direction:column;gap:8px;flex-shrink:0;margin-top:6px}';
  CSS_TEXT += '.bb-composer:focus-within{border-color:var(--bb-accent);box-shadow:0 0 0 3px var(--bb-accent-soft),0 4px 16px rgba(0,0,0,.06)}';
  CSS_TEXT += '.bb-composer input#chatInput{border:none!important;background:transparent!important;box-shadow:none!important;padding:4px 4px!important;font-size:13.5px}';
  CSS_TEXT += '.bb-composer-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}';
  CSS_TEXT += '.bb-mode-pill{width:auto!important;min-width:120px;padding:4px 10px!important;border-radius:999px!important;font-size:11.5px!important;font-weight:500;background:var(--bb-head)!important}';
  CSS_TEXT += '.bb-model-badge{font-size:11px;color:var(--bb-mut);padding:3px 8px;border-radius:999px;background:var(--bb-head);max-width:170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  CSS_TEXT += '.bb-send-btn{width:32px;height:32px;border-radius:50%;padding:0!important;flex-shrink:0}';
  CSS_TEXT += '.bb-reasoning-card{margin-bottom:8px;border:1px solid var(--bb-line);border-radius:10px;background:var(--bb-head);overflow:hidden}';
  CSS_TEXT += '.bb-reasoning-card summary{cursor:pointer;padding:6px 10px;font-size:11.5px;font-weight:500;color:var(--bb-mut);user-select:none;list-style:none}';
  CSS_TEXT += '.bb-reasoning-card summary::-webkit-details-marker{display:none}';
  CSS_TEXT += '.bb-reasoning-card .bb-reasoning-body{padding:6px 10px 8px;font-size:11.5px;line-height:1.5;color:var(--bb-mut);white-space:pre-wrap;font-family:ui-monospace,SFMono-Regular,monospace;border-top:1px solid var(--bb-line);max-height:220px;overflow-y:auto}';
  CSS_TEXT += '.bb-reasoning-card.streaming{border-color:var(--bb-accent)}';
  CSS_TEXT += '.bb-checklist-card{background:var(--bb-card);border:1px solid var(--bb-line);border-radius:10px;margin-top:6px;overflow:hidden;flex-shrink:0}';
  CSS_TEXT += '.bb-checklist-card summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 11px;font-size:12px;font-weight:500;color:var(--bb-text);user-select:none;background:var(--bb-head)}';
  CSS_TEXT += '.bb-checklist-card summary::-webkit-details-marker{display:none}';
  CSS_TEXT += '.bb-checklist-card summary:hover{filter:brightness(.98)}';
  CSS_TEXT += '.bb-checklist-progress{flex:0 0 64px;height:4px;border-radius:999px;background:var(--bb-line);overflow:hidden}';
  CSS_TEXT += '.bb-checklist-progress-bar{height:100%;background:var(--bb-accent);border-radius:999px;transition:width .2s ease}';
  CSS_TEXT += '.bb-checklist-body{max-height:132px;overflow-y:auto;padding:6px 11px 8px;display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--bb-line)}';
  CSS_TEXT += '.bb-checklist-item{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--bb-text);line-height:1.35}';
  CSS_TEXT += '.bb-chat-pane{position:relative}';
  CSS_TEXT += '.bb-checklist-item.done{color:var(--bb-mut);text-decoration:line-through}';
  CSS_TEXT += '.bb-checklist-item.failed{color:#ef4444}';
  CSS_TEXT += '.bb-sidebar{width:205px;min-width:185px;max-width:225px;background:var(--bb-head);border-right:1px solid var(--bb-line);display:flex;flex-direction:column;gap:8px;padding:10px 8px;flex-shrink:0;overflow:hidden;border-radius:10px;transition:width .18s ease,padding .18s ease}';
  CSS_TEXT += '.bb-sidebar.collapsed{width:0!important;min-width:0!important;padding:0!important;border:none!important;opacity:0;pointer-events:none}';
  CSS_TEXT += '.bb-sidebar-head{display:flex;align-items:center;gap:6px}';
  CSS_TEXT += '.bb-sidebar-new{flex:1;background:var(--bb-card);color:var(--bb-text);border:1px solid var(--bb-line);border-radius:9px;padding:6px 10px;font-size:12px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:all .15s;white-space:nowrap}';
  CSS_TEXT += '.bb-sidebar-new:hover{border-color:var(--bb-accent);color:var(--bb-accent);background:var(--bb-accent-soft)}';
  CSS_TEXT += '.bb-sidebar-label{font-size:10.5px;font-weight:600;color:var(--bb-mut);text-transform:uppercase;letter-spacing:.04em;padding:2px 6px 0}';
  CSS_TEXT += '.bb-sidebar-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:2px;min-height:0}';
  CSS_TEXT += '.bb-task-item{display:flex;align-items:center;gap:6px;padding:7px 8px;border-radius:8px;cursor:pointer;font-size:12px;color:var(--bb-text);transition:background .12s;position:relative}';
  CSS_TEXT += '.bb-task-item:hover{background:var(--bb-line)}.bb-task-item.active{background:var(--bb-card);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.05)}';
  CSS_TEXT += '.bb-task-dot{width:6px;height:6px;border-radius:50%;background:var(--bb-mut);flex-shrink:0;opacity:.6}';
  CSS_TEXT += '.bb-task-dot.running{background:var(--bb-accent);opacity:1;animation:bbPulse 1.2s infinite}';
  CSS_TEXT += '.bb-task-dot.done{background:#22c55e;opacity:1}.bb-task-dot.error{background:#ef4444;opacity:1}';
  CSS_TEXT += '.bb-task-title{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  CSS_TEXT += '.bb-task-actions{display:none;align-items:center;gap:2px;flex-shrink:0}';
  CSS_TEXT += '.bb-task-item:hover .bb-task-actions,.bb-task-item.active .bb-task-actions{display:inline-flex}';
  CSS_TEXT += '.bb-task-act-btn{width:20px;height:20px;border:none;border-radius:5px;background:transparent;color:var(--bb-mut);cursor:pointer;font-size:12px;line-height:1;display:inline-flex;align-items:center;justify-content:center;padding:0}';
  CSS_TEXT += '.bb-task-act-btn:hover{background:var(--bb-line);color:var(--bb-text)}.bb-task-act-btn.danger:hover{color:#ef4444;background:rgba(239,68,68,.12)}';
  CSS_TEXT += '.bb-modal-overlay{position:absolute;inset:0;background:rgba(0,0,0,.42);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;z-index:100005;padding:16px}';
  CSS_TEXT += '.bb-modal-card{width:100%;max-width:440px;background:var(--bb-card,#fff);border:1px solid var(--bb-line,#e6e4dc);border-radius:16px;padding:18px 20px;box-shadow:0 16px 40px rgba(0,0,0,.22)}';
  CSS_TEXT += '.bb-stream-cursor{display:inline-block;width:7px;height:14px;border-radius:2px;background:var(--bb-accent);margin-left:3px;vertical-align:-2px;animation:bbCursorBlink .9s ease-in-out infinite}';
  CSS_TEXT += '@keyframes bbCursorBlink{0%,100%{opacity:.95}50%{opacity:.18}}';
  CSS_TEXT += '.bb-bubble.bb-streaming{transition:all .08s ease-out}';
  CSS_TEXT += '.bb-sblk-preview{margin-top:8px;padding:10px;border-radius:10px;background:var(--bb-head);border:1px solid var(--bb-line);overflow-x:auto;display:flex;flex-direction:column;gap:8px;max-height:260px;overflow-y:auto}';
  CSS_TEXT += '.bb-sblk-stack{display:flex;flex-direction:column;align-items:flex-start;gap:1px}';
  CSS_TEXT += '.bb-sblk{color:#fff;border:1px solid rgba(0,0,0,.2);border-radius:6px;padding:5px 9px;font-size:11.5px;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.15);max-width:100%}';
  CSS_TEXT += '.bb-sblk.hat{border-top-left-radius:16px;border-top-right-radius:12px;padding-top:7px}';
  CSS_TEXT += '.bb-sblk-row{display:flex;align-items:center;gap:5px;flex-wrap:wrap;line-height:1.3}';
  CSS_TEXT += '.bb-sblk-pill{background:#fff;color:#222;border-radius:999px;padding:1px 7px;font-size:11px;font-weight:500}';
  CSS_TEXT += '.bb-sblk-field{background:rgba(0,0,0,.16);border-radius:5px;padding:1px 6px;font-size:11px;font-weight:500}';
  CSS_TEXT += '.bb-sblk-reporter{display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;border:1px solid rgba(0,0,0,.18);font-size:10.5px;font-weight:600}';
  CSS_TEXT += '.bb-sblk-mouth{margin-top:4px;margin-left:12px;padding:4px 0 4px 8px;border-left:3px solid rgba(255,255,255,.35);display:flex;flex-direction:column;align-items:flex-start;gap:1px}';
  CSS_TEXT += '.bb-chat-code-block{background:var(--bb-code);color:var(--bb-codetx);padding:10px 12px;border-radius:0 0 8px 8px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:12px;overflow-x:auto;margin:0}';
  CSS_TEXT += '.bb-table-wrap{overflow-x:auto;margin:8px 0;border:1px solid var(--bb-line);border-radius:8px;background:var(--bb-card)}';
  CSS_TEXT += '.bb-chat-table{width:100%;border-collapse:collapse;font-size:12px;color:var(--bb-text)}.bb-chat-table th{color:var(--bb-accent);padding:7px;text-align:left}.bb-chat-table td{padding:6px 8px;border-top:1px solid var(--bb-line)}';
  CSS_TEXT += '.bb-thinking-bubble{display:inline-flex;align-items:center;gap:8px;color:var(--bb-mut);padding:6px 10px}';
  CSS_TEXT += '.bb-thinking-dots{display:inline-flex;gap:3px;align-items:center}';
  CSS_TEXT += '.bb-thinking-dots span{width:6px;height:6px;border-radius:50%;background:var(--bb-accent);animation:bbDot 1.1s infinite ease-in-out}';
  CSS_TEXT += '.bb-thinking-dots span:nth-child(2){animation-delay:.12s}.bb-thinking-dots span:nth-child(3){animation-delay:.24s}';
  CSS_TEXT += '@keyframes bbDot{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-4px);opacity:1}}';
  CSS_TEXT += '.bb-avatar-pulse{animation:bbPulse 1.5s infinite ease-in-out}';
  CSS_TEXT += '@keyframes bbPulse{0%,100%{box-shadow:0 0 0 0 rgba(217,56,58,.45)}50%{box-shadow:0 0 0 8px rgba(217,56,58,0)}}';
  CSS_TEXT += '.bb-sprite-card{background:var(--bb-card);border:1px solid var(--bb-line);border-radius:10px;padding:10px 12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px}';
  CSS_TEXT += '.bb-sprite-info{flex:1;min-width:0}.bb-sprite-name{font-weight:600;font-size:13.5px}';
  CSS_TEXT += '.bb-sprite-meta{font-size:11px;color:var(--bb-mut);margin-top:4px;display:flex;gap:6px;flex-wrap:wrap}';
  CSS_TEXT += '.bb-sprite-badge{background:var(--bb-code);color:var(--bb-accent);padding:2px 7px;border-radius:4px;font-size:10px;font-weight:600}';
  CSS_TEXT += '.bb-split{display:flex;gap:12px;flex:1;min-height:0}';
  CSS_TEXT += '.bb-chat-pane{flex:1;display:flex;flex-direction:column;min-width:0}';
  CSS_TEXT += '.bb-split{display:flex;gap:0;flex:1;min-height:0;align-items:stretch}';
  CSS_TEXT += '.bb-chat-pane{flex:1;display:flex;flex-direction:column;min-width:240px;padding:0 8px;min-height:0}';
  CSS_TEXT += '.bb-resizer{width:8px;cursor:col-resize;flex-shrink:0;position:relative;display:flex;align-items:center;justify-content:center;user-select:none;touch-action:none}';
  CSS_TEXT += '.bb-resizer::after{content:"";width:2px;height:36px;border-radius:2px;background:var(--bb-line);transition:background .15s,height .15s}';
  CSS_TEXT += '.bb-resizer:hover::after,.bb-resizer.dragging::after{background:var(--bb-accent);height:64px}';
  CSS_TEXT += '.bb-resizer.hidden{display:none}';
  CSS_TEXT += '.bb-context-pane{width:240px;min-width:170px;max-width:440px;border:1px solid var(--bb-line);background:var(--bb-card);border-radius:12px;display:flex;flex-direction:column;overflow:hidden;flex-shrink:0}';
  CSS_TEXT += '.bb-context-pane.collapsed{display:none}';
  CSS_TEXT += '.bb-context-header{height:40px;padding:0 10px 0 12px;display:flex;align-items:center;justify-content:space-between;background:var(--bb-head);border-bottom:1px solid var(--bb-line);flex-shrink:0}';
  CSS_TEXT += '.bb-context-content{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;min-height:0}';
  CSS_TEXT += '.chat-inline-code{background:var(--bb-code);color:var(--bb-codetx);padding:2px 5px;border-radius:4px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:12px}';
  CSS_TEXT += '.chat-code-container{margin:8px 0;border-radius:8px;overflow:hidden;border:1px solid var(--bb-line)}';
  CSS_TEXT += '.chat-code-header{background:var(--bb-head);padding:5px 10px;border-bottom:1px solid var(--bb-line);font-size:11px;color:var(--bb-mut)}';
  CSS_TEXT += '.chat-quote{border-left:3px solid var(--bb-accent);padding-left:10px;margin:6px 0;color:var(--bb-mut);font-style:italic}';
  CSS_TEXT += '.chat-li{margin-left:14px}.chat-dot{margin-right:5px}.chat-num{margin-right:5px;font-weight:600}';
  CSS_TEXT += '.bb-mention-dropdown,.bb-multi-sprite-dropdown{position:fixed;background:var(--bb-card,#1c1e28);border:1px solid var(--bb-line,rgba(255,255,255,.1));border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.45);z-index:100001;min-width:210px;max-width:290px;max-height:220px;overflow-y:auto;color:var(--bb-text,#f0f0f5)}';
  CSS_TEXT += '.bb-mention-item,.bb-multi-sprite-item{padding:8px 12px;cursor:pointer;display:flex;align-items:center;gap:8px;font-size:13px}';
  CSS_TEXT += '.bb-mention-item:hover,.bb-mention-item.selected,.bb-multi-sprite-item:hover,.bb-multi-sprite-item.selected{background:rgba(217,56,58,.18)}';
  CSS_TEXT += '.bb-multi-sprite-actions{display:flex;gap:8px;padding:8px;border-top:1px solid var(--bb-line)}';
  CSS_TEXT += '.bb-reasoning-inline{font-size:11px;line-height:1.45;color:var(--bb-mut);font-style:italic;font-family:ui-monospace,SFMono-Regular,monospace;white-space:pre-wrap;margin-bottom:6px;padding:6px 9px;background:rgba(0,0,0,.08);border-radius:6px;border-left:2px solid var(--bb-mut)}';
  CSS_TEXT += '.bb-reasoning-inline.streaming{border-left-color:var(--bb-accent)}';
  CSS_TEXT += '.bb-status-indicator{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600}';
  CSS_TEXT += '.bb-status-indicator.idle{background:rgba(96,236,150,.15);color:#22c55e}';
  CSS_TEXT += '.bb-status-indicator.processing{background:rgba(217,56,58,.15);color:#ef4444}';
  CSS_TEXT += '.bb-status-indicator.acting{background:rgba(245,158,11,.15);color:#f59e0b}';
  CSS_TEXT += '.bb-mini-hud{position:fixed;bottom:20px;right:20px;z-index:100000;display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:999px;background:#191a22;color:#f0f0f5;border:1.5px solid #d9383a;box-shadow:0 8px 28px rgba(0,0,0,.45);cursor:move;user-select:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}';
  CSS_TEXT += '.bb-mini-hud-status{font-size:12px;font-weight:500;max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  CSS_TEXT += '.bb-block-glow{filter:drop-shadow(0 0 10px #fbbf24) drop-shadow(0 0 18px #ef4444)!important;animation:bbBlockPulse 1s ease-in-out infinite!important}';
  CSS_TEXT += '@keyframes bbBlockPulse{0%,100%{filter:drop-shadow(0 0 6px #fbbf24)}50%{filter:drop-shadow(0 0 18px #ef4444)}}';
  CSS_TEXT += '.bb-stage-glow-ring{position:fixed;pointer-events:none;z-index:99999;border:3px solid #fbbf24;border-radius:6px;box-shadow:0 0 24px rgba(251,191,36,.7),inset 0 0 20px rgba(217,56,58,.35);animation:bbStageFade 2.2s ease-out forwards}';
  CSS_TEXT += '@keyframes bbStageFade{0%{opacity:1;transform:scale(1)}70%{opacity:1}100%{opacity:0;transform:scale(1.01)}}';
  CSS_TEXT += '.bb-toast-container{position:fixed;top:16px;right:16px;z-index:100002;display:flex;flex-direction:column;gap:8px;pointer-events:none}';
  CSS_TEXT += '.bb-toast{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;background:#191a22;color:#f0f0f5;border-left:4px solid #22c55e;box-shadow:0 8px 24px rgba(0,0,0,.35);min-width:220px;max-width:340px;animation:bbFadeIn .25s ease-out;transition:all .3s ease}';
  CSS_TEXT += '.bb-toast-info{border-left-color:#3b82f6}.bb-toast-error{border-left-color:#ef4444}';
  CSS_TEXT += '.bb-toast-hide{opacity:0;transform:translateX(20px)}';
  CSS_TEXT += '.bb-toast-avatar{width:28px;height:28px;border-radius:50%;object-fit:cover;border:1px solid #d9383a}';
  CSS_TEXT += '.bb-toast-title{font-size:12.5px;font-weight:600}.bb-toast-detail{font-size:11.5px;color:#a1a1aa;margin-top:2px}';
  CSS_TEXT += '.bb-log-row{padding:8px 10px;border-radius:8px;background:var(--bb-card);border-left:3px solid var(--bb-mut);font-size:12px;display:flex;flex-direction:column;gap:3px}';
  CSS_TEXT += '.bb-log-row.success{border-left-color:#22c55e}.bb-log-row.error{border-left-color:#ef4444}.bb-log-row.warn{border-left-color:#f59e0b}.bb-log-row.info{border-left-color:#3b82f6}';
  CSS_TEXT += '.bb-plan-card,.bb-batch-card{margin-top:8px;padding:12px 14px;border:1px solid var(--bb-accent);border-radius:12px;background:var(--bb-card);box-shadow:0 2px 10px rgba(0,0,0,.06)}';
  CSS_TEXT += '.bb-plan-summary{font-size:12.5px;line-height:1.5;color:var(--bb-text);padding:6px 10px;border-left:3px solid var(--bb-accent);background:var(--bb-head);border-radius:6px;margin:6px 0 8px}';
  CSS_TEXT += '.bb-plan-section{margin-top:8px;padding-top:8px;border-top:1px solid var(--bb-line)}';
  CSS_TEXT += '.bb-plan-section-title{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--bb-mut);margin-bottom:5px}';
  CSS_TEXT += '.bb-plan-phase{display:inline-block;font-size:10px;font-weight:700;padding:1px 6px;border-radius:999px;background:var(--bb-accent-soft,rgba(217,56,58,.14));color:var(--bb-accent);margin-right:5px;text-transform:uppercase}';
  CSS_TEXT += '.bb-plan-approved-badge{font-size:11.5px;font-weight:600;color:#22c55e;background:rgba(34,197,94,.12);padding:4px 10px;border-radius:999px}';
  CSS_TEXT += '.bb-chat-row{position:relative}';
  CSS_TEXT += '.bb-msg-actions{display:none;align-items:center;gap:2px;position:absolute;top:-8px;right:4px;background:var(--bb-card);border:1px solid var(--bb-line);border-radius:8px;padding:2px 4px;box-shadow:0 2px 8px rgba(0,0,0,.14);z-index:3}';
  CSS_TEXT += '.bb-chat-row-user .bb-msg-actions{right:auto;left:-6px}';
  CSS_TEXT += '.bb-chat-row:hover .bb-msg-actions{display:inline-flex}';
  CSS_TEXT += '.bb-msg-act-btn{border:none;background:transparent;color:var(--bb-mut);cursor:pointer;font-size:11px;width:22px;height:22px;border-radius:5px;display:inline-flex;align-items:center;justify-content:center;padding:0;line-height:1}';
  CSS_TEXT += '.bb-msg-act-btn:hover{background:var(--bb-line);color:var(--bb-text)}.bb-msg-act-btn.danger:hover{background:rgba(239,68,68,.15);color:#ef4444}';
  CSS_TEXT += '.bb-translated-hint{font-size:10.5px;color:var(--bb-mut);margin-top:4px;padding-top:4px;border-top:1px dashed var(--bb-line);font-style:italic;line-height:1.35}';
  CSS_TEXT += '.bb-vision-pill{font-size:10.5px;padding:2px 7px;border-radius:999px;font-weight:600;white-space:nowrap}';
  CSS_TEXT += '.bb-vision-pill.on{background:rgba(34,197,94,.14);color:#22c55e}';
  CSS_TEXT += '.bb-vision-pill.off{background:rgba(148,163,184,.16);color:var(--bb-mut)}';
  CSS_TEXT += '.bb-snapshot-thumb{max-width:260px;max-height:180px;border-radius:8px;border:1px solid var(--bb-line);display:block;margin:6px auto}';
  CSS_TEXT += '.bb-key-toggle{position:absolute;right:8px;top:32px}';
  CSS_TEXT += '.bb-free-badge{font-size:10px;padding:1px 5px;border-radius:999px;background:rgba(34,197,94,.18);color:#22c55e;margin-left:4px}';
  CSS_TEXT += '.bb-mcp-table{width:100%;border-collapse:collapse;font-size:11.5px}.bb-mcp-table th,.bb-mcp-table td{padding:5px 6px;border-bottom:1px solid var(--bb-line);text-align:left;vertical-align:middle}';
  CSS_TEXT += '.bb-checkpoint-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 10px;background:var(--bb-card);border:1px solid var(--bb-line);border-radius:8px;font-size:12px}';
  CSS_TEXT += '.bb-ctx-pill{font-size:10.5px;padding:2px 7px;border-radius:999px;font-weight:600;white-space:nowrap;border:1px solid var(--bb-line);background:var(--bb-card);color:var(--bb-mut)}';
  CSS_TEXT += '.bb-ctx-pill.ok{color:#22c55e;border-color:rgba(34,197,94,.3);background:rgba(34,197,94,.1)}';
  CSS_TEXT += '.bb-ctx-pill.warn{color:#f59e0b;border-color:rgba(245,158,11,.35);background:rgba(245,158,11,.12)}';
  CSS_TEXT += '.bb-ctx-pill.high{color:#ef4444;border-color:rgba(239,68,68,.35);background:rgba(239,68,68,.12)}';
  CSS_TEXT += '.bb-compact-btn{font-size:10.5px;padding:2px 7px;border-radius:999px;border:1px solid var(--bb-line);background:var(--bb-card);color:var(--bb-mut);cursor:pointer;line-height:1.4}';
  CSS_TEXT += '.bb-compact-btn:hover{color:var(--bb-text);border-color:var(--bb-accent)}';
  CSS_TEXT += '.bb-compaction-divider{margin:8px 0;padding:6px 10px;border:1px dashed var(--bb-line);border-radius:8px;background:var(--bb-head);font-size:11px;color:var(--bb-mut)}';
  CSS_TEXT += '.bb-compaction-divider summary{cursor:pointer;font-weight:600;color:var(--bb-accent)}';
  CSS_TEXT += '.bb-compaction-divider pre{margin:6px 0 0;white-space:pre-wrap;font-size:11px;color:var(--bb-text);max-height:180px;overflow:auto;font-family:inherit}';
  CSS_TEXT += '.bb-metrics-badge{margin-top:6px;font-size:10px;color:var(--bb-mut);opacity:.8;font-family:ui-monospace,SFMono-Regular,Consolas,monospace}';
  CSS_TEXT += '.bb-doom-card{border:1px solid #f59e0b !important;background:var(--bb-card) !important;padding:10px 12px !important;border-radius:10px !important}';
  CSS_TEXT += '.bb-queue-pill{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;padding:2px 8px;border-radius:999px;background:rgba(59,130,246,.14);color:#60a5fa;border:1px solid rgba(59,130,246,.3);font-weight:600}';
  CSS_TEXT += '.bb-enhance-btn{padding:4px 7px;border-radius:8px}';

  function injectCSS() {
    if (cssInjected && document.getElementById('beabea-styles')) return;
    var style = document.createElement('style');
    style.id = 'beabea-styles';
    style.textContent = CSS_TEXT;
    document.head.appendChild(style);
    cssInjected = true;
  }
  function updateMiniHudStatus(text) {
    currentStatusText = text || 'Sẵn sàng';
    if (miniHudEl) {
      var st = miniHudEl.querySelector('.bb-mini-hud-status');
      if (st) st.textContent = currentStatusText;
      var av = miniHudEl.querySelector('.bb-avatar');
      if (av) av.classList.toggle('bb-avatar-pulse', isProcessing || isAutonomousMode);
      var stopBtn = miniHudEl.querySelector('#miniStopBtn');
      if (stopBtn) stopBtn.style.display = (isProcessing || isAutonomousMode) ? 'inline-flex' : 'none';
    }
  }

  var savedWindowState = null;

  function minimizeToMiniBar() {
    if (!beabeaWindow || (typeof beabeaWindow.isClosed === 'function' && beabeaWindow.isClosed()) || !beabeaWindow.element) return;
    if (isMinimizedHUD && miniHudEl && document.body.contains(miniHudEl)) return;
    cleanupMentionDropdown();

    var el = beabeaWindow.element;
    savedWindowState = {
      display: el.style.display && el.style.display !== 'none' ? el.style.display : (getComputedStyle(el).display !== 'none' ? getComputedStyle(el).display : 'flex'),
      left: el.style.left,
      top: el.style.top,
      width: el.style.width,
      height: el.style.height,
      visibility: el.style.visibility
    };

    isMinimizedHUD = true;
    el.style.display = 'none';
    if (miniHudEl) { miniHudEl.remove(); miniHudEl = null; }

    miniHudEl = document.createElement('div');
    miniHudEl.className = 'bb-mini-hud';
    miniHudEl.innerHTML =
      '<img src="' + BEABEA_AVATAR + '" class="bb-avatar' + ((isProcessing || isAutonomousMode) ? ' bb-avatar-pulse' : '') + '">' +
      '<div class="bb-mini-hud-status">' + escHtml(currentStatusText || t('statusReady')) + '</div>' +
      '<button class="bb-btn bb-btn-secondary" id="miniStopBtn" style="padding:4px 8px;font-size:11px;display:' + ((isProcessing || isAutonomousMode) ? 'inline-flex' : 'none') + '">' + ICONS.stop + '</button>' +
      '<button class="bb-btn" id="miniRestoreBtn" style="padding:4px 10px;font-size:11px">' + ICONS.restore + ' ' + escHtml(t('restoreWindow')) + '</button>';

    document.body.appendChild(miniHudEl);

    if (miniHudMoveListener) { document.removeEventListener('mousemove', miniHudMoveListener); miniHudMoveListener = null; }
    if (miniHudUpListener) { document.removeEventListener('mouseup', miniHudUpListener); miniHudUpListener = null; }

    var dragging = false, offX = 0, offY = 0;
    miniHudEl.addEventListener('mousedown', function (ev) {
      if (ev.target.closest('button')) return;
      dragging = true;
      var r = miniHudEl.getBoundingClientRect();
      offX = ev.clientX - r.left;
      offY = ev.clientY - r.top;
    });
    miniHudMoveListener = function (ev) {
      if (!dragging || !miniHudEl) return;
      if (typeof ev.buttons === 'number' && ev.buttons === 0) { dragging = false; return; }
      var maxL = Math.max(8, window.innerWidth - (miniHudEl.offsetWidth || 220) - 8);
      var maxT = Math.max(8, window.innerHeight - (miniHudEl.offsetHeight || 54) - 8);
      miniHudEl.style.left = Math.max(8, Math.min(maxL, ev.clientX - offX)) + 'px';
      miniHudEl.style.top = Math.max(8, Math.min(maxT, ev.clientY - offY)) + 'px';
      miniHudEl.style.right = 'auto';
      miniHudEl.style.bottom = 'auto';
    };
    miniHudUpListener = function () { dragging = false; };
    document.addEventListener('mousemove', miniHudMoveListener);
    document.addEventListener('mouseup', miniHudUpListener);

    var stopBtn = miniHudEl.querySelector('#miniStopBtn');
    if (stopBtn) stopBtn.onclick = function () { stopAllAgentWork(); };
    var restoreBtn = miniHudEl.querySelector('#miniRestoreBtn');
    if (restoreBtn) restoreBtn.onclick = function () { restoreFromMiniBar(); };
  }

  function restoreFromMiniBar() {
    isMinimizedHUD = false;
    if (miniHudEl) {
      miniHudEl.remove();
      miniHudEl = null;
    }
    if (miniHudMoveListener) {
      document.removeEventListener('mousemove', miniHudMoveListener);
      miniHudMoveListener = null;
    }
    if (miniHudUpListener) {
      document.removeEventListener('mouseup', miniHudUpListener);
      miniHudUpListener = null;
    }
    if (!beabeaWindow || (typeof beabeaWindow.isClosed === 'function' && beabeaWindow.isClosed())) {
      beabeaWindow = null;
      savedWindowState = null;
      return;
    }

    var el = beabeaWindow.element;
    try { if (typeof beabeaWindow.restore === 'function') beabeaWindow.restore(); } catch (err) {}
    try { if (typeof beabeaWindow.show === 'function') beabeaWindow.show(); } catch (err) {}

    if (el) {
      var prevDisplay = (savedWindowState && savedWindowState.display) || 'flex';
      el.style.display = prevDisplay;
      if (getComputedStyle(el).display === 'none') {
        el.style.display = 'flex';
      }
      el.style.visibility = (savedWindowState && savedWindowState.visibility) || 'visible';
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';

      try {
        var rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.width < window.innerWidth) {
          if (rect.left > window.innerWidth - 60 || rect.right < 60) {
            el.style.left = Math.max(12, Math.round((window.innerWidth - rect.width) / 2)) + 'px';
          }
          if (rect.top > window.innerHeight - 40 || rect.top < 0) {
            el.style.top = Math.max(12, Math.round((window.innerHeight - rect.height) / 2)) + 'px';
          }
        }
      } catch (err) {}
    }
    savedWindowState = null;

    try { if (typeof beabeaWindow.bringToFront === 'function') beabeaWindow.bringToFront(); } catch (err) {}
    requestAnimationFrame(function () {
      try {
        if (!beabeaWindow || !beabeaWindow.getContentElement) return;
        var ce = beabeaWindow.getContentElement();
        var box = ce && ce.querySelector('#chatBox');
        if (box) box.scrollTop = box.scrollHeight;
      } catch (err) {}
    });
  }
  function createBeaBeaWindow() {
    if (isMinimizedHUD) {
      restoreFromMiniBar();
      return;
    }
    if (beabeaWindow && !beabeaWindow.isClosed()) {
      beabeaWindow.show();
      beabeaWindow.bringToFront();
      return;
    }
    var wm = window.wm;
    if (!wm) {
      alert('⚠️ WindowManager chưa sẵn sàng.');
      return;
    }
    injectCSS();
    beabeaWindow = wm.createWindow({
      id: 'beabea-coding-agent',
      title: t('title'),
      width: 840,
      height: 610,
      minWidth: 560,
      minHeight: 420,
      modal: false,
      resizable: true,
      maximizable: true,
      minimizable: true,
      closable: true,
      alwaysOnTop: false,
      onMinimize: function () {
        minimizeToMiniBar();
      },
      onClose: function () {
        cleanupMentionDropdown();
        if (miniHudEl) { miniHudEl.remove(); miniHudEl = null; }
        if (miniHudMoveListener) {
          document.removeEventListener('mousemove', miniHudMoveListener);
          miniHudMoveListener = null;
        }
        if (miniHudUpListener) {
          document.removeEventListener('mouseup', miniHudUpListener);
          miniHudUpListener = null;
        }
        isMinimizedHUD = false;
        beabeaWindow = null;
      }
    });
    beabeaWindow.element.classList.add('theme-' + currentTheme);
    renderWindowContent();
    beabeaWindow.show();
  }

  function renderWindowContent() {
    if (!beabeaWindow) return;
    cleanupMentionDropdown();
    var contentEl = beabeaWindow.getContentElement();
    if (!contentEl) return;

    contentEl.innerHTML =
      '<div class="bb-window theme-' + currentTheme + '">' +
      '  <div class="bb-header">' +
      '    <div style="display:flex;align-items:center;gap:10px">' +
      '      <img src="' + EXT_ICON_URL + '" style="height:24px;border-radius:4px">' +
      '      <span style="font-weight:600;font-size:14px">' + escHtml(t('title')) + '</span>' +
      '    </div>' +
      '    <div style="display:flex;gap:6px;align-items:center">' +
      '      <button class="bb-btn bb-btn-secondary" id="minimizeWatchBtn" style="padding:5px 10px;font-size:11.5px" title="' + escHtml(t('minimizeWatch')) + '">' + ICONS.eye + ' ' + escHtml(t('minimizeWatch')) + '</button>' +
      '      <button class="bb-icon-btn" id="themeBtn" title="Toggle theme">' + (currentTheme === 'dark' ? ICONS.sun : ICONS.moon) + '</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="bb-tabs">' +
      '    <button class="bb-tab-btn' + (activeTab === 'chat' ? ' active' : '') + '" data-tab="chat">' + ICONS.magic + ' ' + escHtml(t('tabChat')) + '</button>' +
      '    <button class="bb-tab-btn' + (activeTab === 'sprites' ? ' active' : '') + '" data-tab="sprites">' + ICONS.sprite + ' ' + escHtml(t('tabSprites')) + '</button>' +
      '    <button class="bb-tab-btn' + (activeTab === 'logs' ? ' active' : '') + '" data-tab="logs">' + ICONS.log + ' ' + escHtml(t('tabLogs')) + ' (' + agentLogs.length + ')</button>' +
      '    <button class="bb-tab-btn' + (activeTab === 'checkpoints' ? ' active' : '') + '" data-tab="checkpoints">' + ICONS.forward + ' ' + escHtml(t('tabCheckpoints')) + ' (' + checkpoints.length + ')</button>' +
      '    <button class="bb-tab-btn' + (activeTab === 'settings' ? ' active' : '') + '" data-tab="settings">' + ICONS.settings + ' ' + escHtml(t('tabSettings')) + '</button>' +
      '  </div>' +
      '  <div class="bb-content" id="tabContent"></div>' +
      '</div>';

    var minBtn = contentEl.querySelector('#minimizeWatchBtn');
    if (minBtn) minBtn.onclick = function () { minimizeToMiniBar(); };

    var themeBtn = contentEl.querySelector('#themeBtn');
    if (themeBtn) {
      themeBtn.onclick = function () {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        safeSet('beabea_theme', currentTheme);
        beabeaWindow.element.classList.remove('theme-dark', 'theme-light');
        beabeaWindow.element.classList.add('theme-' + currentTheme);
        renderWindowContent();
      };
    }

    var tabs = contentEl.querySelectorAll('.bb-tab-btn');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].onclick = function () {
        activeTab = this.getAttribute('data-tab');
        renderWindowContent();
      };
    }

    var tabContent = contentEl.querySelector('#tabContent');
    if (activeTab === 'chat') renderChatTab(tabContent);
    else if (activeTab === 'sprites') renderSpritesTab(tabContent);
    else if (activeTab === 'logs') renderLogsTab(tabContent);
    else if (activeTab === 'checkpoints') renderCheckpointsTab(tabContent);
    else if (activeTab === 'settings') renderSettingsTab(tabContent);
  }
  function getScratchBlockColor(opcode) {
    var op = String(opcode || '').toLowerCase();
    if (op.indexOf('event_') === 0) return { bg: '#ffbf00', bd: '#cc9900', hat: true };
    if (op.indexOf('control_') === 0) return { bg: '#ffab19', bd: '#cf8b17', hat: false };
    if (op.indexOf('motion_') === 0) return { bg: '#4c97ff', bd: '#3373cc', hat: false };
    if (op.indexOf('looks_') === 0) return { bg: '#9966ff', bd: '#774dcb', hat: false };
    if (op.indexOf('sound_') === 0) return { bg: '#cf63cf', bd: '#bd42bd', hat: false };
    if (op.indexOf('sensing_') === 0) return { bg: '#5cb1d6', bd: '#2e8eb8', hat: false };
    if (op.indexOf('operator_') === 0) return { bg: '#59c059', bd: '#389438', hat: false };
    if (op.indexOf('data_') === 0) return { bg: '#ff8c1a', bd: '#db6e00', hat: false };
    if (op.indexOf('procedures_') === 0) return { bg: '#ff6680', bd: '#ff3355', hat: true };
    return { bg: '#0fbd8c', bd: '#0b8e69', hat: false };
  }

  function formatOpcodeLabel(opcode) {
    return String(opcode || 'block')
      .replace(/^(event|control|motion|looks|sound|sensing|operator|data|procedures)_/i, '')
      .replace(/_/g, ' ');
  }

  function renderBlockInputInline(valNode) {
    if (!valNode) return '';
    var inner = valNode.querySelector('block') || valNode.querySelector('shadow');
    if (!inner) return '';
    var op = inner.getAttribute('type') || '';
    var field = inner.querySelector('field');
    if (inner.tagName.toLowerCase() === 'shadow' && field) {
      return '<span class="bb-sblk-pill">' + escHtml((field.textContent || '').trim()) + '</span>';
    }
    var col = getScratchBlockColor(op);
    var label = formatOpcodeLabel(op);
    var fieldVal = field ? (' ' + (field.textContent || '').trim()) : '';
    return '<span class="bb-sblk-reporter" style="background:' + col.bg + ';border-color:' + col.bd + '">' + escHtml(label + fieldVal) + '</span>';
  }

  function renderScratchBlockNode(blockNode, depth) {
    if (!blockNode || depth > 12) return '';
    var opcode = blockNode.getAttribute('type') || 'unknown';
    var col = getScratchBlockColor(opcode);
    var label = formatOpcodeLabel(opcode);

    var headerParts = ['<span>' + escHtml(label) + '</span>'];
    var directChildren = blockNode.children || [];
    var statements = [];
    var nextBlock = null;

    for (var i = 0; i < directChildren.length; i++) {
      var ch = directChildren[i];
      var tag = (ch.tagName || '').toLowerCase();
      if (tag === 'field') {
        var fTxt = (ch.textContent || '').trim();
        if (fTxt) headerParts.push('<span class="bb-sblk-field">' + escHtml(fTxt) + '</span>');
      } else if (tag === 'value') {
        headerParts.push(renderBlockInputInline(ch));
      } else if (tag === 'statement') {
        var stBlock = null;
        for (var sc = 0; sc < ch.children.length; sc++) {
          if (ch.children[sc].tagName.toLowerCase() === 'block') { stBlock = ch.children[sc]; break; }
        }
        statements.push({ name: ch.getAttribute('name') || 'SUBSTACK', block: stBlock });
      } else if (tag === 'next') {
        for (var nc = 0; nc < ch.children.length; nc++) {
          if (ch.children[nc].tagName.toLowerCase() === 'block') { nextBlock = ch.children[nc]; break; }
        }
      }
    }

    var html = '<div class="bb-sblk' + (col.hat ? ' hat' : '') + '" style="background:' + col.bg + ';border-color:' + col.bd + '">' +
      '<div class="bb-sblk-row">' + headerParts.join(' ') + '</div>';

    for (var st = 0; st < statements.length; st++) {
      html += '<div class="bb-sblk-mouth">' +
        (statements[st].block ? renderScratchBlockNode(statements[st].block, depth + 1) : '<span style="opacity:.6;font-size:10px">(empty)</span>') +
        '</div>';
    }
    html += '</div>';
    if (nextBlock) {
      html += renderScratchBlockNode(nextBlock, depth + 1);
    }
    return html;
  }

  function renderVisualBlocksPreview(rawXml) {
    var inner = normalizeRawXml(rawXml);
    if (!inner) return '';
    try {
      var dom = new DOMParser().parseFromString('<xml xmlns="http://www.w3.org/1999/xhtml">\n' + inner + '\n</xml>', 'application/xml');
      if (dom.querySelector('parsererror')) return '';
      var root = dom.documentElement;
      var stacks = [];
      for (var i = 0; i < root.children.length; i++) {
        if ((root.children[i].tagName || '').toLowerCase() === 'block') {
          stacks.push('<div class="bb-sblk-stack">' + renderScratchBlockNode(root.children[i], 0) + '</div>');
        }
      }
      if (!stacks.length) return '';
      return '<div class="bb-sblk-preview">' + stacks.join('') + '</div>';
    } catch (e) {
      return '';
    }
  }

  function renderPlanDocumentHTML(planObj, msgIdx, isApproved) {
    if (!planObj || !Array.isArray(planObj.steps) || !planObj.steps.length) return '';
    var title = planObj.title || t('planCardTitle', planObj.steps.length);
    var html = '<div class="bb-plan-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">' +
      '  <div style="font-size:13px;color:var(--bb-accent);font-weight:700">📋 ' + escHtml(title) + '</div>' +
      '  <span style="font-size:10.5px;color:var(--bb-mut);background:var(--bb-head);padding:2px 7px;border-radius:999px">' + planObj.steps.length + ' steps</span>' +
      '</div>';

    if (planObj.summary) {
      html += '<div class="bb-plan-summary">' + escHtml(planObj.summary) + '</div>';
    }
    if (planObj.markdown) {
      html += '<div class="bb-plan-section" style="font-size:12px">' + renderMarkdown(planObj.markdown) + '</div>';
    }
    if (Array.isArray(planObj.sprites) && planObj.sprites.length) {
      html += '<div class="bb-plan-section"><div class="bb-plan-section-title">' + escHtml(t('planSprites')) + '</div>' +
        '<table style="width:100%;font-size:11.5px;border-collapse:collapse"><tbody>' +
        planObj.sprites.map(function (sp) {
          var badge = sp.action ? ('<span class="bb-plan-phase">' + escHtml(sp.action) + '</span>') : '';
          var cList = Array.isArray(sp.costumes) && sp.costumes.length ? (' <span style="color:var(--bb-mut)">[' + escHtml(sp.costumes.join(', ')) + ']</span>') : '';
          return '<tr><td style="padding:3px 6px;border-bottom:1px solid var(--bb-line);font-weight:600;white-space:nowrap">' + badge + escHtml(sp.name || '') + '</td>' +
            '<td style="padding:3px 6px;border-bottom:1px solid var(--bb-line)">' + escHtml(sp.role || '') + cList + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    var hasVars = Array.isArray(planObj.variables) && planObj.variables.length;
    var hasLists = Array.isArray(planObj.lists) && planObj.lists.length;
    if (hasVars || hasLists) {
      var dataRows = [];
      if (hasVars) {
        planObj.variables.forEach(function (v) {
          dataRows.push('<tr><td style="padding:3px 6px;border-bottom:1px solid var(--bb-line);font-family:monospace;font-size:11px">var <b>' + escHtml(v.name || '') + '</b></td>' +
            '<td style="padding:3px 6px;border-bottom:1px solid var(--bb-line);color:var(--bb-mut)">' + escHtml(v.scope || '') + '</td>' +
            '<td style="padding:3px 6px;border-bottom:1px solid var(--bb-line)">' + escHtml(v.initial !== undefined ? String(v.initial) : '0') + (v.purpose ? (' — ' + escHtml(v.purpose)) : '') + '</td></tr>');
        });
      }
      if (hasLists) {
        planObj.lists.forEach(function (l) {
          dataRows.push('<tr><td style="padding:3px 6px;border-bottom:1px solid var(--bb-line);font-family:monospace;font-size:11px">list <b>' + escHtml(l.name || '') + '</b></td>' +
            '<td style="padding:3px 6px;border-bottom:1px solid var(--bb-line);color:var(--bb-mut)">' + escHtml(l.scope || '') + '</td>' +
            '<td style="padding:3px 6px;border-bottom:1px solid var(--bb-line)">' + escHtml(JSON.stringify(l.initial || [])) + (l.purpose ? (' — ' + escHtml(l.purpose)) : '') + '</td></tr>');
        });
      }
      html += '<div class="bb-plan-section"><div class="bb-plan-section-title">' + escHtml(t('planData')) + '</div>' +
        '<table style="width:100%;font-size:11.5px;border-collapse:collapse"><tbody>' + dataRows.join('') + '</tbody></table></div>';
    }
    if (Array.isArray(planObj.scripts) && planObj.scripts.length) {
      html += '<div class="bb-plan-section"><div class="bb-plan-section-title">' + escHtml(t('planScripts')) + '</div>' +
        planObj.scripts.map(function (sc) {
          return '<div style="font-size:11.5px;margin:3px 0;line-height:1.45"><b>@' + escHtml(sc.sprite || '') + '</b> <code class="chat-inline-code">' + escHtml(sc.trigger || '') + '</code>: ' + escHtml(sc.logic || '') + '</div>';
        }).join('') + '</div>';
    }
    var stepsRows = planObj.steps.map(function (s, i) {
      var phaseBadge = s.phase ? ('<span class="bb-plan-phase">' + escHtml(s.phase) + '</span>') : '';
      return '<tr><td style="padding:5px 6px;border-bottom:1px solid var(--bb-line);color:var(--bb-mut)">' + (i + 1) + '</td>' +
        '<td style="padding:5px 6px;border-bottom:1px solid var(--bb-line);font-family:monospace;font-size:10.5px;color:var(--bb-accent);white-space:nowrap">' + escHtml(s.tool || '') + '</td>' +
        '<td style="padding:5px 6px;border-bottom:1px solid var(--bb-line);font-size:12px;color:var(--bb-text)">' + phaseBadge + escHtml(s.description || '') + '</td></tr>';
    }).join('');
    html += '<div class="bb-plan-section"><div class="bb-plan-section-title">' + escHtml(t('planSteps')) + '</div>' +
      '<table style="width:100%;font-size:12px;border-collapse:collapse"><thead><tr>' +
      '<th style="text-align:left;padding:3px 6px">#</th>' +
      '<th style="text-align:left;padding:3px 6px">' + escHtml(t('planColTool')) + '</th>' +
      '<th style="text-align:left;padding:3px 6px">' + escHtml(t('planColDesc')) + '</th>' +
      '</tr></thead><tbody>' + stepsRows + '</tbody></table></div>';

    if (Array.isArray(planObj.verification) && planObj.verification.length) {
      html += '<div class="bb-plan-section"><div class="bb-plan-section-title">' + escHtml(t('planVerify')) + '</div>' +
        planObj.verification.map(function (v) {
          return '<div style="font-size:11.5px;margin:2px 0">☐ ' + escHtml(String(v || '')) + '</div>';
        }).join('') + '</div>';
    }

    if (isApproved) {
      html += '<div style="display:flex;justify-content:flex-end;margin-top:10px"><span class="bb-plan-approved-badge">' + escHtml(t('planImplementedBadge')) + '</span></div>';
    } else {
      var encoded = escHtml(encodeURIComponent(JSON.stringify(planObj)));
      html += '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">' +
        '<button class="bb-btn bb-btn-secondary" data-plan-revise="1">' + escHtml(t('actionRevise')) + '</button>' +
        '<button class="bb-btn" data-plan-approve="' + encoded + '" data-plan-msg-idx="' + escHtml(String(msgIdx)) + '">' + escHtml(t('planApproveBtn')) + '</button>' +
        '</div>';
    }
    return html + '</div>';
  }

  function buildMsgActionsHTML(idx) {
    if (idx === undefined || idx === null || idx < 0) return '';
    return '<div class="bb-msg-actions">' +
      '<button class="bb-msg-act-btn" data-msg-copy="' + idx + '" title="' + escHtml(t('msgCopy')) + '">⧉</button>' +
      '<button class="bb-msg-act-btn" data-msg-del="' + idx + '" title="' + escHtml(t('msgDelete')) + '">×</button>' +
      '<button class="bb-msg-act-btn danger" data-msg-truncate="' + idx + '" title="' + escHtml(t('msgTruncate')) + '">✂</button>' +
      '</div>';
  }

  function chatRowHTML(m, idx) {
    if (!m || m.hiddenInUI) return '';
    if (m.isCompactionDivider) {
      var savedFmt = (bbMods.transport && bbMods.transport.formatTokenCount) ? bbMods.transport.formatTokenCount(m.savedTokens || 0) : String(m.savedTokens || 0);
      return '<details class="bb-compaction-divider"><summary>🗜 ' + escHtml(t('compactionDividerLabel', savedFmt)) + '</summary><pre>' + escHtml(m.content || '') + '</pre></details>';
    }
    var actionsBar = (!m.isThinking && !m.streaming && !isProcessing) ? buildMsgActionsHTML(idx) : '';
    if (m.role === 'user') {
      var enHtml = m.translatedEn
        ? '<div class="bb-translated-hint"><b>' + escHtml(t('translatedEnBadge')) + ':</b> ' + escHtml(m.translatedEn) + '</div>'
        : '';
      return '<div class="bb-chat-row bb-chat-row-user">' + actionsBar + '<div class="bb-bubble bb-bubble-user">' + escHtml(m.content) + enHtml + '</div></div>';
    }
    if (m.isThinking) {
      var liveReasoningHtml = m.reasoning
        ? '<details class="bb-reasoning-card streaming" open>' +
            '<summary>✦ ' + escHtml(t('thoughtStreaming')) + '</summary>' +
            '<div class="bb-reasoning-body">' + escHtml(m.reasoning) + '</div>' +
          '</details>'
        : '';
      return '<div class="bb-chat-row"><img class="bb-avatar bb-avatar-pulse" src="' + BEABEA_AVATAR + '"><div class="bb-bubble bb-bubble-bot" style="max-width:100%">' + liveReasoningHtml + '<div class="bb-thinking-bubble"><span>' + escHtml(m.content || t('aiThinking')) + '</span><span class="bb-thinking-dots"><span></span><span></span><span></span></span></div></div></div>';
    }
    var reasoningHtml = m.reasoning
      ? '<details class="bb-reasoning-card' + (m.streaming ? ' streaming' : '') + '"' + (m.streaming ? ' open' : '') + '>' +
          '<summary>' + (m.streaming ? '✦ ' + escHtml(t('thoughtStreaming')) : '✦ ' + escHtml(t('thoughtProcess'))) + '</summary>' +
          '<div class="bb-reasoning-body">' + escHtml(m.reasoning) + '</div>' +
        '</details>'
      : '';
    var action = extractAction(m.content);
    var actionHtml = '';
    var allActions = extractActions(m.content);
    if (allActions.length === 1 && action && !autoConfirmActions && !READ_ONLY_ACTIONS[action.type]) {
      var visualBlocksHtml = '';
      if (action.type === 'add_blocks_xml' && action.args && action.args.xml) {
        visualBlocksHtml = renderVisualBlocksPreview(action.args.xml);
      } else if (action.type === 'add_blocks_dsl' && action.args && (action.args.dsl || action.args.code)) {
        var prevComp = compileScratchDslToXml(action.args.dsl || action.args.code, getTargetByName(action.args.sprite_name));
        if (prevComp && prevComp.valid) visualBlocksHtml = renderVisualBlocksPreview(prevComp.xml);
      }
      var targetHint = (action.args && action.args.sprite_name) ? (' → @' + escHtml(action.args.sprite_name)) : '';
      actionHtml = '<div class="bb-action-card bb-batch-card">' +
        '<div style="font-size:12px;color:var(--bb-accent);font-weight:600">' + escHtml(action.type) + targetHint + '</div>' +
        (visualBlocksHtml
          ? visualBlocksHtml
          : '<div style="font-family:monospace;font-size:11px;white-space:pre-wrap;color:var(--bb-mut);margin-top:4px">' + escHtml(JSON.stringify(action.args || {}, null, 2).slice(0, 300)) + '</div>') +
        '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">' +
        '<button class="bb-btn bb-btn-secondary" data-action-revise="1">' + escHtml(t('actionRevise')) + '</button>' +
        '<button class="bb-btn" data-action-exec="' + escHtml(encodeURIComponent(JSON.stringify(action))) + '">' + escHtml(t('actionAccept')) + '</button>' +
        '</div></div>';
    }
    var planObjToRender = m.approvedPlanData || null;
    if (!planObjToRender) {
      var planAction = allActions.find(function (a) { return a && a.type === 'present_plan' && a.args && Array.isArray(a.args.steps); });
      if (planAction) {
        planObjToRender = planAction.args;
      } else {
        var planMatch = String(m.content || '').match(/<plan>([\s\S]*?)<\/plan>/);
        if (planMatch) {
          var parsedP = tryParseAndRepairJson(planMatch[1]);
          if (parsedP.ok) {
            if (Array.isArray(parsedP.value) && parsedP.value.length) planObjToRender = { title: '', steps: parsedP.value };
            else if (parsedP.value && Array.isArray(parsedP.value.steps) && parsedP.value.steps.length) planObjToRender = parsedP.value;
          }
        }
      }
    }
    var planHtml = planObjToRender ? renderPlanDocumentHTML(planObjToRender, idx, !!m.planApproved) : '';

    var visibleContent = String(m.content || '')
      .replace(/<plan>[\s\S]*?<\/plan>/gi, '')
      .replace(/<decision>[\s\S]*?<\/decision>/gi, '')
      .replace(/<action(?:\s+[^>]*)?>[\s\S]*?<\/action>/gi, '')
      .replace(/<tool_call(?:\s+[^>]*)?>[\s\S]*?<\/tool_call>/gi, '')
      .replace(/```(?:action|tool_call)\s*\n[\s\S]*?```/gi, '')
      .trim();
    var thumbnailHtml = '';
    if (m.snapshotDataUrl) {
      thumbnailHtml = '<div style="margin-top:8px"><img class="bb-snapshot-thumb" src="' + escHtml(m.snapshotDataUrl) + '" alt="Stage snapshot"></div>';
    }
    var continueHtml = m.showContinueBtn
      ? '<div style="margin-top:8px"><button class="bb-btn" data-continue-steps="1">' + escHtml(t('continueStepsBtn')) + '</button></div>'
      : '';
    var resumeHtml = m.wasInterrupted
      ? '<div style="margin-top:8px"><button class="bb-btn bb-btn-secondary" data-resume-task="1">' + escHtml(t('resumeBtn')) + '</button></div>'
      : '';
    var metricsHtml = '';
    if (!m.streaming && (m.metrics || m.usage) && bbMods.transport) {
      var mParts = [];
      if (m.metrics && m.metrics.generation) mParts.push(bbMods.transport.formatRate(m.metrics.generation));
      if (m.usage && (m.usage.input || m.usage.output)) {
        mParts.push(bbMods.transport.formatTokenCount(m.usage.input) + ' in / ' + bbMods.transport.formatTokenCount(m.usage.output) + ' out');
        if (m.usage.cacheRead) mParts.push('cache ' + bbMods.transport.formatTokenCount(m.usage.cacheRead));
      }
      if (mParts.length) metricsHtml = '<div class="bb-metrics-badge">' + escHtml(mParts.join(' · ')) + '</div>';
    }
    var cursorHtml = m.streaming ? '<span class="bb-stream-cursor" aria-hidden="true"></span>' : '';
    return '<div class="bb-chat-row">' + actionsBar + '<img class="bb-avatar" src="' + BEABEA_AVATAR + '"><div class="bb-bubble bb-bubble-bot' + (m.streaming ? ' bb-streaming' : '') + '">' + reasoningHtml + renderMarkdown(visibleContent) + cursorHtml + continueHtml + resumeHtml + planHtml + thumbnailHtml + actionHtml + metricsHtml + '</div></div>';
  }

  function buildEmptyStateHTML() {
    return '<div class="bb-empty-state">' +
      '  <img src="' + BEABEA_AVATAR + '" style="width:44px;height:44px;border-radius:50%;border:1px solid var(--bb-line);object-fit:cover">' +
      '  <h2 class="bb-greeting">' + escHtml(t('greetingTitle')) + '</h2>' +
      '  <div class="bb-quick-chips">' +
      '    <button class="bb-chip" data-quick="' + escHtml(t('chipScanPrompt')) + '">' + ICONS.scan + ' ' + escHtml(t('chipScan')) + '</button>' +
      '    <button class="bb-chip" data-quick="' + escHtml(t('chipMovePrompt')) + '">' + ICONS.code + ' ' + escHtml(t('chipMove')) + '</button>' +
      '    <button class="bb-chip" data-quick="' + escHtml(t('chipCostumePrompt')) + '">' + ICONS.brush + ' ' + escHtml(t('chipCostume')) + '</button>' +
      '    <button class="bb-chip" data-quick="' + escHtml(t('chipDebugPrompt')) + '">' + ICONS.debug + ' ' + escHtml(t('chipDebug')) + '</button>' +
      '  </div>' +
      '</div>';
  }

  function renderChatTab(content) {
    var chatHtml = chatHistory.length === 0
      ? buildEmptyStateHTML()
      : chatHistory.map(function (m, i) { return chatRowHTML(m, i); }).join('');
    var curVis = getModelVisionCapability(currentProvider, getActiveModel(currentProvider));
    var visPillHtml = '<span class="bb-vision-pill ' + (curVis.supported ? 'on' : 'off') + '" title="' + escHtml(curVis.supported ? t('visionSupported') : (curVis.source === 'unknown' ? t('visionUnknown') : t('visionUnsupported'))) + ' (' + escHtml(curVis.source) + ')">' + (curVis.supported ? '👁 Vision' : '📝 Text') + '</span>';

    var statusHtml = isProcessing
      ? '<div class="bb-status-indicator processing">' + ICONS.magic + ' ' + escHtml(t('aiThinking')) + '</div>'
      : isAutonomousMode
        ? '<div class="bb-status-indicator acting">' + ICONS.auto + ' ' + escHtml(t('autoModeOn')) + ' (' + autoStepCount + '/' + maxAutoSteps + ')</div>'
        : '<div class="bb-status-indicator idle">' + ICONS.check + ' ' + escHtml(t('statusReady')) + '</div>';

    content.innerHTML =
      '<div class="bb-split">' +
      buildSidebarHTML() +
      '  <div class="bb-chat-pane">' +
      '    <button class="bb-icon-btn" id="openSidebarBtn" title="' + escHtml(t('toggleSidebar')) + '" style="position:absolute;z-index:2;margin:2px;display:' + (sidebarOpen ? 'none' : 'inline-flex') + '">◧</button>' +
      '    <div class="bb-chat-messages" id="chatBox">' + chatHtml + '</div>' +
      '    <div class="bb-task-panel-slot" id="taskPanelSlot"></div>' +
      '    <div class="bb-composer">' +
      '      <input id="chatInput" type="text" placeholder="' + escHtml(t('promptPlaceholder')) + '" autocomplete="off">' +
      '      <div class="bb-composer-bar">' +
      '        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' +
      '          <select id="modeSelect" class="bb-mode-pill">' +
      '            <option value="code"' + (currentMode === 'code' ? ' selected' : '') + '>' + escHtml(t('modeCode')) + '</option>' +
      '            <option value="ask"' + (currentMode === 'ask' ? ' selected' : '') + '>' + escHtml(t('modeAsk')) + '</option>' +
      '            <option value="debug"' + (currentMode === 'debug' ? ' selected' : '') + '>' + escHtml(t('modeDebug')) + '</option>' +
      '            <option value="plan"' + (currentMode === 'plan' ? ' selected' : '') + '>' + escHtml(t('modePlan')) + '</option>' +
      '          </select>' +
      '          ' + statusHtml +
      '        </div>' +
      '        <div style="display:flex;gap:6px;align-items:center">' +
      '          <span class="bb-model-badge" title="' + escHtml(t('modelBadgeTooltip')) + '">' + escHtml(getActiveModel(currentProvider)) + '</span>' +
      '          <span class="bb-ctx-pill ok" id="bbCtxPill" title="Context usage">0%</span>' +
      '          <button class="bb-compact-btn" id="bbCompactBtn" type="button" title="' + escHtml(t('compactNowTitle')) + '">🗜 ' + escHtml(t('compactNowBtn')) + '</button>' +
      '          ' + visPillHtml +
      '          <button class="bb-btn" id="stopAllBtn" style="padding:4px 10px;font-size:11.5px;background:#ef4444;display:' + ((isProcessing || isAutonomousMode) ? 'inline-flex' : 'none') + '">' + ICONS.stop + ' ' + escHtml(t('stopAuto')) + '</button>' +
      '          <button class="bb-btn bb-btn-secondary" id="autoModeBtn" style="padding:4px 10px;font-size:11.5px;border-radius:999px;display:' + ((isProcessing || isAutonomousMode) ? 'none' : 'inline-flex') + '">' + ICONS.auto + ' ' + escHtml(t('autoMode')) + '</button>' +
      '          <button class="bb-icon-btn" id="openContextBtn" title="Mở Context" style="display:' + (contextOpen ? 'none' : 'inline-flex') + '">◨</button>' +
      '          <button class="bb-icon-btn bb-enhance-btn" id="enhancePromptBtn" type="button" title="' + escHtml(t('enhancePromptTitle')) + '">' + ICONS.magic + '</button>' +
      '          <button class="bb-btn bb-send-btn" id="sendBtn">' + ICONS.send + '</button>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="bb-resizer' + (contextOpen ? '' : ' hidden') + '" id="bbContextResizer" title="Kéo để thay đổi kích thước Context"></div>' +
      '  <div class="bb-context-pane' + (contextOpen ? '' : ' collapsed') + '" id="bbContextPane" style="width:' + contextWidth + 'px">' +
      '    <div class="bb-context-header">' +
      '      <span style="font-size:12px;font-weight:600;color:var(--bb-text);display:inline-flex;align-items:center;gap:6px">' + ICONS.sprite + ' ' + escHtml(t('contextTitle')) + '</span>' +
      '      <div style="display:flex;gap:2px;align-items:center">' +
      '        <button class="bb-icon-btn" id="multiSelectBtn" title="' + escHtml(t('selectMultiSprites')) + '">' + ICONS.multiSelect + '</button>' +
      '        <button class="bb-icon-btn" id="toggleContextBtn" title="Thu gọn Context">◨</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="bb-context-content" id="contextContent"></div>' +
      '  </div>' +
      '</div>';

    var box = content.querySelector('#chatBox');
    if (box) {
      ensureChatScrollListener(box);
      box.scrollTop = box.scrollHeight;
      chatAutoFollow = true;
    }

    var chips = content.querySelectorAll('[data-quick]');
    for (var c = 0; c < chips.length; c++) {
      chips[c].onclick = function () {
        var inp = content.querySelector('#chatInput');
        if (inp) {
          inp.value = this.getAttribute('data-quick');
          inp.focus();
        }
      };
    }

    function dispatchUserPrompt(txt) {
      var inp = content.querySelector('#chatInput');
      if (inp) inp.value = '';
      chatHistory.push({ role: 'user', content: txt });
      persistChatHistory();
      renderChat(content);
      if (/^(tự động|auto):/i.test(txt) && !currentTask) {
        runAutonomousLoop(txt.replace(/^(tự động|auto):\s*/i, ''), content);
        return;
      }
      doSend(txt, content, 0);
    }

    function handleUserSend() {
      var inp = content.querySelector('#chatInput');
      var txt = inp ? inp.value.trim() : '';
      if (!txt) return;
      if (isProcessing) {
        promptQueue.push(txt);
        inp.value = '';
        showActionToast('🕒 ' + t('queuedToast'), t('queuedBadge', promptQueue.length), 'info');
        renderStatusBar(content);
        return;
      }
      if (!hasAnyConfiguredProvider() && !kiloOAuthPromptDismissed) {
        showKiloOAuthPromptModal(function () { dispatchUserPrompt(txt); });
        return;
      }
      dispatchUserPrompt(txt);
    }

    var enhanceBtn = content.querySelector('#enhancePromptBtn');
    if (enhanceBtn) {
      enhanceBtn.onclick = function () {
        var inp = content.querySelector('#chatInput');
        var draft = inp ? inp.value.trim() : '';
        if (!draft || !bbMods.features || !bbMods.features.buildEnhanceMessages) {
          if (inp) inp.focus();
          return;
        }
        enhanceBtn.disabled = true;
        updateMiniHudStatus(t('enhancingPrompt'));
        var spriteNames = [];
        try { spriteNames = getAllSpritesData().map(function (s) { return s.name; }); } catch (e) {}
        callAuxAI(bbMods.features.buildEnhanceMessages(draft, spriteNames), 20000).then(function (parsed) {
          var improved = bbMods.features.cleanEnhancedPrompt(parsed && parsed.content);
          if (improved && inp) {
            inp.value = improved;
            inp.focus();
          }
        }).catch(function (err) {
          showActionToast('⚠️ Enhance failed', (err && err.message) || 'error', 'error');
        }).finally(function () {
          enhanceBtn.disabled = false;
          updateMiniHudStatus(isProcessing ? t('aiThinking') : t('statusReady'));
        });
      };
    }

    var sendBtn = content.querySelector('#sendBtn');
    if (sendBtn) sendBtn.onclick = handleUserSend;

    var chatInput = content.querySelector('#chatInput');
    if (chatInput) {
      chatInput.onkeydown = function (e) {
        if (handleMentionKeydown(chatInput, e)) return;
        if (e.key === 'Enter') handleUserSend();
      };
      setupMentionAutocomplete(chatInput);
    }

    var modeSelect = content.querySelector('#modeSelect');
    if (modeSelect) {
      modeSelect.onchange = function (e) {
        currentMode = e.target.value;
        safeSet('beabea_mode', currentMode);
      };
    }

    var multiSelectBtn = content.querySelector('#multiSelectBtn');
    if (multiSelectBtn) multiSelectBtn.onclick = function () { showMultiSpriteSelector(content); };

    var stopAllBtn = content.querySelector('#stopAllBtn');
    if (stopAllBtn) stopAllBtn.onclick = function () { stopAllAgentWork(); };

    var autoModeBtn = content.querySelector('#autoModeBtn');
    if (autoModeBtn) {
      autoModeBtn.onclick = function () {
        var inp = content.querySelector('#chatInput');
        var txt = inp ? inp.value.trim() : '';
        if (!txt) { alert('Vui lòng nhập mục tiêu tác vụ vào ô chat trước.'); if (inp) inp.focus(); return; }
        if (confirm(t('confirmAutoMode'))) {
          inp.value = '';
          chatHistory.push({ role: 'user', content: txt });
          persistChatHistory();
          runAutonomousLoop(txt, content);
        }
      };
    }

    var ctxPane = content.querySelector('#bbContextPane');
    var ctxResizer = content.querySelector('#bbContextResizer');
    var toggleCtxBtn = content.querySelector('#toggleContextBtn');
    var openCtxBtn = content.querySelector('#openContextBtn');
    function syncContextVisibility() {
      if (ctxPane) ctxPane.classList.toggle('collapsed', !contextOpen);
      if (ctxResizer) ctxResizer.classList.toggle('hidden', !contextOpen);
      if (openCtxBtn) openCtxBtn.style.display = contextOpen ? 'none' : 'inline-flex';
      safeSet('beabea_context_open', String(contextOpen));
    }
    if (toggleCtxBtn) toggleCtxBtn.onclick = function () { contextOpen = false; syncContextVisibility(); };
    if (openCtxBtn) openCtxBtn.onclick = function () { contextOpen = true; syncContextVisibility(); };
    if (ctxResizer && ctxPane) {
      ctxResizer.onmousedown = function (ev) {
        ev.preventDefault();
        var startX = ev.clientX;
        var startW = ctxPane.getBoundingClientRect().width || contextWidth;
        ctxResizer.classList.add('dragging');
        var onMove = function (mv) {
          if (typeof mv.buttons === 'number' && mv.buttons === 0) { onUp(); return; }
          var nextW = Math.max(170, Math.min(440, Math.round(startW - (mv.clientX - startX))));
          contextWidth = nextW;
          ctxPane.style.width = nextW + 'px';
        };
        var onUp = function () {
          ctxResizer.classList.remove('dragging');
          safeSet('beabea_context_width', String(contextWidth));
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      };
    }

    bindSidebarHandlers(content);
    bindActionButtons(content);
    updateContextPane(content);
  }

  function updateContextPane(content) {
    var contextContent = content.querySelector('#contextContent');
    if (!contextContent) return;
    var spritesToShow = selectedSpriteNames.length > 0 ? selectedSpriteNames : (selectedSpriteName ? [selectedSpriteName] : []);

    if (spritesToShow.length > 0) {
      contextContent.innerHTML = spritesToShow.map(function (spriteName) {
        var ctx = extractSpriteContext(spriteName);
        if (!ctx) return '';
        return '<div class="bb-sprite-card" style="padding:8px 10px">' +
          '<div class="bb-sprite-info">' +
          '  <div class="bb-sprite-name" style="font-size:12.5px">' + escHtml(ctx.name) + (ctx.isStage ? ' (Stage)' : '') + '</div>' +
          '  <div class="bb-sprite-meta">' +
          '    <span class="bb-sprite-badge">' + ctx.blockCount + ' blocks</span>' +
          '    <span class="bb-sprite-badge">' + ctx.costumes.length + ' costumes</span>' +
          '    <span class="bb-sprite-badge">' + ctx.variables.length + ' vars</span>' +
          '  </div>' +
          '</div>' +
          '<button class="bb-icon-btn bb-remove-sprite" data-sprite="' + escHtml(spriteName) + '">' + ICONS.close + '</button>' +
          '</div>';
      }).join('');

      var removeBtns = contextContent.querySelectorAll('.bb-remove-sprite');
      for (var i = 0; i < removeBtns.length; i++) {
        removeBtns[i].onclick = function () {
          var name = this.getAttribute('data-sprite');
          selectedSpriteNames = selectedSpriteNames.filter(function (n) { return n !== name; });
          if (selectedSpriteName === name) selectedSpriteName = null;
          updateContextPane(content);
        };
      }
    } else {
      contextContent.innerHTML = '<div style="color:var(--bb-mut);font-size:12px;padding:10px;text-align:center">' + escHtml(t('contextEmpty')) + '</div>';
    }
  }

  var chatAutoFollow = true;

  function ensureChatScrollListener(box) {
    if (!box || box.__bbScrollBound) return;
    box.__bbScrollBound = true;
    box.addEventListener('scroll', function () {
      var dist = box.scrollHeight - box.scrollTop - box.clientHeight;
      chatAutoFollow = dist <= 72;
    }, { passive: true });
  }

  function renderChat(content) {
    var tabContent = beabeaWindow && beabeaWindow.getContentElement() ? beabeaWindow.getContentElement().querySelector('#tabContent') : null;
    if (!tabContent) return;
    var box = tabContent.querySelector('#chatBox');
    if (box) {
      ensureChatScrollListener(box);
      var lastIdx = chatHistory.length - 1;
      var lastMsg = lastIdx >= 0 ? chatHistory[lastIdx] : null;
      var isLiveStreaming = !!(lastMsg && (lastMsg.streaming || lastMsg.isThinking));
      var existingStreamEl = box.querySelector('[data-bb-stream-idx="' + lastIdx + '"]');

      if (isLiveStreaming && existingStreamEl) {
        var wrapper = document.createElement('div');
        wrapper.innerHTML = chatRowHTML(lastMsg, lastIdx);
        var nextNode = wrapper.firstElementChild;
        if (nextNode) {
          nextNode.setAttribute('data-bb-stream-idx', String(lastIdx));
          var oldDetails = existingStreamEl.querySelector('.bb-reasoning-card');
          var newDetails = nextNode.querySelector('.bb-reasoning-card');
          if (oldDetails && newDetails) {
            newDetails.open = oldDetails.open;
            var oldBody = oldDetails.querySelector('.bb-reasoning-body');
            var newBody = newDetails.querySelector('.bb-reasoning-body');
            if (oldBody && newBody && oldBody.scrollTop !== undefined) {
              var oldNearEnd = (oldBody.scrollHeight - oldBody.scrollTop - oldBody.clientHeight) <= 32;
              existingStreamEl.replaceWith(nextNode);
              var liveNewBody = nextNode.querySelector('.bb-reasoning-body');
              if (liveNewBody) liveNewBody.scrollTop = oldNearEnd ? liveNewBody.scrollHeight : oldBody.scrollTop;
            } else {
              existingStreamEl.replaceWith(nextNode);
            }
          } else {
            existingStreamEl.replaceWith(nextNode);
          }
        }
        if (chatAutoFollow) {
          box.scrollTop = box.scrollHeight;
        }
      } else {
        var prevScrollTop = box.scrollTop;
        var isEmptyBefore = box.querySelector('.bb-empty-state') !== null;

        if (chatHistory.length === 0) {
          box.innerHTML = buildEmptyStateHTML();
          chatAutoFollow = true;
        } else {
          box.innerHTML = chatHistory.map(function (m, i) {
            var html = chatRowHTML(m, i);
            if (i === lastIdx && isLiveStreaming && html) {
              return html.replace(/^<div /, '<div data-bb-stream-idx="' + i + '" ');
            }
            return html;
          }).join('');
        }

        if (chatAutoFollow || isEmptyBefore) {
          box.scrollTop = box.scrollHeight;
        } else {
          box.scrollTop = prevScrollTop;
        }
        var dynChips = box.querySelectorAll('[data-quick]');
        for (var dc = 0; dc < dynChips.length; dc++) {
          dynChips[dc].onclick = function () {
            var inp = tabContent.querySelector('#chatInput');
            if (inp) { inp.value = this.getAttribute('data-quick'); inp.focus(); }
          };
        }
      }
    }
    var sendBtn = tabContent.querySelector('#sendBtn');
    if (sendBtn) sendBtn.disabled = isProcessing;
    var slot = tabContent.querySelector('#taskPanelSlot');
    if (slot) {
      var slotHtml = '';
      if (agentChecklist && Array.isArray(agentChecklist.items) && agentChecklist.items.length) {
        var totalCnt = agentChecklist.items.length;
        var doneCnt = agentChecklist.items.filter(function (it) { return it.status === 'done'; }).length;
        var pct = Math.round((doneCnt / totalCnt) * 100);
        var defaultOpen = checklistExpanded || totalCnt <= 4;
        slotHtml += '<details class="bb-checklist-card" id="bbChecklistDetails"' + (defaultOpen ? ' open' : '') + '>' +
          '<summary>' +
          '  <span style="display:inline-flex;align-items:center;gap:6px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">✓ ' + escHtml(agentChecklist.title || t('checklistTitle')) + '</span>' +
          '  <span style="display:inline-flex;align-items:center;gap:8px;flex-shrink:0">' +
          '    <span class="bb-checklist-progress"><span class="bb-checklist-progress-bar" style="width:' + pct + '%"></span></span>' +
          '    <span style="color:var(--bb-mut);font-size:11px">' + doneCnt + '/' + totalCnt + '</span>' +
          '    <span style="color:var(--bb-mut);font-size:10px">' + (defaultOpen ? '▾' : '▸') + '</span>' +
          '  </span>' +
          '</summary>' +
          '<div class="bb-checklist-body">' +
          agentChecklist.items.map(function (it) {
            var icon = it.status === 'done' ? '☑' : (it.status === 'in_progress' ? '◐' : (it.status === 'failed' ? '✖' : '☐'));
            return '<div class="bb-checklist-item ' + escHtml(it.status) + '"><span>' + icon + '</span><span>' + escHtml(it.text) + '</span></div>';
          }).join('') +
          '</div></details>';
      }
      if (currentTask) {
        var progress = currentTask.plan.length > 0 ? Math.round((currentTask.currentStep / currentTask.plan.length) * 100) : 0;
        slotHtml +=
          '<div style="background:var(--bb-card);border:1px solid var(--bb-line);border-radius:10px;padding:8px 12px;margin-top:6px">' +
          '  <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:600;color:var(--bb-accent)">' +
          '    <span>' + escHtml(t('taskGoal')) + ': ' + escHtml(currentTask.goal.slice(0, 60)) + '</span>' +
          '    <span>' + currentTask.currentStep + '/' + currentTask.plan.length + ' (' + progress + '%)</span>' +
          '  </div>' +
          '</div>';
      }
      slot.innerHTML = slotHtml;
      var clDet = slot.querySelector('#bbChecklistDetails');
      if (clDet) {
        clDet.addEventListener('toggle', function () {
          checklistExpanded = this.open;
        });
      }
    }
    refreshTaskSidebar(tabContent);
    bindActionButtons(tabContent);
    updateContextPane(tabContent);
    renderStatusBar(tabContent);
  }

  function renderStatusBar(tabContent) {
    var indicator = tabContent.querySelector('.bb-status-indicator');
    var stopBtn = tabContent.querySelector('#stopAllBtn');
    var autoBtn = tabContent.querySelector('#autoModeBtn');
    if (indicator) {
      indicator.className = 'bb-status-indicator ' + (isProcessing ? 'processing' : isAutonomousMode ? 'acting' : 'idle');
      var label = isProcessing ? t('aiThinking') : (isAutonomousMode ? t('autoModeOn') + ' (' + autoStepCount + '/' + maxAutoSteps + ')' : t('statusReady'));
      var icon = isProcessing ? ICONS.magic : (isAutonomousMode ? ICONS.auto : ICONS.check);
      indicator.innerHTML = icon + ' ' + escHtml(label);
    }
    if (stopBtn) {
      stopBtn.style.display = (isProcessing || isAutonomousMode) ? 'inline-flex' : 'none';
      stopBtn.onclick = function () { stopAllAgentWork(); };
    }
    var ctxPill = tabContent.querySelector('#bbCtxPill');
    if (ctxPill && bbMods.context && bbMods.transport) {
      var cStats = getContextStats();
      var lvl = cStats.percent >= compactionThreshold ? 'high' : (cStats.percent >= 60 ? 'warn' : 'ok');
      ctxPill.className = 'bb-ctx-pill ' + lvl;
      ctxPill.textContent = cStats.percent + '%' + (lastMetricsRate ? (' · ' + bbMods.transport.formatRate(lastMetricsRate)) : '');
      ctxPill.title = 'Context: ~' + bbMods.transport.formatTokenCount(cStats.effectiveTokens) + ' / ' + bbMods.transport.formatTokenCount(cStats.usable) + ' tokens (compact at ' + compactionThreshold + '%)';
    }
    var compactBtn = tabContent.querySelector('#bbCompactBtn');
    if (compactBtn) {
      compactBtn.disabled = isProcessing || isCompacting;
      compactBtn.onclick = function () {
        if (isProcessing || isCompacting) return;
        compactBtn.disabled = true;
        maybeCompactContext(tabContent, true).finally(function () {
          compactBtn.disabled = false;
        });
      };
    }
    var sendBtnRef = tabContent.querySelector('#sendBtn');
    if (sendBtnRef) {
      sendBtnRef.title = isProcessing ? t('queuedToast') : 'Send';
      sendBtnRef.disabled = false;
    }
    var existingQ = tabContent.querySelector('#bbQueueBadge');
    if (promptQueue.length > 0 && indicator) {
      if (!existingQ) {
        indicator.insertAdjacentHTML('afterend', '<span class="bb-queue-pill" id="bbQueueBadge"></span>');
        existingQ = tabContent.querySelector('#bbQueueBadge');
      }
      if (existingQ) existingQ.textContent = t('queuedBadge', promptQueue.length);
    } else if (existingQ) {
      existingQ.remove();
    }
    if (autoBtn) {
      autoBtn.style.display = (isProcessing || isAutonomousMode) ? 'none' : 'inline-flex';
      autoBtn.onclick = function () {
        var inp = tabContent.querySelector('#chatInput');
        var txt = inp ? inp.value.trim() : '';
        if (!txt) { alert('Vui lòng nhập mục tiêu tác vụ vào ô chat trước.'); if (inp) inp.focus(); return; }
        if (confirm(t('confirmAutoMode'))) {
          inp.value = '';
          chatHistory.push({ role: 'user', content: txt });
          persistChatHistory();
          runAutonomousLoop(txt, tabContent);
        }
      };
    }
  }

  function renderSpritesTab(content) {
    var allSprites = getAllSpritesData();
    var list = allSprites.map(function (s) {
      var isSel = selectedSpriteNames.indexOf(s.name) !== -1 || selectedSpriteName === s.name;
      return '<div class="bb-sprite-card">' +
        '<div class="bb-sprite-info">' +
        '  <div class="bb-sprite-name">' + escHtml(s.name) + (s.isStage ? ' (Stage)' : '') + '</div>' +
        '  <div class="bb-sprite-meta">' +
        '    <span class="bb-sprite-badge">' + s.blockCount + ' blocks</span>' +
        '    <span class="bb-sprite-badge">' + s.variables.length + ' vars</span>' +
        '    <span class="bb-sprite-badge">' + s.lists.length + ' lists</span>' +
        '    <span class="bb-sprite-badge">' + s.costumes.length + ' costumes</span>' +
        '  </div>' +
        '</div>' +
        '<button class="bb-btn ' + (isSel ? '' : 'bb-btn-secondary') + '" data-sprite="' + escHtml(s.name) + '">' + (isSel ? 'Đã chọn' : 'Chọn') + '</button>' +
        '</div>';
    }).join('');
    if (!list) list = '<p style="color:var(--bb-mut);font-size:13px;text-align:center;padding:20px">' + escHtml(t('noSpritesFound')) + '</p>';

    content.innerHTML =
      '<div style="flex:1;overflow-y:auto;min-height:0">' + list + '</div>' +
      '<button class="bb-btn" id="scanBtn" style="margin-top:8px;width:100%">' + ICONS.scan + ' ' + escHtml(t('scanProjectBtn')) + '</button>';

    var selects = content.querySelectorAll('[data-sprite]');
    for (var i = 0; i < selects.length; i++) {
      selects[i].onclick = function () {
        var name = this.getAttribute('data-sprite');
        selectedSpriteName = name;
        if (selectedSpriteNames.indexOf(name) === -1) selectedSpriteNames.push(name);
        activeTab = 'chat';
        renderWindowContent();
      };
    }
    var scanBtn = content.querySelector('#scanBtn');
    if (scanBtn) {
      scanBtn.onclick = function () {
        var all = getAllSpritesData();
        chatHistory.push({ role: 'assistant', content: t('scanComplete', all.length) + '\n\n' + formatAllSpritesForAI(all) });
        persistChatHistory();
        activeTab = 'chat';
        renderWindowContent();
      };
    }
  }

  function renderLogsTab(content) {
    var filtered = agentLogs.filter(function (l) { return logFilter === 'all' || l.level === logFilter; }).slice().reverse();
    var rowsHtml = filtered.length ? filtered.map(function (l) {
      var timeStr = l.time ? l.time.replace('T', ' ').slice(0, 19) : '';
      return '<div class="bb-log-row ' + escHtml(l.level) + '">' +
        '<div style="display:flex;justify-content:space-between;font-weight:600">' +
        '  <span>[' + escHtml(l.action) + '] ' + (l.sprite !== '-' ? '@' + escHtml(l.sprite) : '') + '</span>' +
        '  <span style="color:var(--bb-mut);font-size:10.5px">' + escHtml(timeStr) + '</span>' +
        '</div>' +
        '<div>' + escHtml(l.summary) + '</div>' +
        (l.details ? '<div style="font-family:monospace;font-size:10.5px;color:var(--bb-mut);word-break:break-all">' + escHtml(l.details) + '</div>' : '') +
        '</div>';
    }).join('') : '<div style="color:var(--bb-mut);text-align:center;padding:24px;font-size:13px">Chưa có log nào được ghi lại.</div>';

    content.innerHTML =
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
      '  <select id="logFilterSelect" style="width:auto;min-width:130px">' +
      '    <option value="all"' + (logFilter === 'all' ? ' selected' : '') + '>Tất cả (' + agentLogs.length + ')</option>' +
      '    <option value="success"' + (logFilter === 'success' ? ' selected' : '') + '>Thành công</option>' +
      '    <option value="error"' + (logFilter === 'error' ? ' selected' : '') + '>Lỗi</option>' +
      '    <option value="warn"' + (logFilter === 'warn' ? ' selected' : '') + '>Cảnh báo</option>' +
      '  </select>' +
      '  <button class="bb-btn bb-btn-secondary" id="exportLogsJsonBtn">' + ICONS.download + ' ' + escHtml(t('exportLogs')) + '</button>' +
      '  <button class="bb-btn bb-btn-secondary" id="exportLogsTxtBtn">' + ICONS.download + ' ' + escHtml(t('exportLogsTxt')) + '</button>' +
      '  <button class="bb-btn bb-btn-secondary" id="exportChatBtn">' + ICONS.download + ' ' + escHtml(t('exportChat')) + '</button>' +
      '  <button class="bb-btn bb-btn-secondary" id="clearLogsBtn">' + ICONS.trash + ' ' + escHtml(t('clearLogs')) + '</button>' +
      '  <button class="bb-btn bb-btn-secondary" id="clearChatBtn">' + ICONS.trash + ' ' + escHtml(t('clearHistory')) + '</button>' +
      '</div>' +
      '<div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;min-height:0">' + rowsHtml + '</div>';

    var fs = content.querySelector('#logFilterSelect');
    if (fs) fs.onchange = function (e) { logFilter = e.target.value; renderLogsTab(content); };

    var ej = content.querySelector('#exportLogsJsonBtn');
    if (ej) ej.onclick = function () {
      var blob = new Blob([JSON.stringify(agentLogs, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'beabea-agent-logs.json'; a.click();
    };
    var et = content.querySelector('#exportLogsTxtBtn');
    if (et) et.onclick = function () {
      var txt = agentLogs.map(function (l) {
        return '[' + l.time + '] [' + l.level.toUpperCase() + '] [' + l.action + '] (@' + l.sprite + ') ' + l.summary + (l.details ? ' | ' + l.details : '');
      }).join('\n');
      var blob = new Blob([txt], { type: 'text/plain' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'beabea-agent-logs.txt'; a.click();
    };
    var ec = content.querySelector('#exportChatBtn');
    if (ec) ec.onclick = function () {
      var blob = new Blob([JSON.stringify(chatHistory, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'beabea-chat-history.json'; a.click();
    };
    var cl = content.querySelector('#clearLogsBtn');
    if (cl) cl.onclick = function () {
      if (confirm(t('confirmAction', 'xóa toàn bộ log?'))) {
        agentLogs = [];
        try { localStorage.removeItem('beabea_agent_logs'); } catch (e) {}
        renderWindowContent();
      }
    };
    var cc = content.querySelector('#clearChatBtn');
    if (cc) cc.onclick = function () {
      if (confirm(t('confirmAction', 'xóa toàn bộ lịch sử chat?'))) {
        chatHistory = [];
        persistChatHistory();
        renderWindowContent();
      }
    };
  }

  function renderCheckpointsTab(content) {
    var totalBytes = checkpoints.reduce(function (sum, c) { return sum + (c.sizeBytes || 0); }, 0);
    var rowsHtml = checkpoints.length ? checkpoints.slice().reverse().map(function (c) {
      var timeStr = new Date(c.timestamp).toLocaleTimeString();
      return '<div class="bb-checkpoint-row">' +
        '<div style="min-width:0;flex:1">' +
        '  <div style="font-weight:600;word-break:break-word">' + escHtml(c.label) + '</div>' +
        '  <div style="font-size:11px;color:var(--bb-mut);margin-top:2px">' + escHtml(timeStr) + ' • ' + escHtml(c.mode || '-') + ' • ' + escHtml(c.kind.toUpperCase()) + ' • ' + escHtml(formatCheckpointBytes(c.sizeBytes)) + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-shrink:0">' +
        '  <button class="bb-btn bb-btn-secondary bb-cp-revert" data-cp-id="' + escHtml(c.id) + '" style="padding:5px 10px;font-size:11.5px">' + escHtml(t('cpRevert')) + '</button>' +
        '  <button class="bb-btn bb-btn-secondary bb-cp-delete" data-cp-id="' + escHtml(c.id) + '" style="padding:5px 10px;font-size:11.5px">' + escHtml(t('cpDelete')) + '</button>' +
        '</div>' +
        '</div>';
    }).join('') : '<div style="color:var(--bb-mut);text-align:center;padding:24px;font-size:13px">' + escHtml(t('cpEmpty')) + '</div>';

    content.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
      '  <div style="font-size:11.5px;color:var(--bb-mut)">' + escHtml(t('cpNote', MAX_CHECKPOINTS, formatCheckpointBytes(totalBytes))) + '</div>' +
      '  <button class="bb-btn" id="createCheckpointBtn">' + ICONS.plus + ' ' + escHtml(t('cpCreateBtn')) + '</button>' +
      '</div>' +
      '<div style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:8px;min-height:0">' + rowsHtml + '</div>';

    var createBtn = content.querySelector('#createCheckpointBtn');
    if (createBtn) {
      createBtn.onclick = function () {
        var btn = this;
        btn.disabled = true;
        createCheckpoint('Manual checkpoint').finally(function () {
          btn.disabled = false;
        });
      };
    }
    var revertBtns = content.querySelectorAll('.bb-cp-revert');
    for (var i = 0; i < revertBtns.length; i++) {
      revertBtns[i].onclick = function () {
        var id = this.getAttribute('data-cp-id');
        revertToCheckpoint(id);
      };
    }
    var deleteBtns = content.querySelectorAll('.bb-cp-delete');
    for (var j = 0; j < deleteBtns.length; j++) {
      deleteBtns[j].onclick = function () {
        var id = this.getAttribute('data-cp-id');
        deleteCheckpoint(id);
      };
    }
  }

  function renderSettingsTab(content) {
    var provList = Object.keys(PROVIDERS).map(function (k) { return PROVIDERS[k]; });
    var prov = PROVIDERS[currentProvider] || PROVIDERS.pollinations;
    var provHtml = provList.map(function (p) {
      var label = p.id === 'custom' ? ('Custom: ' + customProviderName) : p.name;
      if (p.id === 'ondevice') {
        label += onDeviceStatus.supported ? ' ✓' : ' (Chưa khả dụng)';
      }
      return '<option value="' + p.id + '"' + (currentProvider === p.id ? ' selected' : '') + '>' + escHtml(label) + '</option>';
    }).join('');

    var models = prov.models || [];
    var discovered = providerDiscoveredModels[prov.id];
    var discoveredModels = (discovered && discovered.models && discovered.models.length) ? discovered.models : models;
    if (hideTrainingModels && (prov.id === 'kilogateway' || prov.id === 'kilogateway_apikey')) {
      discoveredModels = discoveredModels.filter(function (m) {
        return !(m && (m.mayTrainOnYourPrompts === true || m.may_train_on_your_prompts === true));
      });
    }
    var selectedModel = providerModels[prov.id] || (discoveredModels.length ? String(discoveredModels[0].id || discoveredModels[0]) : (models.length ? models[0] : ''));
    function buildModelOptionsHTML(list, curVal) {
      if (!list || !list.length) return '<option value="custom">Custom Model ID</option>';
      function optionTag(m) {
        var mid = String(m.id || m);
        var isFree = !!(m.isFree || m.is_free || mid.toLowerCase().indexOf('free') !== -1);
        var visCap = getModelVisionCapability(prov.id, mid);
        var visMark = visCap.supported ? '👁 ' : (visCap.source === 'server' || visCap.source === 'learned_failure' || visCap.source === 'heuristic' ? '📝 ' : '');
        var failMark = failedModelsMap[prov.id + ':' + mid] ? '⚠ ' : '';
        var ctxTag = '';
        if (bbMods.context && bbMods.context.getModelContextLimit && bbMods.transport && bbMods.transport.formatTokenCount) {
          var lim = bbMods.context.getModelContextLimit(prov.id, mid, typeof m === 'object' ? m : null);
          ctxTag = ' [' + bbMods.transport.formatTokenCount(lim.context) + ']';
        }
        var label = failMark + visMark + mid + ctxTag + (isFree ? ' ' + t('freeBadge') : '');
        return '<option value="' + escHtml(mid) + '"' + (curVal === mid ? ' selected' : '') + '>' + escHtml(label) + '</option>';
      }
      if (prov.id === 'kilogateway' || prov.id === 'kilogateway_apikey') {
        var freeList = [];
        var otherList = [];
        list.forEach(function (m) {
          var mid = String(m.id || m).toLowerCase();
          if (mid.indexOf('free') !== -1 || m.isFree || m.is_free) freeList.push(m);
          else otherList.push(m);
        });
        var grouped = '';
        if (freeList.length) {
          grouped += '<optgroup label="🆓 Free (' + freeList.length + ')">' + freeList.map(optionTag).join('') + '</optgroup>';
        }
        if (otherList.length) {
          grouped += '<optgroup label="Other Models (' + otherList.length + ')">' + otherList.map(optionTag).join('') + '</optgroup>';
        }
        return grouped || list.map(optionTag).join('');
      }
      return list.map(optionTag).join('');
    }
    var modelHtml = buildModelOptionsHTML(discoveredModels, selectedModel);
    var activeVisModelId = getActiveModel(prov.id);
    var activeVisCap = getModelVisionCapability(prov.id, activeVisModelId);
    var activeVisOv = providerVisionOverrides[modelCapKey(prov.id, activeVisModelId)] || 'auto';
    var activeVisText = activeVisCap.supported ? t('visionSupported') : (activeVisCap.source === 'unknown' ? t('visionUnknown') : t('visionUnsupported'));

    var currentKey = getProviderKey(prov.id);
    var currentEp = providerEndpoints[prov.id] || '';
    var customModelVal = providerCustomModels[prov.id] || '';

    content.innerHTML =
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      '  <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('theme')) + '</label>' +
      '    <select id="themeSelect"><option value="dark"' + (currentTheme === 'dark' ? ' selected' : '') + '>' + escHtml(t('darkTheme')) + '</option><option value="light"' + (currentTheme === 'light' ? ' selected' : '') + '>' + escHtml(t('lightTheme')) + '</option></select></div>' +
      '  <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('aiProvider')) + '</label>' +
      '    <select id="provSelect">' + provHtml + '</select></div>' +
      '  <div><label style="font-size:12px;font-weight:600;display:flex;justify-content:space-between;align-items:center;margin-bottom:5px"><span>' + escHtml(t('aiModel')) + '</span><span id="modelMatchCount" style="font-weight:400;font-size:11px;color:var(--bb-mut)">' + discoveredModels.length + '</span></label>' +
      '    <input id="modelSearchInput" type="search" placeholder="' + escHtml(t('searchModelsPlaceholder')) + '" style="margin-bottom:6px;padding:6px 10px;font-size:12px" autocomplete="off">' +
      '    <select id="modelSelect"' + (!discoveredModels.length ? ' disabled' : '') + '>' + modelHtml + '</select></div>' +
      (prov.id !== 'ondevice'
        ? '  <div><button class="bb-btn bb-btn-secondary" id="refreshModelsBtn" style="margin-top:22px;font-size:11.5px;padding:6px 10px">' + escHtml(t('refreshModels')) + '</button><div id="refreshModelsStatus" style="font-size:11px;color:var(--bb-mut);margin-top:4px">' + escHtml((function () { var d = providerDiscoveredModels[prov.id]; if (!d) return 'Tải từ server...'; if (d.error) return 'Lỗi: ' + d.error; if (d.models && d.models.length) return 'Đã tải ' + d.models.length + ' models từ server.'; return ''; })()) + '</div></div>'
        : '') +
      '  <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">Max Auto Steps</label>' +
      '    <input id="maxAutoStepsInput" type="number" min="1" max="50" value="' + maxAutoSteps + '"></div>' +
      '  <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('compactThresholdLabel')) + '</label>' +
      '    <input id="compactThresholdInput" type="number" min="40" max="95" value="' + compactionThreshold + '"></div>' +
      '  <div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('toolModeLabel')) + '</label>' +
      '    <select id="toolModeSelect">' +
      '      <option value="auto"' + (toolMode === 'auto' ? ' selected' : '') + '>' + escHtml(t('toolModeAuto')) + '</option>' +
      '      <option value="native"' + (toolMode === 'native' ? ' selected' : '') + '>' + escHtml(t('toolModeNative')) + '</option>' +
      '      <option value="xml"' + (toolMode === 'xml' ? ' selected' : '') + '>' + escHtml(t('toolModeXml')) + '</option>' +
      '    </select></div>' +
      '</div>' +
      (prov.id === 'custom'
        ? '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('customProviderName')) + '</label>' +
          '  <input id="customNameInput" type="text" value="' + escHtml(customProviderName) + '" placeholder="My Custom AI"></div>'
        : '') +
      (prov.id === 'ondevice'
        ? '<div style="padding:10px;border-radius:8px;background:var(--bb-card);border:1px solid var(--bb-line);font-size:12px">' +
          '  <div style="font-weight:600;margin-bottom:4px">' + escHtml(t('onDeviceStatusLabel')) + '</div>' +
          '  <div id="onDeviceStatusText" style="color:' + (onDeviceStatus.availability === 'available' ? '#22c55e' : 'var(--bb-mut)') + ';margin-bottom:8px">' + escHtml(onDeviceStatus.detail || t('onDeviceChecking')) + '</div>' +
          '  <button class="bb-btn bb-btn-secondary" id="checkOnDeviceBtn" style="font-size:11.5px;padding:5px 10px">' + escHtml(t('onDeviceCheckBtn')) + '</button>' +
          '</div>'
        : (prov.isOAuth
            ? '<div style="padding:12px;border-radius:12px;background:var(--bb-card);border:1px solid var(--bb-line);display:flex;flex-direction:column;gap:8px">' +
              (currentKey
                ? '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span style="font-size:12.5px;color:#22c55e;font-weight:600">✓ ' + escHtml(t('kiloSignedInAs', kiloUserEmail || 'Kilo User')) + '</span><button class="bb-btn bb-btn-secondary" id="kiloSignOutBtn" style="padding:5px 10px;font-size:11.5px">' + escHtml(t('kiloSignOut')) + '</button></div>'
                : '<button class="bb-btn" id="kiloSettingsLoginBtn" style="width:100%;padding:9px 12px">' + escHtml(t('kiloLoginBtn')) + '</button><div id="kiloSettingsLoginArea" style="font-size:12px;color:var(--bb-mut)"></div>') +
              '</div>'
            : '') +
          '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('customModelPlaceholder')) + '</label>' +
          '  <input id="customModelInput" type="text" value="' + escHtml(customModelVal) + '" placeholder="' + escHtml(models[0] || 'gpt-4o-mini / llama3.2 / ...') + '"></div>' +
          '<div style="position:relative"><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(prov.isOAuth ? t('oauthTokenLabel') : (prov.requiresKey ? t('apiKey', prov.name) : t('apiKeyOptional'))) + '</label>' +
          '  <input id="apiKeyInput" type="password" value="' + escHtml(currentKey) + '" placeholder="' + escHtml(prov.isOAuth ? t('oauthTokenPlaceholder') : (prov.requiresKey ? t('keyRequiredPlaceholder') : t('keyOptionalPlaceholder'))) + '" style="padding-right:38px">' +
          '  <button class="bb-icon-btn bb-key-toggle" id="toggleKeyBtn" type="button" title="' + escHtml(t('toggleKey')) + '">👁</button></div>' +
          '<div><label style="font-size:12px;font-weight:600;display:block;margin-bottom:5px">' + escHtml(t('customEndpoint', prov.name)) + '</label>' +
          '  <input id="endpointInput" type="text" value="' + escHtml(currentEp) + '" placeholder="' + escHtml(prov.endpoint || 'https://api.example.com/v1/chat/completions') + '"></div>') +
      '<div style="display:flex;flex-direction:column;gap:8px;padding:10px;background:var(--bb-card);border-radius:8px;border:1px solid var(--bb-line)">' +
      (prov.id !== 'ondevice'
        ? '  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '    <label style="font-size:12.5px;font-weight:500">' + escHtml(t('visionLabel')) + ' <span style="font-size:11px;color:' + (activeVisCap.supported ? '#22c55e' : 'var(--bb-mut)') + '">(' + escHtml(activeVisText) + ' • ' + escHtml(activeVisCap.source) + ')</span></label>' +
          '    <select id="visionOverrideSelect" style="width:auto;min-width:170px;padding:5px 8px;font-size:12px">' +
          '      <option value="auto"' + (activeVisOv === 'auto' ? ' selected' : '') + '>' + escHtml(t('visionAuto')) + '</option>' +
          '      <option value="on"' + (activeVisOv === 'on' ? ' selected' : '') + '>' + escHtml(t('visionOn')) + '</option>' +
          '      <option value="off"' + (activeVisOv === 'off' ? ' selected' : '') + '>' + escHtml(t('visionOff')) + '</option>' +
          '    </select>' +
          '  </div>'
        : '') +
      '  <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer"><input id="autoTranslateEnChk" type="checkbox" style="width:auto"' + (autoTranslateToEn ? ' checked' : '') + '> ' + escHtml(t('autoTranslateEnLabel')) + '</label>' +
      '  <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer"><input id="autoConfirmChk" type="checkbox" style="width:auto"' + (autoConfirmActions ? ' checked' : '') + '> ' + escHtml(t('autoConfirmActions')) + '</label>' +
      '  <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer"><input id="askDestructiveChk" type="checkbox" style="width:auto"' + (askDestructiveActions ? ' checked' : '') + '> ' + escHtml(t('askDestructiveLabel')) + '</label>' +
      '  <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer"><input id="askMcpChk" type="checkbox" style="width:auto"' + (askMcpActions ? ' checked' : '') + '> ' + escHtml(t('askMcpLabel')) + '</label>' +
      '  <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer"><input id="hideTrainChk" type="checkbox" style="width:auto"' + (hideTrainingModels ? ' checked' : '') + '> ' + escHtml(t('hideTrainingModelsLabel')) + '</label>' +
      '  <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer"><input id="autoMinChk" type="checkbox" style="width:auto"' + (autoMinimizeOnRun ? ' checked' : '') + '> ' + escHtml(t('autoMinimizeLabel')) + '</label>' +
      '  <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer"><input id="effectsChk" type="checkbox" style="width:auto"' + (enableHighlightEffects ? ' checked' : '') + '> ' + escHtml(t('highlightEffectsLabel')) + '</label>' +
      '</div>' +
      '<div style="display:flex;gap:8px">' +
      '  <button class="bb-btn bb-btn-secondary" id="testConnBtn" style="flex:1">' + escHtml(t('testConnection')) + '</button>' +
      '  <button class="bb-btn" id="saveSettings" style="flex:1">' + escHtml(t('settingsSaved')) + '</button>' +
      '</div>' +
      '<div style="padding:10px;background:var(--bb-card);border-radius:8px;border:1px solid var(--bb-line);display:flex;flex-direction:column;gap:8px">' +
      '  <div style="font-size:12.5px;font-weight:600;color:var(--bb-accent)">MCP Servers (HTTP/SSE)</div>' +
      '  <div style="font-size:11px;color:var(--bb-mut)">Lưu ý: Máy chủ MCP stdio cục bộ không thể chạy trực tiếp trong trình duyệt (chỉ hỗ trợ HTTP/SSE có bật CORS hoặc local proxy).</div>' +
      '  <div id="mcpServerList">' +
      (mcpServers.length ? ('<table class="bb-mcp-table"><thead><tr><th>Bật</th><th>ID / Tên</th><th>URL</th><th>Tools</th><th>Hành động</th></tr></thead><tbody>' +
        mcpServers.map(function (s, idx) {
          return '<tr>' +
            '<td><input type="checkbox" class="bb-mcp-toggle" data-mcp-idx="' + idx + '"' + (s.enabled ? ' checked' : '') + ' style="width:auto"></td>' +
            '<td><b>' + escHtml(s.name || s.id) + '</b><br><span style="font-family:monospace;font-size:10px;color:var(--bb-mut)">' + escHtml(s.id) + '</span></td>' +
            '<td style="font-family:monospace;font-size:10.5px;word-break:break-all">' + escHtml(s.url) + '</td>' +
            '<td>' + (Array.isArray(s.tools) ? s.tools.length : 0) + '</td>' +
            '<td style="white-space:nowrap"><button class="bb-btn bb-btn-secondary bb-mcp-test" data-mcp-idx="' + idx + '" style="padding:4px 8px;font-size:10.5px">Test & Load Tools</button> <button class="bb-btn bb-btn-secondary bb-mcp-del" data-mcp-idx="' + idx + '" style="padding:4px 8px;font-size:10.5px">Xóa</button></td>' +
            '</tr>' +
            '<tr id="mcpStatusRow-' + idx + '" style="display:none"><td colspan="5" style="font-size:11px;color:var(--bb-mut);padding:4px 6px"></td></tr>';
        }).join('') +
      '</tbody></table>') : '<div style="font-size:11.5px;color:var(--bb-mut)">Chưa có MCP server nào.</div>') +
      '  </div>' +
      '  <div style="display:grid;grid-template-columns:1fr 1.5fr 1fr auto;gap:6px;align-items:center">' +
      '    <input id="mcpNewName" type="text" placeholder="Tên (vd: my-mcp)">' +
      '    <input id="mcpNewUrl" type="text" placeholder="http://localhost:3001/mcp">' +
      '    <input id="mcpNewToken" type="password" placeholder="Bearer token (tùy chọn)">' +
      '    <button class="bb-btn" id="mcpAddBtn" style="padding:7px 12px;font-size:11.5px">Thêm</button>' +
      '  </div>' +
      '</div>';

    content.querySelector('#themeSelect').onchange = function (e) {
      currentTheme = e.target.value; safeSet('beabea_theme', currentTheme);
      beabeaWindow.element.classList.remove('theme-dark', 'theme-light');
      beabeaWindow.element.classList.add('theme-' + currentTheme);
    };
    content.querySelector('#provSelect').onchange = function (e) {
      currentProvider = e.target.value; safeSet('beabea_provider', currentProvider);
      var p = PROVIDERS[currentProvider];
      if (p && p.models.length) { currentModel = p.models[0]; safeSet('beabea_model', currentModel); }
      renderWindowContent();
    };
    var refreshBtn = content.querySelector('#refreshModelsBtn');
    if (refreshBtn) {
      refreshBtn.onclick = function () {
        var btn = this;
        var statusEl = content.querySelector('#refreshModelsStatus');
        btn.disabled = true;
        if (statusEl) statusEl.textContent = 'Đang tải models từ server...';
        fetchModelsForProvider(currentProvider, false)
          .then(function (models) {
            if (statusEl) statusEl.textContent = 'Đã tải ' + models.length + ' models từ server.';
            renderWindowContent();
          }).catch(function (err) {
            if (statusEl) statusEl.textContent = 'Lỗi: ' + (err && err.message ? err.message : 'Không tải được models');
          }).finally(function () {
            btn.disabled = false;
          });
      };
    }
    (function () {
      var pObj = PROVIDERS[currentProvider];
      if (!pObj || pObj.format === 'ondevice') return;
      if (pObj.requiresKey && !getProviderKey(currentProvider)) return;
      var cached = providerDiscoveredModels[currentProvider];
      var isStale = !cached || !cached.fetchedAt || (Date.now() - cached.fetchedAt > 3600000) || (!cached.models || !cached.models.length);
      if (isStale && getProviderModelsEndpoint(currentProvider)) {
        var stEl = content.querySelector('#refreshModelsStatus');
        if (stEl) stEl.textContent = 'Đang tải models từ server...';
        fetchModelsForProvider(currentProvider, true).then(function () {
          if (beabeaWindow && activeTab === 'settings') renderWindowContent();
        }).catch(function () {});
      }
    })();
    var modelSearchInp = content.querySelector('#modelSearchInput');
    if (modelSearchInp) {
      modelSearchInp.oninput = function () {
        var q = String(this.value || '').trim().toLowerCase();
        var sel = content.querySelector('#modelSelect');
        var cnt = content.querySelector('#modelMatchCount');
        if (!sel) return;
        var curVal = sel.value || selectedModel;
        var filtered = discoveredModels.filter(function (m) {
          var mid = String(m.id || m).toLowerCase();
          return !q || mid.indexOf(q) !== -1;
        });
        if (cnt) cnt.textContent = q ? (filtered.length + '/' + discoveredModels.length) : String(discoveredModels.length);
        if (!filtered.length) {
          sel.innerHTML = '<option value="" disabled selected>' + escHtml(t('noMatchingModels')) + '</option>';
          sel.disabled = true;
          return;
        }
        sel.disabled = false;
        sel.innerHTML = buildModelOptionsHTML(filtered, curVal);
      };
    }
    content.querySelector('#modelSelect').onchange = function (e) {
      var val = e.target.value;
      providerModels[currentProvider] = val;
      safeSet('beabea_provider_models', JSON.stringify(providerModels));
      currentModel = val;
      renderWindowContent();
    };
    content.querySelector('#maxAutoStepsInput').onchange = function (e) {
      var v = parseInt(e.target.value, 10);
      if (!isNaN(v) && v >= 1 && v <= 50) { maxAutoSteps = v; safeSet('beabea_max_auto_steps', String(v)); }
    };
    var customNameInp = content.querySelector('#customNameInput');
    if (customNameInp) {
      customNameInp.onchange = function (e) {
        customProviderName = e.target.value.trim() || 'My Custom AI';
        safeSet('beabea_custom_provider_name', customProviderName);
      };
    }
    var cmInp = content.querySelector('#customModelInput');
    if (cmInp) {
      cmInp.onchange = function (e) {
        providerCustomModels[prov.id] = e.target.value.trim();
        safeSet('beabea_custom_models', JSON.stringify(providerCustomModels));
        renderWindowContent();
      };
    }
    var kiloSettingsLoginBtn = content.querySelector('#kiloSettingsLoginBtn');
    if (kiloSettingsLoginBtn) {
      kiloSettingsLoginBtn.onclick = function () {
        var area = content.querySelector('#kiloSettingsLoginArea');
        kiloSettingsLoginBtn.disabled = true;
        startKiloDeviceAuthFlow({
          onStatus: function (msg) {
            if (area) area.textContent = msg;
          },
          onCode: function (info) {
            if (area) {
              area.innerHTML =
                '<div style="padding:10px;border-radius:10px;background:var(--bb-head);border:1px solid var(--bb-line);text-align:center">' +
                '  <div style="margin-bottom:6px">' + escHtml(t('kiloLoginInstruction')) + '</div>' +
                '  <div style="font-family:monospace;font-size:18px;font-weight:700;letter-spacing:2px;color:var(--bb-accent);margin-bottom:6px">' + escHtml(info.code) + '</div>' +
                '  <a href="' + escHtml(info.verificationUrl) + '" target="_blank" rel="noopener noreferrer" class="bb-btn" style="text-decoration:none;display:inline-flex">' + escHtml(t('kiloLoginOpenLink')) + '</a>' +
                '</div>';
            }
            try { var _pw = 520, _ph = 680, _pl = Math.max(0, Math.round(window.screenX + (window.outerWidth - _pw) / 2)), _pt = Math.max(0, Math.round(window.screenY + (window.outerHeight - _ph) / 2)); window.open(info.verificationUrl, 'kilo_oauth_popup', 'width=' + _pw + ',height=' + _ph + ',left=' + _pl + ',top=' + _pt + ',menubar=no,toolbar=no,location=yes,status=no'); } catch (e) {}
          },
          onSuccess: function (res) {
            showActionToast('✅ Kilo Code', t('kiloLoginSuccess', res.email), 'success');
            renderWindowContent();
          },
          onError: function (msg) {
            kiloSettingsLoginBtn.disabled = false;
            if (area) area.innerHTML = '<span style="color:#ef4444">' + escHtml(msg) + '</span>';
          }
        });
      };
    }
    var kiloSignOutBtn = content.querySelector('#kiloSignOutBtn');
    if (kiloSignOutBtn) {
      kiloSignOutBtn.onclick = function () {
        stopKiloDeviceAuthPolling();
        setProviderKey('kilogateway', '');
        kiloUserEmail = '';
        safeSet('beabea_kilo_user_email', '');
        renderWindowContent();
      };
    }
    var keyInp = content.querySelector('#apiKeyInput');
    if (keyInp) keyInp.onchange = function (e) { setProviderKey(prov.id, e.target.value); };
    var toggleKeyBtn = content.querySelector('#toggleKeyBtn');
    if (toggleKeyBtn) {
      var keyShown = false;
      toggleKeyBtn.onclick = function () {
        keyShown = !keyShown;
        keyInp.type = keyShown ? 'text' : 'password';
        toggleKeyBtn.textContent = keyShown ? '🙈' : '👁';
      };
    }
    var epInp = content.querySelector('#endpointInput');
    if (epInp) epInp.onchange = function (e) { setProviderEndpoint(prov.id, e.target.value); };
    var chkOnDev = content.querySelector('#checkOnDeviceBtn');
    if (chkOnDev) {
      chkOnDev.onclick = function () {
        var btn = this;
        btn.disabled = true;
        refreshOnDeviceStatus().then(function (st) {
          if (st.availability === 'downloadable') {
            var detected = detectOnDeviceAPI();
            if (detected) {
              var stEl = content.querySelector('#onDeviceStatusText');
              if (stEl) stEl.textContent = t('onDeviceDownloading');
              return detected.api.create({
                monitor: function (m) {
                  if (m && m.addEventListener) {
                    m.addEventListener('downloadprogress', function (ev) {
                      var pct = ev && typeof ev.loaded === 'number' ? Math.round(ev.loaded * 100) : 0;
                      if (stEl) stEl.textContent = t('onDeviceDownloading') + ' (' + pct + '%)';
                    });
                  }
                }
              }).then(function (sess) {
                if (sess && typeof sess.destroy === 'function') sess.destroy();
                return refreshOnDeviceStatus();
              });
            }
          }
          return st;
        }).catch(function (err) {
          showActionToast('❌ On-Device AI', err && err.message ? err.message : t('onDeviceUnavailable'), 'error');
        }).finally(function () {
          btn.disabled = false;
          renderWindowContent();
        });
      };
    }
    var visSel = content.querySelector('#visionOverrideSelect');
    if (visSel) {
      visSel.onchange = function (e) {
        setModelVisionOverride(prov.id, getActiveModel(prov.id), e.target.value);
        renderWindowContent();
      };
    }
    var trChk = content.querySelector('#autoTranslateEnChk');
    if (trChk) {
      trChk.onchange = function (e) {
        autoTranslateToEn = e.target.checked;
        safeSet('beabea_auto_translate_en', String(autoTranslateToEn));
      };
    }
    content.querySelector('#autoConfirmChk').onchange = function (e) { autoConfirmActions = e.target.checked; safeSet('beabea_auto_confirm', String(autoConfirmActions)); };
    var adChk = content.querySelector('#askDestructiveChk');
    if (adChk) adChk.onchange = function (e) { askDestructiveActions = e.target.checked; safeSet('beabea_ask_destructive', String(askDestructiveActions)); };
    var amChk = content.querySelector('#askMcpChk');
    if (amChk) amChk.onchange = function (e) { askMcpActions = e.target.checked; safeSet('beabea_ask_mcp', String(askMcpActions)); };
    var htChk = content.querySelector('#hideTrainChk');
    if (htChk) htChk.onchange = function (e) { hideTrainingModels = e.target.checked; safeSet('beabea_hide_training_models', String(hideTrainingModels)); renderWindowContent(); };
    var tmSel = content.querySelector('#toolModeSelect');
    if (tmSel) tmSel.onchange = function (e) { toolMode = e.target.value; safeSet('beabea_tool_mode', toolMode); };
    content.querySelector('#autoMinChk').onchange = function (e) { autoMinimizeOnRun = e.target.checked; safeSet('beabea_auto_minimize', String(autoMinimizeOnRun)); };
    content.querySelector('#effectsChk').onchange = function (e) { enableHighlightEffects = e.target.checked; safeSet('beabea_effects', String(enableHighlightEffects)); };
    content.querySelector('#testConnBtn').onclick = function () {
      var btn = this;
      btn.disabled = true;
      btn.textContent = '...';
      callAIProvider([{ role: 'user', content: 'Reply with OK' }], null).then(function () {
        showActionToast('✅ ' + t('testSuccess'), prov.name + ' (' + getActiveModel(prov.id) + ')', 'success');
      }).catch(function (err) {
        showActionToast('❌ ' + t('testFailed', err.message), prov.name, 'error');
      }).finally(function () {
        btn.disabled = false;
        btn.textContent = t('testConnection');
      });
    };
    content.querySelector('#saveSettings').onclick = function () {
      var keyInp = content.querySelector('#apiKeyInput');
      var epInp = content.querySelector('#endpointInput');
      var cmInp = content.querySelector('#customModelInput');
      var cnInp = content.querySelector('#customNameInput');
      var msInp = content.querySelector('#maxAutoStepsInput');
      if (keyInp) setProviderKey(prov.id, keyInp.value);
      if (epInp) setProviderEndpoint(prov.id, epInp.value);
      if (cmInp) { providerCustomModels[prov.id] = cmInp.value.trim(); safeSet('beabea_custom_models', JSON.stringify(providerCustomModels)); }
      if (cnInp) { customProviderName = cnInp.value.trim() || 'My Custom AI'; safeSet('beabea_custom_provider_name', customProviderName); }
      if (msInp) {
        var v = parseInt(msInp.value, 10);
        if (!isNaN(v) && v >= 1 && v <= 50) { maxAutoSteps = v; safeSet('beabea_max_auto_steps', String(v)); }
      }
      var ctInp = content.querySelector('#compactThresholdInput');
      if (ctInp) {
        var cv = parseInt(ctInp.value, 10);
        if (!isNaN(cv) && cv >= 40 && cv <= 95) { compactionThreshold = cv; safeSet('beabea_compact_threshold', String(cv)); }
      }
      showActionToast('✅ ' + t('settingsSaved'), prov.name, 'success');
    };

    var mcpAddBtn = content.querySelector('#mcpAddBtn');
    if (mcpAddBtn) {
      mcpAddBtn.onclick = function () {
        var nameVal = (content.querySelector('#mcpNewName').value || '').trim();
        var urlVal = (content.querySelector('#mcpNewUrl').value || '').trim();
        var tokenVal = (content.querySelector('#mcpNewToken').value || '').trim();
        if (!urlVal) { showActionToast('⚠️ Thiếu URL MCP', 'Vui lòng nhập HTTP/SSE URL', 'error'); return; }
        var baseId = sanitizeMcpServerId(nameVal || urlVal.replace(/^https?:\/\//i, '').split('/')[0]);
        var uniqueId = baseId;
        var suffix = 2;
        while (mcpServers.some(function (s) { return s.id === uniqueId; })) { uniqueId = baseId + '-' + (suffix++); }
        mcpServers.push({ id: uniqueId, name: nameVal || uniqueId, url: urlVal, token: tokenVal, enabled: true, tools: [] });
        persistMcpServers();
        renderWindowContent();
      };
    }
    var mcpToggles = content.querySelectorAll('.bb-mcp-toggle');
    for (var mt = 0; mt < mcpToggles.length; mt++) {
      mcpToggles[mt].onchange = function () {
        var idx = parseInt(this.getAttribute('data-mcp-idx'), 10);
        if (mcpServers[idx]) { mcpServers[idx].enabled = this.checked; persistMcpServers(); }
      };
    }
    var mcpDels = content.querySelectorAll('.bb-mcp-del');
    for (var md = 0; md < mcpDels.length; md++) {
      mcpDels[md].onclick = function () {
        var idx = parseInt(this.getAttribute('data-mcp-idx'), 10);
        if (mcpServers[idx]) {
          delete mcpSessions[mcpServers[idx].id];
          mcpServers.splice(idx, 1);
          persistMcpServers();
          renderWindowContent();
        }
      };
    }
    var mcpTests = content.querySelectorAll('.bb-mcp-test');
    for (var ms = 0; ms < mcpTests.length; ms++) {
      mcpTests[ms].onclick = function () {
        var btn = this;
        var idx = parseInt(btn.getAttribute('data-mcp-idx'), 10);
        var srv = mcpServers[idx];
        if (!srv) return;
        var statusRow = content.querySelector('#mcpStatusRow-' + idx);
        var statusCell = statusRow ? statusRow.querySelector('td') : null;
        if (statusRow) statusRow.style.display = '';
        if (statusCell) { statusCell.style.color = 'var(--bb-mut)'; statusCell.textContent = 'Đang kết nối & tải tools...'; }
        btn.disabled = true;
        testAndLoadMcpServer(srv).then(function (tools) {
          addAgentLog('success', 'mcp_load', srv.id, 'Loaded ' + tools.length + ' MCP tool(s)');
          renderWindowContent();
        }).catch(function (err) {
          var msg = err && err.message ? err.message : String(err);
          addAgentLog('error', 'mcp_load', srv.id, msg);
          if (statusCell) { statusCell.style.color = '#ef4444'; statusCell.textContent = 'Lỗi: ' + msg; }
        }).finally(function () {
          btn.disabled = false;
        });
      };
    }
  }
  function BeaBeaCodingAgentPalette() {
    this.openStudio = function () { createBeaBeaWindow(); };
  }

  BeaBeaCodingAgentPalette.prototype.getInfo = function () {
    return {
      id: 'beabeaCodingAgent',
      name: 'BeaBea Coding Agent',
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
    Scratch.extensions.register(new BeaBeaCodingAgentPalette());
  } catch (err) {
    console.warn('BeaBea Coding Agent register fail:', err);
  }
})(Scratch);
