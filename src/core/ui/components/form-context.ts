import { createContext } from 'react';

export interface FormContextValue {
  /** Called by fields that are not native inputs when the user changes them. */
  changed: () => void;
  /** The label of the keyboard's Enter key in a form that Enter submits. */
  enterKeyHint?: 'done';
}

/** What a `Sheet` tells the fields in it, and what they tell the sheet. Without a sheet nothing happens. */
export const FormContext = createContext<FormContextValue>({ changed: () => {} });
