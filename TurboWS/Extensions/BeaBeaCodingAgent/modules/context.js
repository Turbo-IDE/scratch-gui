(function (root, factory) {
  var mod = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = mod;
  }
  if (root) {
    root.__BeaBeaModules = root.__BeaBeaModules || {};
    root.__BeaBeaModules.context = mod;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';

  var TOKEN_FACTOR = 1.3;
  var MEDIA_PLACEHOLDER = '[encoded media]';
  var DEFAULT_THRESHOLD_PERCENT = 80;
  var DEFAULT_OUTPUT_MAX_CHARS = 2400;
  var DEFAULT_OUTPUT_MAX_LINES = 80;
  var MAX_STORED_OUTPUTS = 20;
  var MAX_STORED_OUTPUT_BYTES = 2 * 1024 * 1024;
  var MIN_PRESERVE_RECENT_MESSAGES = 6;
  var COMPACTION_PRESERVE_RECENT_TOKENS = 6000;

  var MODEL_CONTEXT_LIMITS = [
    { pattern: /gemini-2\.5|gemini-2\.0|gemini-1\.5/i, context: 1000000, output: 8192 },
    { pattern: /claude/i, context: 200000, output: 8192 },
    { pattern: /gpt-5|gpt-4\.1/i, context: 200000, output: 8192 },
    { pattern: /gpt-4o|o1|o3/i, context: 128000, output: 8192 },
    { pattern: /deepseek/i, context: 64000, output: 4096 },
    { pattern: /grok/i, context: 128000, output: 8192 },
    { pattern: /mistral|codestral/i, context: 128000, output: 4096 },
    { pattern: /llama-3\.3|llama-3\.1|mixtral/i, context: 64000, output: 4096 },
    { pattern: /qwen2\.5|ollama|local-model/i, context: 32000, output: 4096 },
    { pattern: /gemini-nano/i, context: 6000, output: 1024 }
  ];

  var COMPACTION_SYSTEM_PROMPT = [
    'You are a context summarization agent. You are given a conversation between a user and a Scratch/TurboWarp coding agent (BeaBea).',
    'Your goal is to produce a structured summary so the coding agent can continue seamlessly without losing progress.',
    'Always follow the exact Markdown structure requested. Keep every section, preserve exact sprite names, variable/list names, broadcast names, block IDs, and error strings.',
    'Prefer terse bullets over prose paragraphs. Do not continue the conversation or answer questions inside the summary. Respond in the same language as the conversation (or English if technical).'
  ].join('\n');

  var SUMMARY_TEMPLATE = [
    'Output exactly the Markdown structure shown inside <template> and keep the section order unchanged. Do not include the <template> tags in your response.',
    '<template>',
    '## Objective',
    '- [one or two brief sentences describing what the user is trying to accomplish]',
    '',
    '## Important Details',
    '- [constraints/preferences, design decisions and why, variable/list scopes, coordinate rules, or "(none)"]',
    '',
    '## Work State',
    '### Completed',
    '- [finished work, verified facts, created sprites/vars/scripts; otherwise "(none)"]',
    '',
    '### Active',
    '- [current work, partial edits, or ongoing debugging; otherwise "(none)"]',
    '',
    '### Blocked',
    '- [blockers, failing tests, or unresolved errors; otherwise "(none)"]',
    '',
    '## Next Move',
    '1. [immediate concrete next action, or "(none)"]',
    '2. [following action if known, or "(none)"]',
    '',
    '## Relevant Sprites & Scripts',
    '- [Sprite name / block_id / costume / broadcast: why it matters, or "(none)"]',
    '</template>',
    '',
    'Rules:',
    '- Keep every section, even when empty.',
    '- Use terse bullets, not paragraphs.',
    '- Preserve exact sprite names, variable/list names, block IDs, error codes, and URLs.',
    '- Do not mention the summary process or that context was compacted.'
  ].join('\n');

  var SUMMARY_UPDATE_INSTRUCTIONS = [
    'The <prior-summary> summarizes everything that happened before the <conversation>. Construct a new summary that combines both. The <prior-summary> is discarded after this: anything you do not carry forward is lost.',
    '- Carry forward objectives, constraints, decisions, and exact identifiers from <prior-summary>. Drop only what is finished and no longer needed.',
    '- Where <prior-summary> and <conversation> conflict, the newer <conversation> wins.',
    '- Move completed work from Active to Completed and update Next Move.'
  ].join('\n');

  function getModelContextLimit(providerId, modelId, discoveredMeta) {
    if (discoveredMeta && discoveredMeta.contextLength && discoveredMeta.contextLength > 0) {
      return { context: Number(discoveredMeta.contextLength), output: Number(discoveredMeta.maxOutputTokens || 4096) };
    }
    if (providerId === 'ondevice') return { context: 6000, output: 1024 };
    if (providerId === 'pollinations') return { context: 32000, output: 4096 };
    var id = String(modelId || '');
    for (var i = 0; i < MODEL_CONTEXT_LIMITS.length; i++) {
      if (MODEL_CONTEXT_LIMITS[i].pattern.test(id)) {
        return { context: MODEL_CONTEXT_LIMITS[i].context, output: MODEL_CONTEXT_LIMITS[i].output };
      }
    }
    return { context: 64000, output: 4096 };
  }

  function rawEstimateChars(text) {
    if (!text) return 0;
    return Math.ceil(String(text).length / 4);
  }

  function sanitizeForTokenCount(value) {
    if (typeof value === 'string') {
      return value.replace(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/g, MEDIA_PLACEHOLDER);
    }
    if (Array.isArray(value)) {
      return value.map(function (part) {
        if (part && part.type === 'image_url') return { type: 'text', text: MEDIA_PLACEHOLDER };
        if (part && typeof part.text === 'string') return { type: 'text', text: sanitizeForTokenCount(part.text) };
        return part;
      });
    }
    return value;
  }

  function estimateTokens(input) {
    if (input === null || input === undefined) return 0;
    if (typeof input === 'string') {
      return Math.ceil(rawEstimateChars(sanitizeForTokenCount(input)) * TOKEN_FACTOR);
    }
    try {
      var safe = JSON.stringify(input, function (key, val) {
        if ((key === 'image_url' || key === 'snapshotDataUrl' || key === 'pendingImageUrl' || key === 'thumbnail') && val) {
          return MEDIA_PLACEHOLDER;
        }
        if (key === 'reasoningDetails' && val) return '[opaque reasoning state]';
        if (typeof val === 'string' && val.indexOf('data:image/') === 0) return MEDIA_PLACEHOLDER;
        return val;
      });
      return Math.ceil(rawEstimateChars(safe) * TOKEN_FACTOR);
    } catch (e) {
      return Math.ceil(rawEstimateChars(String(input)) * TOKEN_FACTOR);
    }
  }

  function measureContextUsage(opts) {
    opts = opts || {};
    var limitInfo = getModelContextLimit(opts.providerId, opts.modelId, opts.discoveredMeta);
    var usable = Math.max(2000, limitInfo.context - limitInfo.output);
    var thresholdPct = Number(opts.thresholdPercent || DEFAULT_THRESHOLD_PERCENT);
    var thresholdTokens = Math.floor(usable * (thresholdPct / 100));
    var systemTokens = estimateTokens(opts.systemPrompt || '');
    var messageTokens = estimateTokens(opts.messages || []);
    var estimatedTotal = systemTokens + messageTokens;
    var reported = Number(opts.lastReportedInputTokens || 0);
    var tailTokens = estimateTokens(opts.pendingMessages || []);
    var effective = reported > 0 ? (Math.max(reported, systemTokens) + tailTokens) : estimatedTotal;
    var percent = usable > 0 ? Math.min(100, Math.round((effective / usable) * 100)) : 0;
    return {
      contextLimit: limitInfo.context,
      usable: usable,
      thresholdTokens: thresholdTokens,
      thresholdPercent: thresholdPct,
      systemTokens: systemTokens,
      messageTokens: messageTokens,
      effectiveTokens: effective,
      percent: percent,
      shouldCompact: effective >= thresholdTokens
    };
  }

  /**
   * Prunes verbose [TOOL_RESULT] messages older than the recent preserve window
   * without losing conversational turns or calling the AI.
   * Returns { prunedCount, savedTokens }.
   */
  function pruneToolOutputs(messages, preserveRecentCount) {
    var keep = typeof preserveRecentCount === 'number' ? preserveRecentCount : MIN_PRESERVE_RECENT_MESSAGES;
    if (!Array.isArray(messages) || messages.length <= keep) {
      return { prunedCount: 0, savedTokens: 0 };
    }
    var cutoff = messages.length - keep;
    var prunedCount = 0;
    var savedTokens = 0;
    for (var i = 0; i < cutoff; i++) {
      var m = messages[i];
      if (!m || m._pruned) continue;
      var text = typeof m.content === 'string' ? m.content : '';
      if (!text) continue;
      var isToolFeedback = m.hiddenInUI && text.indexOf('[TOOL_RESULT') === 0;
      if (!isToolFeedback) continue;
      if (text.length < 280) continue;
      var headerEnd = text.indexOf(']:');
      var header = headerEnd !== -1 ? text.slice(0, headerEnd + 2) : '[TOOL_RESULT]:';
      var replacement = header + ' [Old tool result content cleared to save context]';
      savedTokens += Math.max(0, estimateTokens(text) - estimateTokens(replacement));
      m.content = replacement;
      m._pruned = true;
      prunedCount++;
    }
    return { prunedCount: prunedCount, savedTokens: savedTokens };
  }

  function serializeMessagesForCompaction(messages) {
    return (Array.isArray(messages) ? messages : [])
      .filter(function (m) { return m && !m.isThinking && !m.streaming && !m.isCompactionDivider; })
      .map(function (m) {
        var text = '';
        if (typeof m.content === 'string') {
          text = m.content.replace(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/g, MEDIA_PLACEHOLDER);
        } else if (Array.isArray(m.content)) {
          text = m.content.map(function (p) {
            return p && p.type === 'text' ? p.text : MEDIA_PLACEHOLDER;
          }).join('\n');
        }
        if (text.length > 2000) text = text.slice(0, 2000) + '\n[truncated]';
        var roleLabel = m.role === 'user' ? (m.hiddenInUI ? '[Tool/System Feedback]' : '[User]') : '[Assistant]';
        return roleLabel + ': ' + text;
      })
      .join('\n\n');
  }

  /**
   * Builds messages for an LLM compaction call, optionally stripping old tool outputs for 413 recovery.
   */
  function buildCompactionMessages(opts) {
    opts = opts || {};
    var prior = String(opts.priorSummary || '').trim();
    var targetMsgs = opts.messages || [];
    if (opts.recoveryMode) {
      targetMsgs = targetMsgs.map(function (m) {
        if (!m) return m;
        var text = typeof m.content === 'string' ? m.content : '';
        if (m.hiddenInUI && text.indexOf('[TOOL_RESULT') === 0) {
          return Object.assign({}, m, { content: '[TOOL_RESULT]: [cleared for compaction payload limit]' });
        }
        return m;
      });
    }
    var conversation = serializeMessagesForCompaction(targetMsgs);
    var userParts = [];
    if (opts.recoveryMode) {
      userParts.push('The previous compaction request exceeded the payload limit. Older tool outputs and media were removed.');
    }
    if (prior) {
      userParts.push(SUMMARY_UPDATE_INSTRUCTIONS);
      userParts.push('<prior-summary>\n' + prior + '\n</prior-summary>');
    }
    userParts.push('<conversation>\n' + conversation + '\n</conversation>');
    userParts.push(SUMMARY_TEMPLATE);
    return [
      { role: 'system', content: COMPACTION_SYSTEM_PROMPT },
      { role: 'user', content: userParts.join('\n\n') }
    ];
  }

  function isPayloadTooLargeError(errMsg) {
    return /413|request entity too large|function_payload_too_large|payload too large/i.test(String(errMsg || ''));
  }

  /**
   * Splits messages into (toCompact, keepRecent) honoring a recent-token budget.
   */
  function selectCompactionSplit(messages, preserveRecentTokens) {
    var budget = preserveRecentTokens || COMPACTION_PRESERVE_RECENT_TOKENS;
    if (!Array.isArray(messages) || messages.length <= MIN_PRESERVE_RECENT_MESSAGES) {
      return { toCompact: [], keepRecent: messages ? messages.slice() : [] };
    }
    var tokens = 0;
    var splitIdx = messages.length;
    for (var i = messages.length - 1; i >= 0; i--) {
      var t = estimateTokens(messages[i]);
      if (tokens + t > budget && (messages.length - i) >= MIN_PRESERVE_RECENT_MESSAGES) {
        splitIdx = i + 1;
        break;
      }
      tokens += t;
      splitIdx = i;
    }
    // Never leave an empty compaction range if caller forced compaction
    if (splitIdx <= 0) splitIdx = Math.max(0, messages.length - MIN_PRESERVE_RECENT_MESSAGES);
    return {
      toCompact: messages.slice(0, splitIdx),
      keepRecent: messages.slice(splitIdx)
    };
  }

  // ---- Smart Head/Tail Truncation + LRU In-Memory Output Store (mirrors Kilocode tool/truncate.ts) ----
  function createOutputStore(opts) {
    opts = opts || {};
    var maxEntries = opts.maxEntries || MAX_STORED_OUTPUTS;
    var maxBytes = opts.maxBytes || MAX_STORED_OUTPUT_BYTES;
    var entries = new Map();
    var totalBytes = 0;
    var seq = 1;

    function evict() {
      while (entries.size > maxEntries || totalBytes > maxBytes) {
        var oldestKey = entries.keys().next().value;
        if (!oldestKey) break;
        var item = entries.get(oldestKey);
        totalBytes -= (item ? item.bytes : 0);
        entries.delete(oldestKey);
      }
    }

    function save(text, label) {
      var str = String(text == null ? '' : text);
      var id = 'out_' + (seq++);
      var bytes = str.length;
      entries.set(id, { id: id, label: label || '', text: str, bytes: bytes, createdAt: Date.now() });
      totalBytes += bytes;
      evict();
      return id;
    }

    function recall(params) {
      params = params || {};
      var id = String(params.id || '').trim();
      var item = entries.get(id);
      if (!item) {
        return {
          success: false,
          code: 'E_NOT_FOUND',
          error: 'Output reference "' + id + '" not found or evicted.',
          hint: 'Available output IDs: ' + (Array.from(entries.keys()).join(', ') || '(none)')
        };
      }
      var query = params.query ? String(params.query) : '';
      if (query) {
        var lower = query.toLowerCase();
        var lines = item.text.split('\n');
        var matches = [];
        for (var i = 0; i < lines.length; i++) {
          if (lines[i].toLowerCase().indexOf(lower) !== -1) {
            matches.push('L' + (i + 1) + ': ' + lines[i].slice(0, 300));
            if (matches.length >= 60) break;
          }
        }
        return {
          success: true,
          id: id,
          query: query,
          matchCount: matches.length,
          message: 'Found ' + matches.length + ' matching line(s) in ' + id + '.',
          content: matches.join('\n') || '(no matches)'
        };
      }
      var offset = Math.max(0, Number(params.offset || 0));
      var limit = Math.min(4000, Math.max(100, Number(params.limit || 2000)));
      var slice = item.text.slice(offset, offset + limit);
      var hasMore = (offset + limit) < item.text.length;
      return {
        success: true,
        id: id,
        offset: offset,
        limit: limit,
        totalLength: item.text.length,
        hasMore: hasMore,
        nextOffset: hasMore ? (offset + limit) : null,
        message: 'Returned chars ' + offset + '..' + (offset + slice.length) + ' of ' + item.text.length + ' from ' + id + '.',
        content: slice
      };
    }

    function truncate(text, options) {
      options = options || {};
      var str = String(text == null ? '' : text);
      var maxChars = options.maxChars || DEFAULT_OUTPUT_MAX_CHARS;
      var maxLines = options.maxLines || DEFAULT_OUTPUT_MAX_LINES;
      var direction = options.direction || 'head';
      var lines = str.split('\n');

      if (str.length <= maxChars && lines.length <= maxLines) {
        return { content: str, truncated: false, outputId: null };
      }

      var id = save(str, options.label || '');
      var preview = '';
      var removedInfo = '';

      if (direction === 'tail') {
        var tailLines = lines.slice(Math.max(0, lines.length - maxLines)).join('\n');
        preview = tailLines.length > maxChars ? tailLines.slice(tailLines.length - maxChars) : tailLines;
        removedInfo = (str.length - preview.length) + ' chars truncated from start';
      } else if (direction === 'head_tail') {
        var headLen = Math.floor(maxChars * 0.65);
        var tailLen = Math.max(100, maxChars - headLen - 60);
        preview = str.slice(0, headLen) + '\n... [' + (str.length - headLen - tailLen) + ' chars omitted] ...\n' + str.slice(str.length - tailLen);
        removedInfo = (str.length - headLen - tailLen) + ' chars omitted in middle';
      } else {
        var headLines = lines.slice(0, maxLines).join('\n');
        preview = headLines.length > maxChars ? headLines.slice(0, maxChars) : headLines;
        removedInfo = (str.length - preview.length) + ' chars truncated';
      }

      var hint = 'Full output saved as ref "' + id + '" (' + str.length + ' chars). Use recall_output({"id":"' + id + '","offset":0,"limit":2000}) or recall_output({"id":"' + id + '","query":"keyword"}) to inspect the rest.';
      var out = direction === 'tail'
        ? ('...' + removedInfo + '...\n' + hint + '\n\n' + preview)
        : (preview + '\n\n...' + removedInfo + '...\n' + hint);

      return { content: out, truncated: true, outputId: id };
    }

    function list() {
      return Array.from(entries.values()).map(function (it) {
        return { id: it.id, label: it.label, bytes: it.bytes };
      });
    }

    function clear() {
      entries.clear();
      totalBytes = 0;
    }

    return { save: save, recall: recall, truncate: truncate, list: list, clear: clear };
  }

  return {
    TOKEN_FACTOR: TOKEN_FACTOR,
    DEFAULT_THRESHOLD_PERCENT: DEFAULT_THRESHOLD_PERCENT,
    COMPACTION_SYSTEM_PROMPT: COMPACTION_SYSTEM_PROMPT,
    SUMMARY_TEMPLATE: SUMMARY_TEMPLATE,
    SUMMARY_UPDATE_INSTRUCTIONS: SUMMARY_UPDATE_INSTRUCTIONS,
    getModelContextLimit: getModelContextLimit,
    estimateTokens: estimateTokens,
    measureContextUsage: measureContextUsage,
    pruneToolOutputs: pruneToolOutputs,
    buildCompactionMessages: buildCompactionMessages,
    isPayloadTooLargeError: isPayloadTooLargeError,
    selectCompactionSplit: selectCompactionSplit,
    createOutputStore: createOutputStore
  };
});
