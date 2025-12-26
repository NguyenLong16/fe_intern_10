import React, { createContext, useContext, useState } from 'react';

/**
 * Context để track sidebar transition state
 * Giúp các components con biết khi nào sidebar đang transition để tối ưu rendering
 */
const SidebarContext = createContext({
    isTransitioning: false,
    setIsTransitioning: () => { },
});

export const useSidebarTransition = () => useContext(SidebarContext);

export const SidebarProvider = ({ children }) => {
    const [isTransitioning, setIsTransitioning] = useState(false);

    return (
        <SidebarContext.Provider value={{ isTransitioning, setIsTransitioning }}>
            {children}
        </SidebarContext.Provider>
    );
};
