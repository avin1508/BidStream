import { AuctionRoomPage, BrowsePage, HomePage } from '../features/auctions/index.js'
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
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
