export default function SpotlightCard({ children, className = '' }) {
  return (
    <div className={`ed-card ${className}`}>
      {children}
    </div>
  )
}
