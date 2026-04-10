import React from 'react'
import { createBrowserRouter } from 'react-router-dom'
import App from '../App'
import LandingPage from '../components/LandingPage'
import CustomerDashboard from '../components/customer/CustomerDashboard'
import CustomerLanding from '../components/CustomerLanding'
import OwnerDashboard from '../components/owner/OwnerDashboard'

export let routes = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children : [
            {
                path: '/',
                element: <LandingPage />
            }
            ,
            {
                path: '/customer',
                element: <CustomerLanding />
            },
            {
                path: '/customer/dashboard',
                element: <CustomerDashboard />,
            }
            ,
            {
                path: '/owner/dashboard',
                element: <OwnerDashboard />
            },
            {
                path: '/customer-login',
                element: <CustomerLanding/>
            }
            ,
            {
                path: '*',
                element: <div className='min-h-screen flex items-center justify-center text-2xl font-poppins'>404 - Page Not Found</div>
            }
        ]
    }
])

const NeoParlourRouter = () => {
  return (
    <div>
      
    </div>
  )
}

export default NeoParlourRouter
