import { createContext, useContext, useRef, useCallback } from 'react';

const ScrollContext = createContext(null);

export function ScrollProvider({ children }) {
  // Store scroll positions keyed by pathname
  const positions = useRef({});

  const saveScroll = useCallback((pathname, scrollTop) => {
    positions.current[pathname] = scrollTop;
  }, []);

  const getScroll = useCallback((pathname) => {
    return positions.current[pathname] || 0;
  }, []);

  const clearScroll = useCallback((pathname) => {
    delete positions.current[pathname];
  }, []);

  return (
    <ScrollContext.Provider value={{ saveScroll, getScroll, clearScroll }}>
      {children}
    </ScrollContext.Provider>
  );
}

export function useScrollRestore() {
  return useContext(ScrollContext);
}