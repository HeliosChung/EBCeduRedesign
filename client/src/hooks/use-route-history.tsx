import { createContext, useContext, ReactNode, useRef, useEffect } from 'react';
import { useLocation } from 'wouter';

interface RouteHistoryContextType {
  previousRoute: string;
  goBack: () => void;
}

const RouteHistoryContext = createContext<RouteHistoryContextType>({
  previousRoute: '/',
  goBack: () => {}
});

export function useRouteHistory() {
  return useContext(RouteHistoryContext);
}

interface RouteHistoryProviderProps {
  children: ReactNode;
}

export function RouteHistoryProvider({ children }: RouteHistoryProviderProps) {
  const [location, setLocation] = useLocation();
  const previousRouteRef = useRef('/');
  
  useEffect(() => {
    return () => {
      // Store current location as previous when component unmounts or location changes
      previousRouteRef.current = location;
    };
  }, [location]);
  
  const goBack = () => {
    // Try browser history first
    if (window.history.length > 1) {
      window.history.back();
    } else {
      // Fallback to internal route tracking
      const prev = previousRouteRef.current;
      // If no previous route or same as current, go to home
      if (!prev || prev === location) {
        setLocation('/');
      } else {
        setLocation(prev);
      }
    }
  };
  
  return (
    <RouteHistoryContext.Provider value={{ 
      previousRoute: previousRouteRef.current, 
      goBack 
    }}>
      {children}
    </RouteHistoryContext.Provider>
  );
}