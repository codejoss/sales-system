import { createContext, useContext, useState, useEffect } from 'react'

const OperatorContext = createContext(null)

export function OperatorProvider({ children }) {
  const [operator, setOperator] = useState(() => {
    const saved = sessionStorage.getItem('printflow_operator')
    return saved ? JSON.parse(saved) : null
  })

  const login = (staffMember) => {
    setOperator(staffMember)
    sessionStorage.setItem('printflow_operator', JSON.stringify(staffMember))
  }

  const logout = () => {
    setOperator(null)
    sessionStorage.removeItem('printflow_operator')
  }

  return (
    <OperatorContext.Provider value={{ operator, login, logout }}>
      {children}
    </OperatorContext.Provider>
  )
}

export function useOperator() {
  const ctx = useContext(OperatorContext)
  if (!ctx) throw new Error('useOperator must be used within OperatorProvider')
  return ctx
}
