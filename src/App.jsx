import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'

// Inner pages load only when someone opens them, so the home page ships less code.
const About = lazy(() => import('./pages/About.jsx'))
const Team = lazy(() => import('./pages/Team.jsx'))
const Events = lazy(() => import('./pages/Events.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Join = lazy(() => import('./pages/Join.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/team" element={<Team />} />
        <Route path="/events" element={<Events />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/join" element={<Join />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
