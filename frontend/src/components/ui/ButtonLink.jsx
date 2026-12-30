import { Link } from 'react-router'
import { buttonClasses } from './buttonClasses.js'

// Looks like a Button, but moves to another page.
export function ButtonLink({ variant = 'primary', className = '', ...props }) {
  return (
    <Link {...props} className={`inline-block text-center ${buttonClasses(variant, className)}`} />
  )
}
