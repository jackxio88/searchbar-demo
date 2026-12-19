/** Keyboard shortcut legend shown with the search box and floating search modal. */
export function SearchHotkeys() {
  return (
    <div className="search-footer">
      <span className="search-footer-hint"><kbd>↑</kbd><kbd>↓</kbd> to move</span>
      <span className="search-footer-hint"><kbd>↵</kbd> to open</span>
      <span className="search-footer-hint"><kbd>1</kbd>-<kbd>9</kbd> to pick</span>
      <span className="search-footer-hint"><kbd>Esc</kbd> to close</span>
    </div>
  );
}
