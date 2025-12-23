import { TreeStore, type TreeItem } from '@/lib/TreeStore';
import { bench, describe } from 'vitest';

type NodeEntry = TreeItem & { title: string };

interface TreeSpec {
    nodes: NodeEntry[];
    root: TreeItem['id'];
    leaves: TreeItem['id'][];
    sampleMiddle: TreeItem['id'];
}

const buildTree = (depth: number, width: number): TreeSpec => {
    if (depth < 1 || width < 1) throw new Error('depth and width must be >= 1');

    const nodes: NodeEntry[] = [];
    let currentLevel: NodeEntry[] = [];
    let idCounter = 1;

    const root: NodeEntry = { id: idCounter++, parent: null, title: 'root node' };
    nodes.push(root);
    currentLevel.push(root);

    for (let d = 1; d < depth; d++) {
        const nextLevel: NodeEntry[] = [];
        for (const p of currentLevel) {
            for (let w = 0; w < width; w++) {
                const n: NodeEntry = { id: idCounter, parent: p.id, title: `n-${idCounter}` };
                idCounter += 1;
                nodes.push(n);
                nextLevel.push(n);
            }
        }
        currentLevel = nextLevel;
    }

    const leaves = currentLevel.map((n) => n.id);
    return {
        nodes,
        leaves,
        root: root.id,
        sampleMiddle: nodes.find((x) => x.parent === root.id)?.id ?? root.id,
    };
};

const CONFIG = { depth: 6, width: 5 };

const tree = buildTree(CONFIG.depth, CONFIG.width);
const shared = new TreeStore(tree.nodes);

const selectLeaf = (idx = 0) => tree.leaves[Math.min(idx, tree.leaves.length - 1)] ?? tree.root;

const newStore = () => new TreeStore(tree.nodes);

let nextId = tree.nodes.length + 1;

describe('store benchmarks', () => {
    bench('children of root', () => shared.getChildren(tree.root));

    bench('children of middle node', () => shared.getChildren(tree.sampleMiddle));

    bench('all descendants of middle', () => shared.getAllChildren(tree.sampleMiddle));

    bench('all descendants of parent of deep leaf', () => {
        const p = shared.getItem(selectLeaf(10))?.parent ?? null;
        shared.getAllChildren(p);
    });

    bench('ancestors of deep leaf', () => shared.getAllParents(selectLeaf(10)));

    bench('add single node (fresh store)', () => {
        const s = newStore();
        s.addItem({ id: nextId++, parent: selectLeaf(), title: 'bnode' });
    });

    bench('update single node (fresh store)', () => {
        const s = newStore();
        const t = s.getItem(selectLeaf()) as NodeEntry;
        s.updateItem({ ...t, title: 'updated' });
    });

    bench('remove subtree (fresh store)', () => {
        const s = newStore();
        s.removeItem(tree.sampleMiddle);
    });

    bench('construct with dataset', () => newStore());
});
