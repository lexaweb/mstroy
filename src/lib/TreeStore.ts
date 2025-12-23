export type Id = string | number;

export type TreeItem = { id: Id; parent: Id | null } & Record<string, unknown>;

export class TreeStore<T extends TreeItem> {
    private storeById: Map<Id, T>;
    private indexByParent: Map<Id | null, Set<Id>>;

    private attachChild(parentId: Id | null, childId: Id) {
        const bucket = this.indexByParent.get(parentId);
        if (bucket) bucket.add(childId);
        else this.indexByParent.set(parentId, new Set([childId]));
    }

    private detachChild(parentId: Id | null, childId: Id) {
        const bucket = this.indexByParent.get(parentId);
        if (!bucket || !bucket.delete(childId)) {
            throw new Error(`no child ${childId} found for parent ${parentId}`);
        }
    }

    constructor(items: T[]) {
        this.storeById = new Map();
        this.indexByParent = new Map();

        for (const it of items) this.addItem(it);
    }

    getAll(): T[] {
        return Array.from(this.storeById.values());
    }

    getItem(id: Id): T | undefined {
        return this.storeById.get(id);
    }

    getChildren(id: Id | null): T[] {
        const ids = this.indexByParent.get(id);
        if (!ids) return [];
        const result: T[] = [];
        for (const i of ids) {
            const it = this.getItem(i);
            if (it) result.push(it);
        }
        return result;
    }

    hasChildren(id: Id | null) {
        return (this.indexByParent.get(id)?.size ?? 0) > 0;
    }

    getAllChildren(id: Id | null): T[] {
        const start = this.indexByParent.get(id);
        if (!start) return [];

        const out: T[] = [];
        const queue: Id[] = [...start];

        while (queue.length) {
            const cur = queue.shift()!;
            const node = this.getItem(cur);
            if (!node) continue;
            out.push(node);
            const kids = this.indexByParent.get(cur);
            if (kids && kids.size) queue.push(...kids.values());
        }

        return out;
    }

    getAllParents(id: Id): T[] {
        const out: T[] = [];
        let cur = this.getItem(id);
        while (cur) {
            out.push(cur);
            if (cur.parent === null || cur.parent === undefined) break;
            cur = this.getItem(cur.parent);
        }
        return out;
    }

    addItem(item: T): void {
        if (this.storeById.has(item.id)) {
            throw new Error(`already have item with id ${item.id}`);
        }
        this.storeById.set(item.id, item);
        this.attachChild(item.parent, item.id);
    }

    updateItem(itemToUpdate: T): void {
        const existing = this.getItem(itemToUpdate.id);
        if (!existing) throw new Error(`no item with id ${itemToUpdate.id}`);

        this.storeById.set(itemToUpdate.id, itemToUpdate);

        const oldParent = existing.parent;
        const newParent = itemToUpdate.parent;

        if (oldParent !== newParent) {
            this.detachChild(oldParent, itemToUpdate.id);
            this.attachChild(newParent, itemToUpdate.id);
        }
    }

    removeItem(id: Id): void {
        const root = this.getItem(id);
        if (!root) throw new Error(`no item with id ${id}`);

        this.detachChild(root.parent, root.id);

        const toDelete: Id[] = [id];
        for (let i = 0; i < toDelete.length; i++) {
            const cur: Id = toDelete[i]!;
            const kids = this.indexByParent.get(cur);
            if (kids && kids.size) toDelete.push(...kids.values());
        }

        for (const delId of toDelete) {
            this.storeById.delete(delId);
            this.indexByParent.delete(delId);
        }
    }
}
