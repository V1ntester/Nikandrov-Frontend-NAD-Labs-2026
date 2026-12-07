import { Provider } from 'react-redux';
import { store } from './store';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import SmrDetailsPage from './pages/SmrDetailsPage.tsx';
import LoginPage from './pages/LoginPage';
import AddSmrPage from './pages/AddSmrPage';
import SmrGridPage from './pages/SmrGridPage.tsx';
import './styles/style.css'

const router = createBrowserRouter([
  {
    path: '/',
    element: <SmrGridPage/>
  },
  {
    path: '/smr/:id',
    element: <SmrDetailsPage/>
  },
  {
    path: '/adding',
    element: <AddSmrPage />
  },
  {
    path: '/login',
    element: <LoginPage />
  }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router}/>
    </Provider>
  </StrictMode>,
)
