import { TreeStore, type TreeItem } from '@/lib/TreeStore';
import { describe, expect, it } from 'vitest';

const fixtures: TreeItem[] = [
    { id: 1, parent: null, label: 'Айтем 1' },
    { id: '91064cee', parent: 1, label: 'Айтем 2' },
    { id: 3, parent: 1, label: 'Айтем 3' },
    { id: 4, parent: '91064cee', label: 'Айтем 4' },
    { id: 5, parent: '91064cee', label: 'Айтем 5' },
    { id: 6, parent: '91064cee', label: 'Айтем 6' },
    { id: 7, parent: 4, label: 'Айтем 7' },
    { id: 8, parent: 4, label: 'Айтем 8' },
];

const makeStore = () => new TreeStore(fixtures);
const extractIds = (arr: TreeItem[]) => arr.map((x) => x.id).sort();

describe('tree storage', () => {
    describe('read API', () => {
        it('getAll provides a copy of items', () => {
            const st = makeStore();
            const all = st.getAll();

            expect(all).toEqual(fixtures);
            expect(all).not.toBe(fixtures);
        });

        it('getItem resolves existing and unknown ids', () => {
            const st = makeStore();
            expect(st.getItem(1)?.label).toBe('Айтем 1');
            expect(st.getItem('91064cee')?.label).toBe('Айтем 2');
            expect(st.getItem(999)).toBeUndefined();
        });
    });

    describe('navigation', () => {
        it('getChildren returns direct children', () => {
            const st = makeStore();
            expect(extractIds(st.getChildren(1))).toEqual(['91064cee', 3].sort());
            expect(extractIds(st.getChildren('91064cee'))).toEqual([4, 5, 6].sort());
            expect(extractIds(st.getChildren(4))).toEqual([7, 8].sort());
            expect(st.getChildren(7)).toEqual([]);
        });

        it('getAllChildren collects every descendant', () => {
            const st = makeStore();
            expect(extractIds(st.getAllChildren(1))).toEqual(['91064cee', 3, 4, 5, 6, 7, 8].sort());
            expect(extractIds(st.getAllChildren('91064cee'))).toEqual([4, 5, 6, 7, 8].sort());
            expect(extractIds(st.getAllChildren(4))).toEqual([7, 8].sort());
            expect(st.getAllChildren(8)).toEqual([]);
        });

        it('getAllParents returns node up to top', () => {
            const st = makeStore();
            expect(st.getAllParents(7).map((n) => n.id)).toEqual([7, 4, '91064cee', 1]);
            expect(st.getAllParents(1).map((n) => n.id)).toEqual([1]);
            expect(st.getAllParents(999)).toEqual([]);
        });
    });

    describe('mutations', () => {
        it('adds nodes and reflects them in children and getAll', () => {
            const st = makeStore();
            st.addItem({ id: 9, parent: 3, label: 'Айтем 9' });
            expect(st.getItem(9)).toMatchObject({ id: 9, parent: 3, label: 'Айтем 9' });
            expect(st.getChildren(3).map((i) => i.id)).toContain(9);
            expect(st.getAll()).toHaveLength(fixtures.length + 1);
        });

        it('rejects duplicate ids on add', () => {
            const st = makeStore();
            expect(() => st.addItem({ id: 1, parent: null, label: 'Дубликат' })).toThrowError();
        });

        it('can add new roots', () => {
            const st = makeStore();
            st.addItem({ id: 'root', parent: null, label: 'Новый корень' });
            expect(st.getChildren(null).map((i) => i.id)).toContain('root');
            expect(st.getItem('root')?.parent).toBeNull();
        });

        it('moving node between parents updates indices', () => {
            const st = makeStore();
            st.updateItem({ id: 3, parent: '91064cee', label: 'Айтем 3 изменён' });

            expect(st.getItem(3)).toMatchObject({ parent: '91064cee', label: 'Айтем 3 изменён' });
            expect(st.getChildren(1).map((i) => i.id)).not.toContain(3);
            expect(st.getChildren('91064cee').map((i) => i.id)).toContain(3);
        });

        it('rename without moving keeps siblings', () => {
            const st = makeStore();
            st.updateItem({ id: 4, parent: '91064cee', label: 'Айтем 4 переименован' });
            const siblings = st.getChildren('91064cee').map((i) => i.id);
            expect(st.getItem(4)?.label).toBe('Айтем 4 переименован');
            expect(siblings).toContain(4);
            expect(siblings.length).toBe(3);
        });

        it('update throws for unknown item', () => {
            const st = makeStore();
            expect(() => st.updateItem({ id: 999, parent: null, label: 'Не существует' } as TreeItem)).toThrowError();
        });

        it('removeItem deletes subtree and updates state', () => {
            const st = makeStore();
            st.removeItem('91064cee');

            expect(extractIds(st.getAll())).toEqual([1, 3].sort());
            ['91064cee', 4, 5, 6, 7, 8].forEach((id) => expect(st.getItem(id)).toBeUndefined());
            expect(st.getChildren(1).map((i) => i.id)).toEqual([3]);
        });

        it('removeItem throws for missing id', () => {
            const st = makeStore();
            expect(() => st.removeItem(999)).toThrowError();
        });
    });
});
