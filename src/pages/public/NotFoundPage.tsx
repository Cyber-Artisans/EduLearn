import { Link } from 'react-router-dom'
import { FiCompass, FiHome } from 'react-icons/fi'
import { Container } from '../../components/common/Container'

export default function NotFoundPage() {
  return (
    <Container className="py-20 md:py-28">
      <div className="mx-auto max-w-lg text-center">
        <p className="text-7xl font-extrabold tracking-tight text-primary">
          404
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
          Page not found
        </h1>
        <p className="mt-3 text-base-content/70">
          The page you're looking for doesn't exist or may have been moved.
          Check the address, or head back to somewhere familiar.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="btn btn-primary">
            <FiHome /> Go home
          </Link>
          <Link to="/courses" className="btn btn-outline">
            <FiCompass /> Browse courses
          </Link>
        </div>
      </div>
    </Container>
  )
}
