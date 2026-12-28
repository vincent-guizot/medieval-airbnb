'use client';

import { createContext, useContext } from 'react';

export const NoticeContext = createContext({
  notice: null,
  notify: () => {},
});

export function useNotice() {
  return useContext(NoticeContext);
}
