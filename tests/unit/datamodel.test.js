import { describe, it, expect } from 'vitest';
import { build, trailOf, neighbors, findField } from '../../src/lib/datamodel.js';
const KG = {
  tables: {
    EKKO: { t: 'PO header', f: [['MANDT', 'Client'], ['EBELN', 'PO'], ['BUKRS', 'Company code']], ck: { BUKRS: 'T001', MANDT: 'T000' }, s: [] },
    EKPO: { t: 'PO item', key: ['EBELN', 'EBELP'], f: [['EBELN', 'Purchasing document number'], ['EBELP', 'Item number of purchasing document'], ['MATNR', 'Material']], ck: { EBELN: 'EKKO' }, s: [] },
    MATDOC: { t: 'Material document', key: ['MBLNR'], f: [['MBLNR', 'Doc'], ['EBELN', 'Purchase order'], ['EBELP', 'Purchase order item'], ['MATNR', 'Material']], s: [] },
    T001: { t: 'Company codes', f: [['BUKRS', 'Company code']], s: [] },
  },
  tcodes: { ME21N: { t: 'Create PO', tb: [['EKKO', '', ['EBELN']], ['EKPO', '', ['EBELN']]] } },
  scenarios: [{ id: 'p2p', title: 'Buy', steps: [{ t: 'PO', tc: 'ME21N', tb: [['EKPO', ['EBELN', 'EBELP', 'MATNR'], '']] }, { t: 'Note', tc: '' }, { t: 'GR', tc: 'MIGO', tb: [['MATDOC', ['MBLNR', 'EBELN', 'EBELP'], '']] }] }],
};
describe('data model', () => {
  const M = build(KG);
  it('reads check-table links, skipping the client and tables outside the guide', () => {
    expect(M.out.EKKO).toEqual([['BUKRS', 'T001']]);
    expect(M.inn.EKKO).toEqual([['EKPO', 'EBELN']]);
    expect(M.writers.EKPO).toEqual([['ME21N', 'Create PO']]);
  });
  it('links scenario steps through the fields they share, skipping steps without tables', () => {
    const tr = trailOf(KG.scenarios[0], KG.tables);
    expect(tr[2].links).toEqual([{ from: 'EKPO', to: 'MATDOC', via: ['EBELN', 'EBELP'] }]);
    expect(M.scen).toEqual([{ id: 'p2p', title: 'Buy' }]);
  });
  it('lists neighbours of a table with link kinds', () => {
    const n = neighbors(M, 'EKPO');
    expect(n.find(x => x.t === 'EKKO').kinds).toEqual(['out']);
    expect(n.find(x => x.t === 'MATDOC')).toMatchObject({ kinds: ['trail'], via: ['EBELN', 'EBELP'] });
  });
  it('does not link fields that share a name but not a meaning', async () => {
    const { sameField } = await import('../../src/lib/datamodel.js');
    const T = { BKPF: { f: [['BELNR', 'Accounting document number']] }, RBKP: { f: [['BELNR', 'Invoice document number']] }, EKPO: { f: [['EBELN', 'Purchasing document number']] }, RSEG: { f: [['EBELN', 'Purchase order']] } };
    expect(sameField(T, 'BKPF', 'RBKP', 'BELNR')).toBe(false);
    expect(sameField(T, 'EKPO', 'RSEG', 'EBELN')).toBe(true);
  });
  it('does not carry a key both tables own (two different documents)', async () => {
    const { carried } = await import('../../src/lib/datamodel.js');
    const T = { BKPF: { key: ['BUKRS', 'BELNR', 'GJAHR'], f: [['BELNR', 'Accounting document number']] }, ACDOCA: { key: ['RBUKRS', 'BELNR'], f: [['BELNR', 'Accounting document number']] } };
    expect(carried(T, 'ACDOCA', 'BKPF')).toEqual([]);
  });
  it('finds tables holding a field', () => {
    expect(findField(M, 'ebeln')[0][0]).toBe('EBELN');
    expect(findField(M, 'ebeln')[0][1].map(x => x[0])).toEqual(['EKKO', 'EKPO', 'MATDOC']);
    expect(findField(M, 'EBE').map(x => x[0])).toEqual(['EBELN', 'EBELP']);
  });
});
