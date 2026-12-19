import { describe, it, expect } from 'vitest';
import { runExportCtlCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-export-ctl-check v2 compliance', () => {
  it('blocks unlicensed dual-use shipment', () => {
    const res = runExportCtlCheckV2(
      { docId: 'EX-1', text: 'Dual-use shipment', fields: { dualUseControlled: true, hasExportLicense: false } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.passedDeterministicGate).toBe(false);
  });
});
