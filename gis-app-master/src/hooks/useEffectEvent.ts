import { useCallback, useEffect, useRef } from "react";

export const useEffectEvent = <A extends unknown[], R>(fn: (...args: A) => R) => {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  return useCallback((...args: A) => ref.current(...args), []);
};

export default useEffectEvent;
