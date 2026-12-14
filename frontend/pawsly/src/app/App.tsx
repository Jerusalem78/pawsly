import { Routes, Route } from 'react-router-dom'
import { SiteLayout } from '@/widgets/site-layout'
import Home from '@/pages/home/ui/HomePage'
import MyPets from '@/pages/my-pets/ui/MyPetsPage'
import MyListings from '@/pages/my-listings/ui/MyListingsPage'
import MyApplications from '@/pages/my-applications/ui/MyApplicationsPage'
import MyBookings from '@/pages/my-bookings/ui/MyBookingsPage'
import Wallet from '@/pages/wallet/ui/WalletPage'
import Profile from '@/pages/profile/ui/ProfilePage'
import Login from '@/pages/login/ui/LoginPage'
import Register from '@/pages/register/ui/RegisterPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/my-pets" element={<MyPets />} />
        <Route path="/my-listings" element={<MyListings />} />
        <Route path="/my-applications" element={<MyApplications />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/wallet" element={<Wallet />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
    </Routes>
  )
}
