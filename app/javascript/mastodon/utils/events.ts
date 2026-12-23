/**
 * Check if this composing: https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing
 * and https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event#keydown_events_with_ime
 */
export function isKeyComposing(event: React.KeyboardEvent) {
  return (
    event.nativeEvent.isComposing ||
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    event.nativeEvent.keyCode === 229
  );
}

/**
 * Whippy Edition: a mousedown handler for buttons beside a text field. Leaves
 * the focus, and with it a phone's keyboard, in the field.
 */
export function keepFocusOnMouseDown(event: { preventDefault: () => void }) {
  event.preventDefault();
}
