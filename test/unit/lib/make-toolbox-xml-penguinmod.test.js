/**
 * @jest-environment jsdom
 */

import makeToolboxXML from '../../../src/lib/make-toolbox-xml';
import {setAdvancedBlocks} from '../../../src/lib/mw-advanced-blocks';

beforeEach(() => {
    localStorage.clear();
});

test('PenguinMod native blocks are hidden by default', () => {
    const toolbox = makeToolboxXML(false, false);

    expect(toolbox).not.toContain('type="operator_notequal"');
    expect(toolbox).not.toContain('type="operator_lerpFunc"');
    expect(toolbox).not.toContain('type="operator_constrainnumber"');
    expect(toolbox).not.toContain('type="sensing_keyhit"');
    expect(toolbox).not.toContain('type="sensing_set_of"');
});

test('Advanced Blocks Mode reveals supported PenguinMod native blocks', () => {
    setAdvancedBlocks(true);
    const toolbox = makeToolboxXML(false, false);

    expect(toolbox).toContain('type="operator_notequal"');
    expect(toolbox).toContain('type="operator_lerpFunc"');
    expect(toolbox).toContain('type="operator_constrainnumber"');
    expect(toolbox).toContain('type="sensing_keyhit"');
    expect(toolbox).toContain('type="sensing_set_of"');
});
