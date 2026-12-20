import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} · ThandAlert` : 'ThandAlert — AI-Powered Cold Wave Emergency Assistance';
    return () => {
      document.title = previous;
    };
  }, [title]);
}
