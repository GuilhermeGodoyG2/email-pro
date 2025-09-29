import React from 'react';

export const Sidebar = ({ children, className }) => (
  <div className={`flex flex-col h-full ${className}`}>
    {children}
  </div>
);

export const SidebarContent = ({ children, className }) => (
  <div className={`flex-1 overflow-auto ${className}`}>
    {children}
  </div>
);

export const SidebarGroup = ({ children, className }) => (
  <div className={`mb-4 ${className}`}>
    {children}
  </div>
);

export const SidebarGroupContent = ({ children, className }) => (
  <div className={className}>
    {children}
  </div>
);

export const SidebarGroupLabel = ({ children, className }) => (
  <h3 className={`text-sm font-medium text-gray-500 uppercase tracking-wider mb-2 ${className}`}>
    {children}
  </h3>
);

export const SidebarMenu = ({ children, className }) => (
  <ul className={`space-y-1 ${className}`}>
    {children}
  </ul>
);

export const SidebarMenuItem = ({ children }) => (
  <li>
    {children}
  </li>
);

export const SidebarMenuButton = ({ children, asChild, className }) => {
  if (asChild) {
    return React.cloneElement(children, { className });
  }
  return (
    <button className={className}>
      {children}
    </button>
  );
};

export const SidebarHeader = ({ children, className }) => (
  <div className={`p-4 border-b ${className}`}>
    {children}
  </div>
);

export const SidebarFooter = ({ children, className }) => (
  <div className={`p-4 border-t ${className}`}>
    {children}
  </div>
);

export const SidebarProvider = ({ children }) => (
  <div className="flex h-screen">
    {children}
  </div>
);

export const SidebarTrigger = ({ className }) => (
  <button className={`p-2 rounded-md hover:bg-gray-100 ${className}`}>
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="3" y1="12" x2="21" y2="12"></line>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
  </button>
);