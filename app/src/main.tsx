import { Provider } from 'react-redux';
import { store } from './store';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, createHashRouter, RouterProvider } from 'react-router-dom'
import SmrDetailsPage from './pages/SmrDetailsPage.tsx';
import LoginPage from './pages/LoginPage';
import AddSmrPage from './pages/AddSmrPage';
import SmrGridPage from './pages/SmrGridPage.tsx';
import Layout from './components/layout/Layout';
import { PAGES_DEMO } from './modules/mock';
import './styles/style.css'

const createRouter = PAGES_DEMO ? createHashRouter : createBrowserRouter;
const demoNotice = (
  <Layout>
    <article className="cards-block">
      <div className="container">
        <h2 className="page-title">Демонстрационная версия</h2>
        <p>Вход и добавление реакторов доступны в версии с подключённым сервером.</p>
      </div>
    </article>
  </Layout>
);

const router = createRouter([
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
    element: PAGES_DEMO ? demoNotice : <AddSmrPage />
  },
  {
    path: '/login',
    element: PAGES_DEMO ? demoNotice : <LoginPage />
  }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router}/>
    </Provider>
  </StrictMode>,
)
