(function (root, factory) {
  var mod = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = mod;
  }
  if (root) {
    root.__BeaBeaModules = root.__BeaBeaModules || {};
    root.__BeaBeaModules.guards = mod;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';

  var DOOM_LOOP_THRESHOLD = 3;
  var REPEATED_TOOL_FAILURE_LIMIT = 3;

  function canonicalizeArgs(value) {
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return '[' + value.map(canonicalizeArgs).join(',') + ']';
    var keys = Object.keys(value).sort();
    return '{' + keys.map(function (k) {
      return JSON.stringify(k) + ':' + canonicalizeArgs(value[k]);
    }).join(',') + '}';
  }

  /**
   * Detects DOOM_LOOP_THRESHOLD consecutive identical tool calls (tool name + canonical args),
   * regardless of whether they succeeded or failed (mirrors Kilocode processor.ts:42, 511-534).
   */
  function createDoomLoopGuard(threshold) {
    var limit = threshold || DOOM_LOOP_THRESHOLD;
    var recent = [];
    var bypassedSig = null;

    function record(toolName, args) {
      var sig = String(toolName || '') + '::' + canonicalizeArgs(args || {});
      recent.push(sig);
      if (recent.length > limit) recent = recent.slice(recent.length - limit);
      if (recent.length === limit && recent.every(function (s) { return s === sig; })) {
        if (bypassedSig === sig) {
          bypassedSig = null;
          return { triggered: false, signature: sig, count: limit };
        }
        return { triggered: true, signature: sig, tool: String(toolName || ''), args: args || {}, count: limit };
      }
      return { triggered: false, signature: sig, count: 0 };
    }

    function allowOnce(sig) {
      bypassedSig = sig;
      recent = [];
    }

    function reset() {
      recent = [];
      bypassedSig = null;
    }

    return { record: record, allowOnce: allowOnce, reset: reset };
  }

  /**
   * Circuit breaker for consecutive malformed tool calls / invalid arguments in a turn
   * (mirrors Kilocode KiloSessionProcessor.malformedToolGuard).
   */
  function createMalformedToolGuard(limit) {
    var maxFailures = limit || REPEATED_TOOL_FAILURE_LIMIT;
    var counts = {};

    function inspect(turnKey, isMalformed, toolName) {
      var key = String(turnKey || 'default');
      if (!isMalformed) {
        delete counts[key];
        return { tripped: false, count: 0 };
      }
      var next = (counts[key] || 0) + 1;
      counts[key] = next;
      if (next >= maxFailures) {
        delete counts[key];
        return {
          tripped: true,
          count: next,
          tool: String(toolName || 'unknown'),
          message: 'Stopped after ' + maxFailures + ' consecutive invalid-argument / malformed tool failures (last: "' + String(toolName || 'unknown') + '"). Aborted to avoid wasting tokens.'
        };
      }
      return { tripped: false, count: next };
    }

    function reset(turnKey) {
      if (turnKey === undefined) {
        counts = {};
      } else {
        delete counts[String(turnKey)];
      }
    }

    return { inspect: inspect, reset: reset };
  }

  var DESTRUCTIVE_TOOLS = {
    delete_sprite: true,
    clear_sprite_scripts: true,
    remove_extension: true,
    clear_runtime_errors: true
  };

  /**
   * Rule-based permission evaluator inspired by Kilocode's permission/evaluate.ts.
   * Returns 'allow' | 'ask' | 'deny'.
   */
  function evaluatePermission(opts) {
    opts = opts || {};
    var tool = String(opts.tool || '');
    var mode = String(opts.mode || 'code').toLowerCase();
    var isReadOnly = !!opts.isReadOnly;
    var isMcp = tool.indexOf('mcp__') === 0;
    var autoConfirm = opts.autoConfirm !== false;
    var sessionAllows = opts.sessionAllows || {};
    var askDestructive = !!opts.askDestructive;
    var askMcp = opts.askMcp !== false;

    if (sessionAllows[tool] === true) {
      if ((mode === 'ask' || mode === 'plan') && !isReadOnly) return 'deny';
      return 'allow';
    }

    if (isReadOnly) return 'allow';

    if (mode === 'ask' || mode === 'plan') {
      return isMcp ? (askMcp ? 'ask' : 'deny') : 'deny';
    }

    if (isMcp && askMcp) return 'ask';
    if (DESTRUCTIVE_TOOLS[tool] && askDestructive) return 'ask';
    if (!autoConfirm) return 'ask';
    return 'allow';
  }

  return {
    DOOM_LOOP_THRESHOLD: DOOM_LOOP_THRESHOLD,
    REPEATED_TOOL_FAILURE_LIMIT: REPEATED_TOOL_FAILURE_LIMIT,
    DESTRUCTIVE_TOOLS: DESTRUCTIVE_TOOLS,
    canonicalizeArgs: canonicalizeArgs,
    createDoomLoopGuard: createDoomLoopGuard,
    createMalformedToolGuard: createMalformedToolGuard,
    evaluatePermission: evaluatePermission
  };
});
