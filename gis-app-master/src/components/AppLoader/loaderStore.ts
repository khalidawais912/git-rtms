type Listener = (pending: number) => void;

let pending = 0;
const listeners = new Set<Listener>();

const emit = () => listeners.forEach((l) => l(pending));

export const holdAppLoader = () => {
  pending += 1;
  emit();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    pending = Math.max(0, pending - 1);
    emit();
  };
};

export const getPendingLoads = () => pending;

export const subscribeAppLoader = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

let session = true;
let started = 0;
let finished = 0;
let inFlight = 0;
let lastActivity = 0;

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

export const beginRequestSession = () => {
  session = true;
  started = inFlight;
  finished = 0;
  lastActivity = now();
};

export const endRequestSession = () => {
  session = false;
};

export const requestStarted = () => {
  if (!session) return false;
  started += 1;
  inFlight += 1;
  lastActivity = now();
  return true;
};

export const requestFinished = () => {
  inFlight = Math.max(0, inFlight - 1);
  finished = Math.min(started, finished + 1);
  lastActivity = now();
};

export const getRequestState = () => ({ started, finished, inFlight, lastActivity });

let overlay = true;
const overlayListeners = new Set<() => void>();

export const setAppLoaderVisible = (visible: boolean) => {
  if (overlay === visible) return;
  overlay = visible;
  overlayListeners.forEach((l) => l());
};

export const isAppLoaderVisible = () => overlay;

export const subscribeAppLoaderVisible = (listener: () => void) => {
  overlayListeners.add(listener);
  return () => {
    overlayListeners.delete(listener);
  };
};
