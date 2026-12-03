import MainAside from '../../components/MainAside'
import ProfileSidebar from '../../components/ProfileSidebar'
import "../../styles/main.css"
import { Outlet } from 'react-router-dom'

function Home() {
  return (
      <main id='my_main_page'>
          <MainAside />
          <section id='main_content'>
              <Outlet />
            
          </section>
          <ProfileSidebar />
    </main>
  )
}

export default Home