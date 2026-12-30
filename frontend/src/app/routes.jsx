import {
  AdminAuctionsPage,
  AdminLayout,
  AdminOverviewPage,
  AdminUsersPage,
} from '../features/admin/index.js'
import { AuctionRoomPage, BrowsePage, HomePage } from '../features/auctions/index.js'
import { LoginPage, SignupPage } from '../features/auth/index.js'
import { MyBidsPage } from '../features/bidding/index.js'
import { NotificationsPage } from '../features/notifications/index.js'
import { CreateListingPage, SellerDashboardPage } from '../features/seller/index.js'
import { WalletPage } from '../features/wallet/index.js'
import { WatchlistPage } from '../features/watchlist/index.js'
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
      { path: 'me/bids', element: <MyBidsPage /> },
      { path: 'me/watchlist', element: <WatchlistPage /> },
      { path: 'wallet', element: <WalletPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'sell', element: <SellerDashboardPage /> },
      { path: 'sell/new', element: <CreateListingPage /> },
      {
        path: 'admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminOverviewPage /> },
          { path: 'auctions', element: <AdminAuctionsPage /> },
          { path: 'users', element: <AdminUsersPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
