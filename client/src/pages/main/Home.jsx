import React, { useEffect, useState } from 'react'
import MainAside from '../../components/MainAside'
import ProfileSidebar from '../../components/ProfileSidebar'
import "../../styles/main.css"
import { Outlet, useLocation } from 'react-router-dom'
import ProfileCard from '../../components/ProfileCard'

function Home() {
  const location = useLocation()
  const isProfileRoute = location.pathname === '/main/profile'
  const [activeProfileSection, setActiveProfileSection] = useState('overview')

  useEffect(() => {
    if (!isProfileRoute) {
      setActiveProfileSection('overview')
    }
  }, [isProfileRoute])

  return (
      <main id='my_main_page'>
          {isProfileRoute && (
            <ProfileSidebar
              activeSection={activeProfileSection}
              onSelectSection={setActiveProfileSection}
            />
          )}
          <MainAside />
          <section id='main_content'>
              <Outlet context={{ activeProfileSection }} />
               <ProfileCard />
          </section>
    </main>
  )
}

export default Home