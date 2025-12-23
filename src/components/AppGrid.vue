<template>
    <section class="tree-grid">
        <AgGridVue
            class="tree-grid__table"
            animateRows
            treeData
            :columnDefs="colDefs"
            :autoGroupColumnDef="groupCol"
            :rowData="rows"
            :getDataPath="resolvePath"
            :rowNumbers="seqColumn"
        />
    </section>
</template>

<script setup lang="ts" generic="T extends TreeItem">
import { computed } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import type { ValueGetterParams } from 'ag-grid-community';
import { TreeStore, type TreeItem } from '@/lib/TreeStore';

const { dataset, headers } = defineProps<{
    dataset: T[];
    headers: { [K in keyof Omit<T, 'id' | 'parent'>]: string };
}>();

const tree = new TreeStore<T>(dataset);
const rows = computed(() => tree.getAll());

const colDefs = computed(() =>
    Object.entries(headers).map(([key, title]) => ({
        headerName: title,
        valueGetter: (p: ValueGetterParams<T>) => (p.data ? (p.data as any)[key] : ''),
        flex: 1,
        minWidth: 280,
    }))
);

const groupCol = {
    headerName: 'Категория',
    valueGetter: (p: ValueGetterParams<T>) => {
        if (!p.data) return '';
        const id = (p.data as any).id;
        return `${tree.hasChildren(id) ? 'Группа' : 'Элемент'} (id: ${id})`;
    },
    cellRendererParams: { suppressCount: true },
    minWidth: 300,
};

const resolvePath = (row: TreeItem) =>
    tree.getAllParents(row.id).reverse().map((r) => String(r.id));

class SeqHeader {
    private node: HTMLElement;
    constructor() {
        this.node = document.createElement('strong');
        this.node.textContent = '№';
    }
    getGui() {
        return this.node;
    }
}

const seqColumn = {
    minWidth: 70,
    headerComponent: SeqHeader,
};
</script>

<style scoped>
.tree-grid {
    width: 100%;
    height: 100%;
    padding: 0.25rem;
}

.tree-grid__table {
    width: 100%;
    height: 100%;
}
</style>
