import { createContext } from 'react'

/** The context object lives in its own file so AuthContext.jsx exports only components (fast refresh). */
export const AuthContext = createContext(null)
