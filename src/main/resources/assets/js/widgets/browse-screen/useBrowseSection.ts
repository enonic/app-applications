import type { FilterQuery } from '@enonic/ui-kit';
import { useStore } from '@nanostores/preact';
import { useEffect } from 'preact/hooks';

import type { FilterStore } from '../../shared/filter';
import type { SelectionStore } from '../../shared/selection';
import {
  type BrowseListStatus,
  type BrowseRow,
  selectedItems,
  shownRowKey,
} from '../browse-list/browse-list';
import type { ActionContext } from '../browse-toolbar/actions';

export type BrowseSectionOptions<T extends { key: string }> = {
  /**
   * The row on show, read off the section's own sub-path. ! Passed in rather than read here: the shell owns
   * the url, so only the section can say which of its own paths names an item.
   */
  activeKey: string | undefined;
  /**
   * Navigation, the section's for the same reason: what a key looks like in the sub-path is its own. Both
   * `replace` — the active row moves with the arrow keys, and every step would land in the history.
   */
  openItem: (key: string) => void;
  closeItem: () => void;
  /**
   * Every item that exists, not a query's result: a tick whose key is absent is dropped on load. A
   * section that narrows on the server passes its page, so there a hidden row still loses its tick.
   */
  items: readonly T[];
  status: BrowseListStatus;
  /** The section's own stores, from `pages/<section>/model/`. */
  selection: SelectionStore;
  filter: FilterStore;
  /** Per-section narrowing cleared on leaving, beside the selection and query — a bucket filter. */
  resetOnLeave?: readonly { clear: () => void }[];
  /**
   * `items` after the section's own search, bucket filter and sort. Computed by the section rather than a
   * callback because it needs the intermediate result anyway — a filter's counts are taken over the
   * searched items. Narrowing is the section's business; rows, scope and handlers are this hook's.
   */
  visible: readonly T[];
  toRow: (item: T) => BrowseRow;
  /**
   * Rows for work in flight, above the list and outside the query — they are not items yet, so nothing can
   * search or sort them. `disabled` keeps them out of the selection and the keyboard cursor.
   */
  leadingRows?: readonly BrowseRow[];
  reload: () => void;
};

export type BrowseSection<T> = {
  rows: readonly BrowseRow[];
  /**
   * The item a row key names. ! What a double click resolves against: the two clicks under it move the
   * active row and the second clears it, so the action context no longer names the row that was hit.
   */
  itemAt: (key: string) => T | undefined;
  status: BrowseListStatus;
  activeKey: string | undefined;
  selectedKeys: ReadonlySet<string>;
  query: FilterQuery;
  context: ActionContext<T>;
  onQueryChange: (query: FilterQuery) => void;
  onSelectionChange: (keys: ReadonlySet<string>) => void;
  onActiveChange: (key: string | undefined) => void;
  onRefresh: () => void;
};

/**
 * Everything `BrowseScreen` needs, from a section's items and stores: rows, the action context, and the
 * handlers behind refresh, selection and the active row. The section keeps its data, mappers and actions.
 */
export function useBrowseSection<T extends { key: string }>({
  activeKey,
  openItem,
  closeItem,
  items,
  status,
  selection,
  filter,
  resetOnLeave,
  visible,
  toRow,
  leadingRows,
  reload,
}: BrowseSectionOptions<T>): BrowseSection<T> {
  const selectedKeys = useStore(selection.$selected);
  const query = useStore(filter.$query);

  useEffect(() => {
    return () => {
      selection.clear();
      filter.clear();
      resetOnLeave?.forEach((store) => store.clear());
    };
    // ? The stores outlive the page, so the cleanup only has to run when it unmounts.
  }, []);

  // ! A tick absent from `items` is dropped here; one `visible` leaves out stays. Only once loaded:
  // ! a load in flight or failed has no items.
  useEffect(() => {
    if (status !== 'ready') {
      return;
    }

    selection.retain(items.map(({ key }) => key));

    // The item on show is gone: the details move to the row ticked last, hidden or not.
    const shown = shownRowKey(selection.$selected.get(), undefined);
    if (
      activeKey !== undefined &&
      shown !== undefined &&
      !items.some(({ key }) => key === activeKey)
    ) {
      openItem(shown);
    }
    // ? Keyed on the load alone: a move of the active row is no reason to prune again.
  }, [items, status, selection]);

  return {
    rows: [...(leadingRows ?? []), ...visible.map(toRow)],
    itemAt: (key) => items.find((item) => item.key === key),
    status,
    activeKey,
    selectedKeys,
    query,
    context: {
      // ! Every tick, hidden ones too: a query hides rows without narrowing what an action
      // ! reaches. Content Studio acts on its whole selection the same way.
      selected: selectedItems(items, visible, selectedKeys),
      active: items.find(({ key }) => key === activeKey),
    },
    onQueryChange: filter.set,
    onSelectionChange: (keys) => {
      selection.replace([...keys]);

      // The details column follows the selection: it stays on a row that is ticked, and moves to
      // the row ticked last when it is not. Ticking therefore never leaves it on a row from before.
      const shown = shownRowKey(keys, activeKey);
      if (shown !== undefined && shown !== activeKey) {
        openItem(shown);
      }
    },
    onActiveChange: (key) => {
      if (key === undefined) {
        closeItem();
        return;
      }

      openItem(key);
    },
    onRefresh: () => {
      selection.clear();
      reload();
    },
  };
}
