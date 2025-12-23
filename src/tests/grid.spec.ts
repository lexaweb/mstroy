import Grid from '@/components/Grid.vue';
import type { TreeItem } from '@/lib/TreeStore';
import { mount, type VueWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';

const AgGridShim = defineComponent({
    name: 'AgGridShim',
    props: {
        columnDefs: { type: Array, required: true },
        autoGroupColumnDef: { type: Object, required: true },
        rowData: { type: Array, required: true },
        getDataPath: { type: Function, required: true },
        rowNumbers: { type: Object, required: true },
        treeData: { type: Boolean, default: false },
        animateRows: { type: Boolean, default: false },
    },
    setup(_, { slots }) {
        return () => h('section', { class: 'ag-shim' }, slots.default?.());
    },
});

const demoItems: TreeItem[] = [
    { id: 1, parent: null, label: 'Айтем 1' },
    { id: '91064cee', parent: 1, label: 'Айтем 2' },
    { id: 3, parent: 1, label: 'Айтем 3' },
    { id: 4, parent: '91064cee', label: 'Айтем 4' },
    { id: 5, parent: '91064cee', label: 'Айтем 5' },
    { id: 6, parent: '91064cee', label: 'Айтем 6' },
    { id: 7, parent: 4, label: 'Айтем 7' },
    { id: 8, parent: 4, label: 'Айтем 8' },
];

const labels = { label: 'Название' };

type GridPropsShape = {
    columnDefs: Array<{ headerName?: string; valueGetter: (p: { data?: TreeItem }) => unknown }>;
    autoGroupColumnDef: { valueGetter: (p: { data?: TreeItem }) => string };
    rowData: TreeItem[];
    getDataPath: (data: TreeItem) => string[];
    rowNumbers: { minWidth?: number; headerComponent: new () => { getGui(): HTMLElement } };
    treeData?: boolean;
    animateRows?: boolean;
};

const createWrapper = () =>
    mount(Grid, {
        props: { items: demoItems, columnNames: labels },
        global: { stubs: { AgGridVue: AgGridShim } },
    });

const readShimProps = (w: VueWrapper): GridPropsShape => w.findComponent(AgGridShim).props() as GridPropsShape;

describe('tree grid component', () => {
    it('forwards rows and column definitions correctly', () => {
        const w = createWrapper();
        const props = readShimProps(w);

        expect(props.rowData).toEqual(demoItems);
        expect(props.columnDefs).toHaveLength(Object.keys(labels).length);

        const col = props.columnDefs[0]!;
        const row = demoItems[0]!;

        expect(col.headerName).toBe('Название');
        const result = col.valueGetter({ data: row });
        expect(result).toBe(row.label);
    });

    it('distinguishes groups and leaves in group column', () => {
        const w = createWrapper();
        const { autoGroupColumnDef } = readShimProps(w);

        const root = autoGroupColumnDef.valueGetter({ data: demoItems[0]! });
        const leaf = autoGroupColumnDef.valueGetter({ data: demoItems[6]! });

        expect(root).toBe('Группа (id: 1)');
        expect(leaf).toBe('Элемент (id: 7)');
    });

    it('computes path from root to node', () => {
        const w = createWrapper();
        const { getDataPath } = readShimProps(w);

        expect(getDataPath(demoItems[6]!)).toEqual(['1', '91064cee', '4', '7']);
        expect(getDataPath(demoItems[0]!)).toEqual(['1']);
    });

    it('exposes numbering column and grid flags', () => {
        const props = readShimProps(createWrapper());
        expect(props.treeData).toBe(true);
        expect(props.animateRows).toBe(true);
        expect(props.rowNumbers.minWidth).toBe(70);

        const header = new props.rowNumbers.headerComponent();
        expect(header.getGui().textContent).toBe('№');
    });
});
