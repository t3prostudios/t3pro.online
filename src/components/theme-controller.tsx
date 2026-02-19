'use client';

import { useEffect } from 'react';

/**
 * ThemeController handles dynamic theme switching based on PST time.
 * Light theme: 6:00 AM to 6:00 PM PST
 * Dark theme: 6:00 PM to 6:00 AM PST
 */
export function ThemeController() {
  useEffect(() => {
    const updateTheme = () => {
      try {
        const now = new Date();
        // Get the current hour in Pacific Time (America/Los_Angeles)
        const pstString = now.toLocaleString("en-US", {
          timeZone: "America/Los_Angeles",
          hour: "numeric",
          hour12: false,
        });
        const pstHour = parseInt(pstString, 10);

        // Light theme: 6 AM (inclusive) to 6 PM (exclusive)
        const isLight = pstHour >= 6 && pstHour < 18;
        
        if (isLight) {
          document.documentElement.classList.remove('dark');
        } else {
          document.documentElement.classList.add('dark');
        }
      } catch (error) {
        // Fallback to dark mode if timezone calculation fails
        document.documentElement.classList.add('dark');
      }
    };

    // Run immediately on mount
    updateTheme();
    
    // Check every minute to handle transitions while the page is open
    const interval = setInterval(updateTheme, 60000);
    return () => clearInterval(interval);
  }, []);

  return null;
}
