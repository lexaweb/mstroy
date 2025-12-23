
### Хранилище (TreeStore)

- Файл: `src/lib/TreeStore.ts`
- Поддерживаемый API:
    - `getAll(): T[]` — возвращает копию всех элементов;
    - `getItem(id: Id): T | undefined` — поиск по идентификатору;
    - `getChildren(id: Id | null): T[]` — прямые дочерние узлы;
    - `getAllChildren(id: Id | null): T[]` — все потомки рекурсивно;
    - `getAllParents(id: Id): T[]` — путь от узла вверх до корня (включая сам узел);
    - `addItem(item: T): void`, `updateItem(item: T): void`, `removeItem(id: Id): void` — операции мутации;
    - `hasChildren(id: Id | null): boolean` — быстро проверить наличие детей.

### Компонент грида

- Основная реализация: `src/components/AppGrid.vue` (использует `AgGridVue` и `TreeStore`).
- Для обратной совместимости в проекте присутствует легкая обёртка `src/components/Grid.vue`, которая мапит старые имена пропсов на новые.
- Пропсы (реализованные в `AppGrid.vue`):
    - `dataset` — массив узлов;
    - `headers` — объект заголовков колонок;
- Особенности отображения:
    - `treeData` + `getDataPath` для иерархии;
    - `autoGroupColumnDef` для маркировки строки как «Группа» или «Элемент»;
    - колонка номера строк с кастомным заголовком.

### Точка входа и регистрация

- `src/App.vue` — пример использования компонента (`<AppGrid :dataset="items" :headers="columnNames" />`).
- `src/main.ts` регистрирует требуемые модули AG Grid (community + tree/row numbers из enterprise, если нужны).

---

### Скрипты (npm)

- Установка зависимостей: `npm install`
- Dev‑сервер: `npm run dev`
- Сборка: `npm run build`
- Предпросмотр сборки: `npm run preview`
- Тесты: `npm run test` (Vitest)
- Бенчмарки: `npm run bench`

---