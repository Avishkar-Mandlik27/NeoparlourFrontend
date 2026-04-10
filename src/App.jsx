import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { Outlet } from 'react-router-dom'
import Navbar from './components/Navbar'
import AOS from 'aos' // ← make sure this is installed: npm install aos
import SignupModal from './components/SignupModal'
import { ToastContainer } from 'react-toastify'

function App() {

  const [showSignup, setShowSignup] = useState(false);

    useEffect(() => {
  AOS.init({
    duration: 1000, // animation duration in ms
    offset: 100,    // offset (px) from the original trigger point
    easing: "ease-in-out", // default easing
    once: true, // whether animation should happen only once
  })
  console.log("Aos Initialized in App.jsx ");
  
  ;
}, []);


  return (
    <>
      <ToastContainer 
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="dark"         
    />
      <Outlet />
      
    </>
  )
}

export default App
