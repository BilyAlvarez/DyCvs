import { createContext, useContext } from 'react';

export const ShowErrorsContext = createContext(false);

export const useShowErrors = () => useContext(ShowErrorsContext);
