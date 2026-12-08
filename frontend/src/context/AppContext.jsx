import { useState } from 'react';
import { AppContext } from './contextInstance';

const DEFAULT_APP_CONFIG = {
  appName: 'AppTemplate',
  appSubtitle: 'Reusable Full-Stack Starter',
  resourceSingular: 'Item',
  resourcePlural: 'Items',
};

export function AppProvider({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <AppContext.Provider
      value={{
        appConfig: DEFAULT_APP_CONFIG,
        sidebarOpen,
        toggleSidebar,
        closeSidebar,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
