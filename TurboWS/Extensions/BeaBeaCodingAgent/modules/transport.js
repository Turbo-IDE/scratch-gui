(function (root, factory) {
  var mod = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = mod;
  }
  if (root) {
    root.__BeaBeaModules = root.__BeaBeaModules || {};
    root.__BeaBeaModules.transport = mod;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';

  var RETRY_INITIAL_DELAY = 2000;
  var RETRY_BACKOFF_FACTOR = 2;
  var RETRY_JITTER_FACTOR = 0.25;
  var RETRY_MAX_DELAY_NO_HEADERS = 30000;
  var RETRY_MAX_RETRIES = 5;
  var STALL_MS = 10000;
  var INCOMPLETE_RESPONSE_RETRIES = 2;

  var OUTPUT_LENGTH_WARNING = 'The model hit its output limit, so this response may be incomplete.';
  var REASONING_LENGTH_WARNING = 'The model hit its output limit while reasoning and produced no actionable output. Try disabling reasoning or increasing the output limit.';

  var RETRYABLE_PATTERNS = [
    /\b(?:429|500|502|503|504|524)\b/i,
    /rate increased too quickly|rate limit|rate-limit|rate_limit|too many requests/i,
    /overloaded|service unavailable|service_unavailable|internal error|internal server error|server error|provider returned error/i,
    /terminated|fetch failed|failed to fetch|network[-_\s]error|connection error|connection refused|connection lost|socket hang up|econnreset|etimedout/i,
    /^timeout$|\b(?:request|response|connection|network|stream|read) (?:timeout|timed out|time out)\b/i,
    /try your request again|retry your request|resource exhausted|resource_exhausted/i,
    /\btry again (?:later|in\b)|\b(?:currently|temporarily) at capacity\b/i
  ];

  var NON_RETRYABLE_PATTERNS = [
    /FreeUsageLimitError/i,
    /context_length_exceeded|context overflow|maximum context length|too many tokens|prompt is too long/i,
    /missing api key|api key|endpoint url|invalid_api_key|unauthorized/i,
    /\b(?:400|401|403|404|413|415|422)\b/
  ];

  function getHeader(headers, name) {
    if (!headers) return null;
    var lower = String(name).toLowerCase();
    if (typeof headers.get === 'function') {
      return headers.get(name) || headers.get(lower) || null;
    }
    var keys = Object.keys(headers);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].toLowerCase() === lower) return headers[keys[i]];
    }
    return null;
  }

  function exponentialDelay(attempt, random) {
    var r = typeof random === 'number' ? random : Math.random();
    var base = RETRY_INITIAL_DELAY * Math.pow(RETRY_BACKOFF_FACTOR, Math.max(0, attempt - 1));
    return Math.ceil(base + base * RETRY_JITTER_FACTOR * r);
  }

  function parseRetryDelay(attempt, headers, random) {
    if (headers) {
      var retryAfterMs = getHeader(headers, 'retry-after-ms');
      if (retryAfterMs !== null && retryAfterMs !== '') {
        var ms = Number.parseFloat(retryAfterMs);
        if (!Number.isNaN(ms) && ms >= 0) return Math.min(Math.ceil(ms), 60000);
      }
      var retryAfter = getHeader(headers, 'retry-after');
      if (retryAfter !== null && retryAfter !== '') {
        var sec = Number.parseFloat(retryAfter);
        if (!Number.isNaN(sec) && sec >= 0) return Math.min(Math.ceil(sec * 1000), 60000);
        var dt = Date.parse(retryAfter) - Date.now();
        if (!Number.isNaN(dt) && dt > 0) return Math.min(Math.ceil(dt), 60000);
      }
    }
    return Math.min(exponentialDelay(attempt, random), RETRY_MAX_DELAY_NO_HEADERS);
  }

  function classifyRetryable(errMsg, statusCode, responseBody) {
    var combined = [errMsg || '', responseBody || ''].join('\n');
    // Check specific terminal/recoverable errors BEFORE generic 4xx check
    if (/context_length|context overflow|maximum context|too many tokens|prompt is too long/i.test(combined)) {
      return { retryable: false, reason: 'context_overflow' };
    }
    if (/FreeUsageLimitError/i.test(combined)) {
      return { retryable: false, reason: 'free_limit' };
    }
    if (statusCode === 400 || statusCode === 401 || statusCode === 403 || statusCode === 404 || statusCode === 413 || statusCode === 415 || statusCode === 422) {
      return { retryable: false, reason: 'http_client_error' };
    }
    for (var n = 0; n < NON_RETRYABLE_PATTERNS.length; n++) {
      if (NON_RETRYABLE_PATTERNS[n].test(combined)) {
        if (!(statusCode && statusCode >= 500) && statusCode !== 429) {
          return { retryable: false, reason: 'non_retryable' };
        }
      }
    }
    if (statusCode === 429 || (statusCode && statusCode >= 500)) {
      return { retryable: true, reason: statusCode === 429 ? 'rate_limit' : 'server_error' };
    }
    for (var i = 0; i < RETRYABLE_PATTERNS.length; i++) {
      if (RETRYABLE_PATTERNS[i].test(combined)) {
        return { retryable: true, reason: 'transient' };
      }
    }
    return { retryable: false, reason: 'unknown' };
  }

  function emptyUsage() {
    return { input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0, total: 0 };
  }

  function normalizeUsage(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var input = Number(raw.prompt_tokens != null ? raw.prompt_tokens : (raw.input_tokens != null ? raw.input_tokens : 0)) || 0;
    var output = Number(raw.completion_tokens != null ? raw.completion_tokens : (raw.output_tokens != null ? raw.output_tokens : 0)) || 0;
    var cacheRead = Number(
      (raw.prompt_tokens_details && raw.prompt_tokens_details.cached_tokens) != null
        ? raw.prompt_tokens_details.cached_tokens
        : (raw.cache_read_input_tokens != null ? raw.cache_read_input_tokens : 0)
    ) || 0;
    var cacheWrite = Number(raw.cache_creation_input_tokens != null ? raw.cache_creation_input_tokens : 0) || 0;
    var reasoning = Number(
      (raw.completion_tokens_details && raw.completion_tokens_details.reasoning_tokens) != null
        ? raw.completion_tokens_details.reasoning_tokens
        : 0
    ) || 0;
    var total = Number(raw.total_tokens != null ? raw.total_tokens : (input + output + reasoning)) || (input + output + reasoning);
    if (input === 0 && output === 0 && reasoning === 0 && cacheRead === 0 && cacheWrite === 0 && total === 0) return null;
    return { input: input, output: output, reasoning: reasoning, cacheRead: cacheRead, cacheWrite: cacheWrite, total: total };
  }

  function computeMetrics(usage, elapsedMs) {
    if (!Number.isFinite(elapsedMs) || elapsedMs <= 0 || !usage) return null;
    var generated = (usage.output || 0) + (usage.reasoning || 0);
    if (generated <= 0) return null;
    var generation = (generated * 1000) / elapsedMs;
    if (!Number.isFinite(generation) || generation <= 0) return null;
    return { generation: generation, elapsedMs: elapsedMs, usage: usage };
  }

  function formatRate(value) {
    if (!Number.isFinite(value) || value <= 0) return '0 t/s';
    return (Math.round(value * 10) / 10).toFixed(1) + ' t/s';
  }

  function formatTokenCount(n) {
    var v = Number(n || 0);
    if (v >= 1000000) return (v / 1000000).toFixed(1) + 'M';
    if (v >= 1000) return (v / 1000).toFixed(1) + 'k';
    return String(Math.round(v));
  }

  function lengthWarning(finishReason, hasText, hasReasoning, hasTool) {
    if (finishReason !== 'length' && finishReason !== 'max_tokens') return '';
    if (hasReasoning && !hasText && !hasTool) return REASONING_LENGTH_WARNING;
    return OUTPUT_LENGTH_WARNING;
  }

  function guardEmptyToolCalls(finishReason, hasToolCalls) {
    if ((finishReason === 'tool_calls' || finishReason === 'tool_use') && !hasToolCalls) {
      return 'stop';
    }
    return finishReason;
  }

  function isReplayableIncomplete(meta) {
    if (!meta) return false;
    var fr = meta.finishReason;
    if (fr && fr !== 'unknown') return false;
    if (meta.hasText || meta.hasTool) return false;
    if (meta.hasReasoning) return true;
    return !meta.usage;
  }

  /**
   * Creates a lightweight stall watchdog that triggers `onStall` if no chunk arrives for `stallMs`.
   */
  function createStallWatchdog(opts) {
    opts = opts || {};
    var stallMs = opts.stallMs || STALL_MS;
    var onStall = typeof opts.onStall === 'function' ? opts.onStall : function () {};
    var isBusy = typeof opts.isBusy === 'function' ? opts.isBusy : function () { return false; };
    var timer = null;
    var stopped = false;
    var stalled = false;

    function arm() {
      if (stopped) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () {
        if (stopped) return;
        if (isBusy()) { arm(); return; }
        stalled = true;
        onStall();
      }, stallMs);
    }

    arm();
    return {
      touch: function () {
        stalled = false;
        arm();
      },
      isStalled: function () { return stalled; },
      stop: function () {
        stopped = true;
        if (timer) { clearTimeout(timer); timer = null; }
      }
    };
  }

  /**
   * Incremental OpenAI-compatible SSE reader that tracks content, reasoning, reasoningDetails,
   * finish_reason, usage, elapsedMs, and throughput metrics.
   */
  function parseOpenAISseStream(reader, onChunk, options) {
    onChunk = onChunk || function () {};
    options = options || {};
    var decoder = new TextDecoder();
    var buffer = '';
    var doneCalled = false;
    var startedAt = Date.now();
    var contentAccumulated = '';
    var reasoningAccumulated = '';
    var reasoningDetails = [];
    var toolCallsMap = {};
    var finishReason = '';
    var usage = null;
    var watchdog = options.onStall ? createStallWatchdog({ stallMs: options.stallMs || STALL_MS, onStall: options.onStall, isBusy: options.isBusy }) : null;

    function buildToolCallsArray() {
      var indices = Object.keys(toolCallsMap).sort(function (a, b) { return Number(a) - Number(b); });
      return indices.map(function (idx) {
        var tc = toolCallsMap[idx];
        var parsedArgs = {};
        try {
          parsedArgs = tc.arguments ? JSON.parse(tc.arguments) : {};
        } catch (e) {
          parsedArgs = { _rawParseError: e.message, _raw: tc.arguments };
        }
        return { id: tc.id || ('call_' + idx), name: tc.name, args: parsedArgs, rawArguments: tc.arguments || '{}' };
      }).filter(function (tc) { return !!tc.name; });
    }

    function finishOnce() {
      if (watchdog) watchdog.stop();
      if (doneCalled) return;
      doneCalled = true;
      var elapsedMs = Math.max(1, Date.now() - startedAt);
      var toolCalls = buildToolCallsArray();
      var finalFinish = guardEmptyToolCalls(finishReason || (toolCalls.length ? 'tool_calls' : 'stop'), toolCalls.length > 0);
      var metrics = computeMetrics(usage, elapsedMs);
      onChunk({
        done: true,
        content: contentAccumulated,
        reasoning: reasoningAccumulated,
        reasoningDetails: reasoningDetails.length ? reasoningDetails : null,
        toolCalls: toolCalls.length ? toolCalls : null,
        finishReason: finalFinish,
        usage: usage,
        metrics: metrics,
        elapsedMs: elapsedMs,
        lengthWarning: lengthWarning(finalFinish, !!contentAccumulated.trim(), !!reasoningAccumulated.trim(), toolCalls.length > 0)
      });
    }

    function processLine(line) {
      line = line.replace(/\r$/, '');
      if (!line || line.indexOf('data:') !== 0) return;
      var data = line.slice(5).trim();
      if (data === '[DONE]') { finishOnce(); return; }
      try {
        var obj = JSON.parse(data);
        if (!obj || typeof obj !== 'object') return;
        if (obj.usage) {
          var u = normalizeUsage(obj.usage);
          if (u) usage = u;
        }
        if (obj.choices && Array.isArray(obj.choices) && obj.choices[0]) {
          var ch = obj.choices[0];
          if (ch.finish_reason) finishReason = String(ch.finish_reason);
          var delta = ch.delta;
          if (delta && delta.content) {
            contentAccumulated += delta.content;
            onChunk({ content: delta.content, contentAccumulated: contentAccumulated });
          }
          if (delta && Array.isArray(delta.tool_calls)) {
            delta.tool_calls.forEach(function (tc) {
              var i = String(tc.index != null ? tc.index : 0);
              if (!toolCallsMap[i]) toolCallsMap[i] = { id: '', name: '', arguments: '' };
              if (tc.id) toolCallsMap[i].id = String(tc.id);
              if (tc.function) {
                if (tc.function.name) toolCallsMap[i].name += String(tc.function.name);
                if (tc.function.arguments) toolCallsMap[i].arguments += String(tc.function.arguments);
              }
              if (toolCallsMap[i].name) {
                onChunk({ toolDelta: { index: i, name: toolCallsMap[i].name, argsLength: toolCallsMap[i].arguments.length } });
              }
            });
          }
          var rChunk = '';
          if (delta) {
            if (typeof delta.reasoning_content === 'string' && delta.reasoning_content) {
              rChunk = delta.reasoning_content;
            } else if (typeof delta.reasoning === 'string' && delta.reasoning) {
              rChunk = delta.reasoning;
            } else if (Array.isArray(delta.reasoning_details)) {
              delta.reasoning_details.forEach(function (rd) {
                reasoningDetails.push(rd);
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
      } catch (e) {}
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

    function pump() {
      return reader.read().then(function (result) {
        if (watchdog) watchdog.touch();
        if (result.done) {
          flushBuffer();
          finishOnce();
          return;
        }
        buffer += decoder.decode(result.value, { stream: true });
        processBuffer();
        return pump();
      });
    }

    return pump().then(function () {
      if (watchdog) watchdog.stop();
      try { reader.releaseLock(); } catch (e) {}
      var tcs = buildToolCallsArray();
      return {
        content: contentAccumulated,
        reasoning: reasoningAccumulated,
        reasoningDetails: reasoningDetails.length ? reasoningDetails : null,
        toolCalls: tcs.length ? tcs : null,
        finishReason: finishReason || (tcs.length ? 'tool_calls' : 'stop'),
        usage: usage,
        elapsedMs: Math.max(1, Date.now() - startedAt)
      };
    }).catch(function (err) {
      if (watchdog) watchdog.stop();
      try { reader.releaseLock(); } catch (e2) {}
      if (!doneCalled && !(err && err.name === 'AbortError')) finishOnce();
      throw err;
    });
  }

  /**
   * Incremental Anthropic Messages API SSE reader (supports text, thinking, signature, and tool_use).
   */
  function parseAnthropicSseStream(reader, onChunk, options) {
    onChunk = onChunk || function () {};
    options = options || {};
    var decoder = new TextDecoder();
    var buffer = '';
    var doneCalled = false;
    var startedAt = Date.now();
    var contentAccumulated = '';
    var reasoningAccumulated = '';
    var toolBlocks = {};
    var activeBlockIdx = null;
    var finishReason = '';
    var usage = emptyUsage();
    var hasUsage = false;
    var watchdog = options.onStall ? createStallWatchdog({ stallMs: options.stallMs || STALL_MS, onStall: options.onStall, isBusy: options.isBusy }) : null;

    function buildToolCallsArray() {
      var keys = Object.keys(toolBlocks).sort(function (a, b) { return Number(a) - Number(b); });
      return keys.map(function (k) {
        var b = toolBlocks[k];
        var parsedArgs = {};
        try {
          parsedArgs = b.arguments ? JSON.parse(b.arguments) : {};
        } catch (e) {
          parsedArgs = { _rawParseError: e.message, _raw: b.arguments };
        }
        return { id: b.id || ('toolu_' + k), name: b.name, args: parsedArgs, rawArguments: b.arguments || '{}' };
      }).filter(function (tc) { return !!tc.name; });
    }

    function finishOnce() {
      if (watchdog) watchdog.stop();
      if (doneCalled) return;
      doneCalled = true;
      var elapsedMs = Math.max(1, Date.now() - startedAt);
      var toolCalls = buildToolCallsArray();
      var finalUsage = hasUsage ? Object.assign({}, usage, { total: usage.input + usage.output + usage.reasoning }) : null;
      var mappedFinish = finishReason === 'max_tokens' ? 'length' : (finishReason || (toolCalls.length ? 'tool_use' : 'stop'));
      mappedFinish = guardEmptyToolCalls(mappedFinish, toolCalls.length > 0);
      var metrics = computeMetrics(finalUsage, elapsedMs);
      onChunk({
        done: true,
        content: contentAccumulated,
        reasoning: reasoningAccumulated,
        toolCalls: toolCalls.length ? toolCalls : null,
        finishReason: mappedFinish,
        usage: finalUsage,
        metrics: metrics,
        elapsedMs: elapsedMs,
        lengthWarning: lengthWarning(mappedFinish, !!contentAccumulated.trim(), !!reasoningAccumulated.trim(), toolCalls.length > 0)
      });
    }

    function processLine(line) {
      line = line.replace(/\r$/, '');
      if (!line || line.indexOf('data:') !== 0) return;
      var data = line.slice(5).trim();
      if (!data || data === '[DONE]') return;
      try {
        var evt = JSON.parse(data);
        if (!evt || typeof evt !== 'object') return;
        if (evt.type === 'message_start' && evt.message && evt.message.usage) {
          var u0 = normalizeUsage(evt.message.usage);
          if (u0) {
            hasUsage = true;
            usage.input = u0.input;
            usage.cacheRead = u0.cacheRead;
            usage.cacheWrite = u0.cacheWrite;
          }
        } else if (evt.type === 'content_block_start' && evt.content_block) {
          activeBlockIdx = evt.index != null ? String(evt.index) : String(Object.keys(toolBlocks).length);
          if (evt.content_block.type === 'tool_use') {
            toolBlocks[activeBlockIdx] = {
              id: evt.content_block.id || ('toolu_' + activeBlockIdx),
              name: evt.content_block.name || '',
              arguments: ''
            };
            onChunk({ toolDelta: { index: activeBlockIdx, name: toolBlocks[activeBlockIdx].name, argsLength: 0 } });
          }
        } else if (evt.type === 'content_block_delta' && evt.delta) {
          var bi = evt.index != null ? String(evt.index) : activeBlockIdx;
          if (evt.delta.type === 'text_delta' && evt.delta.text) {
            contentAccumulated += evt.delta.text;
            onChunk({ content: evt.delta.text, contentAccumulated: contentAccumulated });
          } else if (evt.delta.type === 'thinking_delta' && evt.delta.thinking) {
            reasoningAccumulated += evt.delta.thinking;
            onChunk({ reasoning: evt.delta.thinking, reasoningAccumulated: reasoningAccumulated });
          } else if (evt.delta.type === 'input_json_delta' && evt.delta.partial_json && bi != null && toolBlocks[bi]) {
            toolBlocks[bi].arguments += evt.delta.partial_json;
            onChunk({ toolDelta: { index: bi, name: toolBlocks[bi].name, argsLength: toolBlocks[bi].arguments.length } });
          }
        } else if (evt.type === 'message_delta') {
          if (evt.delta && evt.delta.stop_reason) finishReason = String(evt.delta.stop_reason);
          if (evt.usage) {
            var u1 = normalizeUsage(evt.usage);
            if (u1) {
              hasUsage = true;
              if (u1.output) usage.output = u1.output;
              if (u1.input) usage.input = u1.input;
            }
          }
        } else if (evt.type === 'message_stop') {
          finishOnce();
        } else if (evt.type === 'error' && evt.error) {
          throw new Error(evt.error.message || 'Anthropic stream error');
        }
      } catch (e) {
        if (e && String(e.message || '').indexOf('Anthropic stream error') !== -1) throw e;
      }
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

    function pump() {
      return reader.read().then(function (result) {
        if (watchdog) watchdog.touch();
        if (result.done) {
          flushBuffer();
          finishOnce();
          return;
        }
        buffer += decoder.decode(result.value, { stream: true });
        processBuffer();
        return pump();
      });
    }

    return pump().then(function () {
      if (watchdog) watchdog.stop();
      try { reader.releaseLock(); } catch (e) {}
      var tcs = buildToolCallsArray();
      return {
        content: contentAccumulated,
        reasoning: reasoningAccumulated,
        toolCalls: tcs.length ? tcs : null,
        finishReason: finishReason === 'max_tokens' ? 'length' : (finishReason || (tcs.length ? 'tool_use' : 'stop')),
        usage: hasUsage ? Object.assign({}, usage, { total: usage.input + usage.output }) : null,
        elapsedMs: Math.max(1, Date.now() - startedAt)
      };
    }).catch(function (err) {
      if (watchdog) watchdog.stop();
      try { reader.releaseLock(); } catch (e2) {}
      if (!doneCalled && !(err && err.name === 'AbortError')) finishOnce();
      throw err;
    });
  }

  // ---- Gemini JSON Schema sanitizer (ported from Kilocode gemini-schema.ts) ----
  function isPlain(node) {
    return typeof node === 'object' && node !== null && !Array.isArray(node);
  }
  var GEMINI_DATA_KEYS = { enum: true, const: true, default: true, examples: true };
  var GEMINI_MAP_KEYS = { properties: true, patternProperties: true, $defs: true, definitions: true, dependentSchemas: true };
  var NUMERIC_KW = ['format', 'minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'multipleOf'];
  var TYPE_KEYWORDS = {
    string: ['format', 'pattern', 'minLength', 'maxLength', 'contentEncoding', 'contentMediaType'],
    number: NUMERIC_KW,
    integer: NUMERIC_KW,
    boolean: [],
    array: ['items', 'prefixItems', 'minItems', 'maxItems', 'uniqueItems', 'contains', 'minContains', 'maxContains'],
    object: ['properties', 'required', 'additionalProperties', 'patternProperties', 'propertyNames', 'minProperties', 'maxProperties', 'dependentRequired', 'dependentSchemas']
  };
  var ALL_TYPED_KW = {};
  Object.keys(TYPE_KEYWORDS).forEach(function (k) {
    TYPE_KEYWORDS[k].forEach(function (kw) { ALL_TYPED_KW[kw] = true; });
  });
  var OWN_KW = { type: true, nullable: true, description: true, enum: true, const: true, default: true, examples: true };

  function matchesJsonType(type, value) {
    if (type === 'null') return value === null;
    if (type === 'string') return typeof value === 'string';
    if (type === 'boolean') return typeof value === 'boolean';
    if (type === 'integer') return typeof value === 'number' && Math.floor(value) === value && Number.isFinite(value);
    if (type === 'number') return typeof value === 'number';
    if (type === 'array') return Array.isArray(value);
    if (type === 'object') return isPlain(value);
    return true;
  }

  function buildGeminiBranch(node, type) {
    var allowed = {};
    (TYPE_KEYWORDS[type] || []).forEach(function (k) { allowed[k] = true; });
    var out = { type: type };
    Object.keys(node).forEach(function (key) {
      if (OWN_KW[key]) return;
      if (ALL_TYPED_KW[key] && !allowed[key]) return;
      out[key] = node[key];
    });
    if (Array.isArray(node.enum)) out.enum = node.enum.filter(function (v) { return matchesJsonType(type, v); });
    if (Array.isArray(node.examples)) out.examples = node.examples.filter(function (v) { return matchesJsonType(type, v); });
    if (Object.prototype.hasOwnProperty.call(node, 'const') && matchesJsonType(type, node.const)) out.const = node.const;
    if (Object.prototype.hasOwnProperty.call(node, 'default') && matchesJsonType(type, node.default)) out.default = node.default;
    return out;
  }

  function lowerGeminiTypeArray(node, types) {
    var seen = {};
    var unique = [];
    types.forEach(function (t) { if (!seen[t]) { seen[t] = true; unique.push(t); } });
    var filtered = unique.filter(function (type) {
      var enumOk = !Array.isArray(node.enum) || node.enum.some(function (v) { return matchesJsonType(type, v); });
      var constOk = !Object.prototype.hasOwnProperty.call(node, 'const') || matchesJsonType(type, node.const);
      return enumOk && constOk;
    });
    var live = filtered.length > 0 ? filtered : unique;
    var nullable = live.indexOf('null') !== -1 || node.nullable === true;
    var rest = live.filter(function (t) { return t !== 'null'; });
    var out = {};
    if (rest.length === 0) {
      out = buildGeminiBranch(node, 'null');
    } else if (rest.length === 1) {
      out = buildGeminiBranch(node, rest[0]);
      if (nullable) out.nullable = true;
    } else {
      out.anyOf = rest.map(function (t) { return buildGeminiBranch(node, t); });
      if (nullable) out.nullable = true;
    }
    if (Object.prototype.hasOwnProperty.call(node, 'description')) out.description = node.description;
    return out;
  }

  function stripNullFromEnum(node) {
    if (!Array.isArray(node.enum) || node.enum.indexOf(null) === -1 || node.type === 'null') return node;
    var values = node.enum.filter(function (v) { return v !== null; });
    var out = Object.assign({}, node, { enum: values });
    if (values.length === 0) delete out.enum;
    if (out.type == null) out.nullable = true;
    return out;
  }

  function spreadCombiner(node) {
    if (!isPlain(node)) return node;
    var keys = ['anyOf', 'oneOf'].filter(function (k) { return Array.isArray(node[k]); });
    if (keys.length !== 1) return node;
    var key = keys[0];
    var branches = node[key];
    if (typeof node.type !== 'string') {
      var copy = Object.assign({}, node);
      copy[key] = branches.map(spreadCombiner);
      return copy;
    }
    var outer = {};
    var inner = {};
    Object.keys(node).forEach(function (name) {
      if (name === key) return;
      if (name === 'nullable' || name === 'description') outer[name] = node[name];
      else inner[name] = node[name];
    });
    outer[key] = branches.map(function (item) {
      return isPlain(item) ? spreadCombiner(Object.assign({}, inner, item)) : item;
    });
    return outer;
  }

  function lowerTypeArrays(schema) {
    function walk(node) {
      if (Array.isArray(node)) return node.map(walk);
      if (!isPlain(node)) return node;
      var out = {};
      Object.keys(node).forEach(function (key) {
        if (GEMINI_DATA_KEYS[key]) { out[key] = node[key]; return; }
        if (GEMINI_MAP_KEYS[key] && isPlain(node[key])) {
          var mapped = {};
          Object.keys(node[key]).forEach(function (name) { mapped[name] = walk(node[key][name]); });
          out[key] = mapped;
          return;
        }
        out[key] = walk(node[key]);
      });
      if (Array.isArray(out.type) && out.type.every(function (t) { return typeof t === 'string'; })) {
        return spreadCombiner(lowerGeminiTypeArray(out, out.type));
      }
      return spreadCombiner(stripNullFromEnum(out));
    }
    return walk(schema);
  }

  return {
    RETRY_INITIAL_DELAY: RETRY_INITIAL_DELAY,
    RETRY_BACKOFF_FACTOR: RETRY_BACKOFF_FACTOR,
    RETRY_JITTER_FACTOR: RETRY_JITTER_FACTOR,
    RETRY_MAX_DELAY_NO_HEADERS: RETRY_MAX_DELAY_NO_HEADERS,
    RETRY_MAX_RETRIES: RETRY_MAX_RETRIES,
    STALL_MS: STALL_MS,
    INCOMPLETE_RESPONSE_RETRIES: INCOMPLETE_RESPONSE_RETRIES,
    OUTPUT_LENGTH_WARNING: OUTPUT_LENGTH_WARNING,
    REASONING_LENGTH_WARNING: REASONING_LENGTH_WARNING,
    parseRetryDelay: parseRetryDelay,
    classifyRetryable: classifyRetryable,
    normalizeUsage: normalizeUsage,
    computeMetrics: computeMetrics,
    formatRate: formatRate,
    formatTokenCount: formatTokenCount,
    lengthWarning: lengthWarning,
    guardEmptyToolCalls: guardEmptyToolCalls,
    isReplayableIncomplete: isReplayableIncomplete,
    createStallWatchdog: createStallWatchdog,
    parseOpenAISseStream: parseOpenAISseStream,
    parseAnthropicSseStream: parseAnthropicSseStream,
    lowerTypeArrays: lowerTypeArrays
  };
});
