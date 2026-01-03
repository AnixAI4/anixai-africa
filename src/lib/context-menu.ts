/**
 * Utility function to conditionally disable right-click based on environment
 * In development, right-click is enabled
 * In production, right-click is disabled
 */
export const handleContextMenu = (e: React.MouseEvent) => {
  if (process.env.NODE_ENV === 'production') {
    e.preventDefault();
  }
};

/**
 * Higher-order function that returns a context menu handler
 * This can be used directly in JSX
 */
export const createContextMenuHandler = () => {
  return (e: React.MouseEvent) => {
    if (process.env.NODE_ENV === 'production') {
      e.preventDefault();
    }
  };
};
