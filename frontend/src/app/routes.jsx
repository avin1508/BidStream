import { AuctionRoomPage, BrowsePage, HomePage } from '../features/auctions/index.js'
import { LoginPage, SignupPage } from '../features/auth/index.js'
import { AppLayout } from './AppLayout.jsx'
import { NotFoundPage } from './NotFoundPage.jsx'

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'auctions', element: <BrowsePage /> },
      { path: 'auctions/:id', element: <AuctionRoomPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'signup', element: <SignupPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
