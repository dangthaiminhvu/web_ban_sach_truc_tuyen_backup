import { createContext, useState, useContext, type ReactNode } from "react";

type SplashContextType = {
  homeLoaded: boolean;
  setHomeLoaded: (val: boolean) => void;
};

const SplashContext = createContext<SplashContextType>({
  homeLoaded: false,
  setHomeLoaded: () => {},
});

export const SplashProvider = ({ children }: { children: ReactNode }) => {
  const [homeLoaded, setHomeLoaded] = useState(false);
  return (
    <SplashContext.Provider value={{ homeLoaded, setHomeLoaded }}>
      {children}
    </SplashContext.Provider>
  );
};

export const useSplash = () => useContext(SplashContext);
