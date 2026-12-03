function Navbar() {
  return (
    <nav className="navbar">
      
      <div className="logo">
        <span>🅿</span>
        ParkEase
      </div>

      <div className="nav-links">
        <div className="nav-links">
  <a href="/">Home</a>
  <a href="/parking">Parking</a>
  <a href="/admin">Admin</a>
  <a href="/officer">Officer</a>
  <a href="/about">About</a>
  <a href="/contact">Contact</a>
</div>
      </div>

      <div className="nav-actions">
        <a href="/login" className="login-btn">
          Login
        </a>

        <a href="/register" className="register-btn">
          Register
        </a>
      </div>

    </nav>
  )
}

export default Navbar