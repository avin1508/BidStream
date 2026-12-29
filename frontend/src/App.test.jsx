import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import App from './App.jsx'
import { store } from './app/store.js'

test('starts on the home page with the header', () => {
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  )
  expect(screen.getByRole('link', { name: 'BidStream' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument()
})
