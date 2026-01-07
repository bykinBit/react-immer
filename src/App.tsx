import { useState } from 'react'
import { produce } from './immer';
const baseState = {
  list: ['1'],
  ids: []
}
const nextState = produce(baseState, (draftState: { list: string[]; }) => {
  draftState.list.push('2')
})
console.log(baseState)
console.log(nextState)
function App() {
  return (
    <>
      <div>dkdk</div>
    </>
  )
}

export default App
