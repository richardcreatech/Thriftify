import React, { useState } from 'react'
import MainAside from '../../components/MainAside'
import ProfileSidebar from '../../components/ProfileSidebar'
import "../../styles/main.css"
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import ProfileCard from '../../components/ProfileCard'

function Home() {
  const location = useLocation()
  const navigate = useNavigate()
  const isProfileRoute = location.pathname === '/main/profile'
  const [activeProfileSection, setActiveProfileSection] = useState('overview')

  const handleProfileSectionSelect = (section) => {
    setActiveProfileSection(section)
    if (!isProfileRoute) {
      navigate('/main/profile')
    }
  }

  return (
      <main id='my_main_page'>
          <ProfileSidebar
            activeSection={isProfileRoute ? activeProfileSection : null}
            onSelectSection={handleProfileSectionSelect}
          />
          <MainAside />
          <section id='main_content'>
              <Outlet context={{ activeProfileSection }} />
            
          </section>
    </main>
  )
}

export default Home