(function (root, factory) {
  var mod = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = mod;
  }
  if (root) {
    root.__BeaBeaModules = root.__BeaBeaModules || {};
    root.__BeaBeaModules.tools = mod;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';

  var EXTRA_TOOL_DEFS = {
    list_sprites: { description: 'List all sprites and the Stage with summary counts.', properties: {}, required: [] },
    list_extensions: { description: 'List loaded extensions and built-in Scratch extension IDs.', properties: {}, required: [] },
    search_blocks: { description: 'Search live ScratchBlocks and loaded extensions for opcodes and syntax.', properties: { query: { type: 'string', description: 'Search keyword' } }, required: ['query'] },
    check_project: { description: 'Statically validate scripts for unknown opcodes, missing vars/lists/costumes.', properties: { sprite_name: { type: 'string' } }, required: [] },
    inspect_project_tree: { description: 'Return full project tree for Stage and all sprites.', properties: {}, required: [] },
    get_runtime_errors: { description: 'Get captured browser/runtime errors.', properties: { clear: { type: 'boolean' } }, required: [] },
    clear_runtime_errors: { description: 'Clear captured runtime error buffer.', properties: {}, required: [] },
    get_agent_logs: { description: 'Read recent BeaBea agent action logs.', properties: { limit: { type: 'number' }, level: { type: 'string' } }, required: [] },
    capture_stage_snapshot: { description: 'Capture a live PNG screenshot of the Stage.', properties: {}, required: [] },
    run_project: { description: 'Click the green flag to start the project.', properties: {}, required: [] },
    stop_project: { description: 'Stop all running scripts in the project.', properties: {}, required: [] },
    recall_output: { description: 'Read a truncated tool output saved in memory by ref ID.', properties: { id: { type: 'string' }, offset: { type: 'number' }, limit: { type: 'number' }, query: { type: 'string' } }, required: ['id'] },
    save_memory: { description: 'Save a durable project fact, convention, or decision to project memory.', properties: { category: { type: 'string', enum: ['fact', 'decision'] }, text: { type: 'string' } }, required: ['text'] },
    recall_memory: { description: 'Read saved project memory facts, decisions, and latest session digest.', properties: { query: { type: 'string' } }, required: [] }
  };

  var TOOL_DESCRIPTIONS = {
    get_sprite_data: 'Get full summary (scripts, block IDs, vars, lists, costumes, props) of a sprite.',
    get_sprite_scripts: 'Get only scripts (id, x, y, compact code) and revision of a sprite.',
    list_costumes: 'List costumes of a sprite.',
    get_costume: 'Get details (and SVG source for vector costumes) of a costume.',
    create_sprite: 'Create a new sprite with optional SVG costume.',
    delete_sprite: 'Delete a sprite by name.',
    rename_sprite: 'Rename a sprite.',
    select_sprite: 'Select a sprite in the editor.',
    add_blocks_dsl: 'PREFERRED: Add Scratch scripts using concise Scratch DSL.',
    add_blocks_xml: 'Fallback: Add Scratch blocks using raw Blockly XML.',
    replace_script: 'PREFERRED: Atomically replace one existing top-level script by block_id.',
    delete_block: 'Delete a block/stack by block_id.',
    clear_sprite_scripts: 'Remove all scripts from a sprite.',
    draw_costume: 'Draw or update a costume using SVG or drawing commands.',
    switch_costume: 'Switch a sprite to a named costume.',
    set_sprite_properties: 'Set x, y, size, direction, or visibility of a sprite.',
    create_variable: 'Create a variable on a sprite or Stage (is_global: true).',
    set_variable: 'Set the value of an existing variable.',
    get_variable: 'Read a variable value.',
    create_list: 'Create a list on a sprite or Stage with optional initial items.',
    set_list: 'Replace all items of an existing list.',
    get_list: 'Read a list value.',
    load_extension: 'Load a built-in extension ID or URL and return its blocks.',
    remove_extension: 'Unload an extension by ID.',
    add_comment: 'Add a workspace comment on a sprite.',
    present_plan: 'Present a structured engineering plan card for user approval.',
    set_checklist: 'Create or replace the live task checklist.',
    update_checklist_item: 'Update one task checklist item status.',
    test_project: 'Run the project for N frames/ms with optional simulated inputs and snapshot.',
    simulate_input: 'Send live keyboard or mouse input to the running project.'
  };

  function schemaFromToolEntry(name, schema) {
    var properties = {};
    var types = (schema && schema.types) || {};
    Object.keys(types).forEach(function (key) {
      var t = types[key];
      if (t === 'array') properties[key] = { type: 'array', items: {} };
      else if (t === 'string' || t === 'number' || t === 'boolean' || t === 'object') properties[key] = { type: t };
      else properties[key] = { type: 'string' };
    });
    // Ensure required fields exist in properties even if untyped in TOOL_SCHEMAS
    var req = Array.isArray(schema && schema.required) ? schema.required.slice() : [];
    req.forEach(function (k) {
      if (!properties[k]) properties[k] = { type: 'string' };
    });
    if (name === 'set_variable' && !properties.value) properties.value = { description: 'New value (string, number, or boolean)' };
    if (name === 'create_variable' && !properties.value) properties.value = { description: 'Initial value' };
    if (name === 'switch_costume' && !properties.costume) properties.costume = { description: 'Costume name or index' };
    if (name === 'present_plan') {
      if (properties.steps) properties.steps = { type: 'array', items: { type: 'object' } };
      if (properties.sprites) properties.sprites = { type: 'array', items: { type: 'object' } };
      if (properties.variables) properties.variables = { type: 'array', items: { type: 'object' } };
      if (properties.lists) properties.lists = { type: 'array', items: { type: 'object' } };
      if (properties.scripts) properties.scripts = { type: 'array', items: { type: 'object' } };
      if (properties.verification) properties.verification = { type: 'array', items: { type: 'string' } };
    }
    return {
      type: 'object',
      properties: properties,
      required: req
    };
  }

  function sanitizeSchemaForProvider(schema, providerId, lowerTypeArraysFn) {
    if (!schema || typeof schema !== 'object') return { type: 'object', properties: {} };
    var clone;
    try { clone = JSON.parse(JSON.stringify(schema)); } catch (e) { clone = { type: 'object', properties: {} }; }
    if (!clone.type) clone.type = 'object';
    if (clone.type === 'object' && !clone.properties) clone.properties = {};
    if (providerId === 'gemini' && typeof lowerTypeArraysFn === 'function') {
      clone = lowerTypeArraysFn(clone);
    }
    return clone;
  }

  function buildUnifiedToolDefs(opts) {
    opts = opts || {};
    var toolSchemas = opts.toolSchemas || {};
    var mcpServers = Array.isArray(opts.mcpServers) ? opts.mcpServers : [];
    var readOnlyMap = opts.readOnlyActions || {};
    var mode = String(opts.mode || 'code').toLowerCase();
    var onlyReadOnly = mode === 'ask' || mode === 'plan';
    var providerId = String(opts.providerId || '').toLowerCase();
    var lowerTypeArraysFn = opts.lowerTypeArrays;

    var defs = [];
    var seen = {};

    function pushDef(name, description, inputSchema) {
      if (!name || seen[name]) return;
      if (onlyReadOnly && !readOnlyMap[name] && name !== 'present_plan' && name !== 'save_memory' && name !== 'recall_memory') {
        return;
      }
      seen[name] = true;
      defs.push({
        name: name,
        description: String(description || name).slice(0, 400),
        inputSchema: sanitizeSchemaForProvider(inputSchema, providerId, lowerTypeArraysFn)
      });
    }

    Object.keys(EXTRA_TOOL_DEFS).forEach(function (name) {
      var d = EXTRA_TOOL_DEFS[name];
      pushDef(name, d.description, { type: 'object', properties: d.properties, required: d.required });
    });

    Object.keys(toolSchemas).forEach(function (name) {
      pushDef(name, TOOL_DESCRIPTIONS[name] || ('Execute ' + name), schemaFromToolEntry(name, toolSchemas[name]));
    });

    mcpServers.forEach(function (srv) {
      if (!srv || !srv.enabled || !Array.isArray(srv.tools)) return;
      srv.tools.forEach(function (tool) {
        if (!tool || !tool.name) return;
        var fullName = 'mcp__' + srv.id + '__' + tool.name;
        // OpenAI function names must match ^[a-zA-Z0-9_-]{1,64}$
        if (fullName.length > 64) return;
        pushDef(fullName, tool.description || ('MCP tool ' + tool.name), tool.inputSchema || { type: 'object', properties: {} });
      });
    });

    return defs;
  }

  function buildOpenAITools(opts) {
    return buildUnifiedToolDefs(opts).map(function (d) {
      return {
        type: 'function',
        function: {
          name: d.name,
          description: d.description,
          parameters: d.inputSchema
        }
      };
    });
  }

  function buildAnthropicTools(opts) {
    return buildUnifiedToolDefs(opts).map(function (d) {
      return {
        name: d.name,
        description: d.description,
        input_schema: d.inputSchema
      };
    });
  }

  function shouldUseNativeTools(opts) {
    opts = opts || {};
    var mode = opts.toolMode || 'auto';
    if (mode === 'xml') return false;
    var pid = String(opts.providerId || '').toLowerCase();
    var unsupported = opts.unsupportedMap || {};
    var cacheKey = pid + ':' + String(opts.modelId || '');
    if (unsupported[cacheKey]) return false;
    if (pid === 'pollinations' || pid === 'ondevice') return false;
    if (mode === 'native') return true;
    // 'auto' mode: enable native tool calling for standard tool-capable providers
    var capable = {
      openai: true,
      anthropic: true,
      gemini: true,
      deepseek: true,
      groq: true,
      openrouter: true,
      xai: true,
      mistral: true,
      kilogateway: true,
      kilogateway_apikey: true,
      lmstudio: true,
      ollama: true
    };
    return !!capable[pid];
  }

  function isToolSchemaRejectedError(errMsg) {
    return /\btools?\b.*\b(not supported|unsupported|invalid|unknown|unexpected|unrecognized)\b|\bfunction[_ ]call/i.test(String(errMsg || ''));
  }

  return {
    EXTRA_TOOL_DEFS: EXTRA_TOOL_DEFS,
    buildUnifiedToolDefs: buildUnifiedToolDefs,
    buildOpenAITools: buildOpenAITools,
    buildAnthropicTools: buildAnthropicTools,
    shouldUseNativeTools: shouldUseNativeTools,
    isToolSchemaRejectedError: isToolSchemaRejectedError
  };
});
