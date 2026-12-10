import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'

export default function NotFound() {
  return (
    <section className="container-page grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <span className="eyebrow">Error 404</span>
        <h1 className="h-display mt-5">
          This page <span className="accent">doesn’t exist.</span>
        </h1>
        <p className="lead mx-auto mt-5 max-w-md">The link may be old, or the page has moved.</p>
        <Link to="/" className="btn-primary mt-8">
          <Icon name="arrowLeft" size={16} />
          Back to home
        </Link>
      </div>
    </section>
  )
}
