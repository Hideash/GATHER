import { useEffect, useState } from 'react'
import axios from 'axios'
import { QRCodeSVG } from 'qrcode.react'
import StaffLogin from './pages/StaffLogin'
import StaffDashboard from './pages/StaffDashboard'
import {
  CalendarDays,
  MapPin,
  Users,
  Ticket,
  ArrowRight,
  Clock,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react'
import './App.css'

const API_URL = 'http://localhost:8080/api'

axios.defaults.withCredentials = true

function App() {
  if (window.location.pathname === '/staff/login') {
    return <StaffLogin />
  }
  if (window.location.pathname === '/staff/dashboard') {
    return <StaffDashboard />
  }
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [registration, setRegistration] = useState(null)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [showTicketLookup, setShowTicketLookup] = useState(false)
  const [ticketDetails, setTicketDetails] = useState(null)
  const [ticketCode, setTicketCode] = useState('')
  const [lookupEmail, setLookupEmail] = useState('')
  const [lookupMobile, setLookupMobile] = useState('')
  const [lookupError, setLookupError] = useState('')
  const [lookupLoading, setLookupLoading] = useState(false)

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get(`${API_URL}/events`)
        setEvents(response.data)
      } catch (error) {
        console.error('Failed to load events:', error)
        setError('Unable to load events. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  const formatDate = (dateTime) =>
    new Date(dateTime).toLocaleDateString('en-PH', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })

  const formatTime = (dateTime) =>
    new Date(dateTime).toLocaleTimeString('en-PH', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Manila',
    })

  const handleFormChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  const handleRegistration = async (event) => {
    event.preventDefault()
    setFormError('')

    if (!/^09\d{9}$/.test(form.mobile)) {
      setFormError('Mobile number must be 11 digits and start with 09.')
      return
    }

    setSubmitting(true)

    try {
      const response = await axios.post(
        `${API_URL}/registrations?eventId=${selectedEvent.id}`,
        form
      )

      setRegistration(response.data)

      const updatedEvents = await axios.get(`${API_URL}/events`)
      setEvents(updatedEvents.data)
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
        'Registration failed. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleTicketLookup = async (event) => {
    event.preventDefault()
    setLookupError('')
    setTicketDetails(null)

    if (!lookupEmail.trim() && !lookupMobile.trim()) {
      setLookupError('Please enter your registered email or mobile number.')
      return
    }

    setLookupLoading(true)

    try {
      const params = lookupEmail.trim()
        ? { email: lookupEmail.trim() }
        : { mobile: lookupMobile.trim() }

      const response = await axios.get(
        `${API_URL}/tickets/${encodeURIComponent(ticketCode.trim())}`,
        { params }
      )

      setTicketDetails(response.data)
    } catch (error) {
      setLookupError(
        error.response?.data?.message || 'Ticket not found.'
      )
    } finally {
      setLookupLoading(false)
    }
  }

  const openEvent = (event) => {
    setSelectedEvent(event)
    setRegistration(null)
    setFormError('')
    setForm({ fullName: '', email: '', mobile: '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const returnHome = () => {
    setSelectedEvent(null)
    setRegistration(null)
    setFormError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app">
      <header className="navbar">
        <a href="#" className="brand" onClick={returnHome}>
          <span className="brand-icon">
            <Ticket size={21} />
          </span>
          GATHER<span className="brand-dot">.</span>
        </a>

        <nav className="nav-links">
          <a href="#" onClick={returnHome}>Home</a>
          <a href="#events" onClick={returnHome}>Explore Events</a>
          <a href="#about" onClick={returnHome}>About</a>
        </nav>

        <a
          href="#"
          className="nav-button"
          onClick={(e) => {
            e.preventDefault()
            setRegistration(null)
            setSelectedEvent(null)
            setShowTicketLookup(true)
          }}
        >
          Find my ticket <Ticket size={16} />
        </a>
      </header>

      <main>
        {registration ? (
          <section className="registration-success">
            <div className="success-icon">
              <CheckCircle2 size={42} />
            </div>

            {registration.status === 'WAITLISTED' ? (
                <>
                    <span className="section-label">WAITLIST CONFIRMATION</span>
                    <h1>You're on the waitlist<span className="brand-dot">.</span></h1>
                    <p>
                        Your registration for {registration.eventTitle} has been added
                        to the waitlist. We'll keep your details on record while you
                        wait for an available slot.
                    </p>
                </>
            ) : (
                <>
                    <span className="section-label">REGISTRATION COMPLETE</span>
                    <h1>You're on the list<span className="brand-dot">.</span></h1>
                    <p>
                        Your registration for {registration.eventTitle} was successful.
                        Keep your ticket code safe.
                    </p>
                </>
            )}

            <div className="ticket-preview">
              <span>YOUR TICKET CODE</span>
              <strong>{registration.ticketCode}</strong>
              <div className="ticket-qr">
                <QRCodeSVG
                  value={registration.ticketCode}
                  size={160}
                  bgColor="#FFFFFF"
                  fgColor="#090909"
                  level="H"
                />
              </div>
              <div className="ticket-preview-divider"></div>
              <h3>{registration.eventTitle}</h3>
              <p><MapPin size={15} /> {registration.venue}</p>
              <p><CalendarDays size={15} /> {formatDate(registration.startDateTime)}</p>
              <p>
                <CalendarDays size={15} />
                {formatTime(registration.startDateTime)} - {formatTime(registration.endDateTime)}
              </p>
              <p><Users size={15} /> {registration.fullName}</p>
              <span className="ticket-status">
                  {registration.status}
              </span>
            </div>

            <button className="primary-button" onClick={returnHome}>
              Back to events <ArrowRight size={18} />
            </button>
          </section>
        ) : showTicketLookup ? (
          <section className="registration-section">
            <button
              className="back-button"
              onClick={() => {
                setShowTicketLookup(false)
                setTicketDetails(null)
                setLookupError('')
              }}
            >
              <ArrowLeft size={17} /> Back
            </button>

            <div className="ticket-lookup-container">
              <span className="section-label">TICKET RETRIEVAL</span>
              <h1>Find your ticket<span className="brand-dot">.</span></h1>
              <p>
                Enter your ticket code and the email address or mobile number
                used during registration.
              </p>

              <form className="registration-form" onSubmit={handleTicketLookup}>
                <label htmlFor="ticketCode">Ticket code</label>
                <input
                  id="ticketCode"
                  type="text"
                  placeholder="GTH-XXXXXXXXXX"
                  value={ticketCode}
                  onChange={(e) => setTicketCode(e.target.value.toUpperCase())}
                  required
                />

                <label htmlFor="lookupEmail">Registered email address</label>
                <input
                  id="lookupEmail"
                  type="email"
                  placeholder="you@example.com"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                />

                <div className="lookup-divider">OR</div>

                <label htmlFor="lookupMobile">Registered mobile number</label>
                <input
                  id="lookupMobile"
                  type="tel"
                  placeholder="09XXXXXXXXX"
                  maxLength={11}
                  value={lookupMobile}
                  onChange={(e) => setLookupMobile(e.target.value)}
                />

                {lookupError && (
                  <div className="form-error">{lookupError}</div>
                )}

                <button
                  type="submit"
                  className="primary-button submit-button"
                  disabled={lookupLoading}
                >
                  {lookupLoading ? 'Searching...' : 'Find my ticket'}
                  {!lookupLoading && <ArrowRight size={18} />}
                </button>
              </form>

              {ticketDetails && (
                <div className="ticket-preview">
                  <span>TICKET FOUND</span>
                  <strong>{ticketDetails.ticketCode}</strong>
                  <div className="ticket-qr">
                    <QRCodeSVG
                      value={ticketDetails.ticketCode}
                      size={160}
                      bgColor="#FFFFFF"
                      fgColor="#090909"
                      level="H"
                    />
                  </div>
                  <div className="ticket-preview-divider"></div>
                  <h3>{ticketDetails.eventTitle}</h3>
                  <p><Users size={15} /> {ticketDetails.fullName}</p>
                  <p><MapPin size={15} /> {ticketDetails.venue}</p>
                  <p><CalendarDays size={15} /> {formatDate(ticketDetails.startDateTime)}</p>
                  <p>
                    <CalendarDays size={15} />
                    {formatTime(ticketDetails.startDateTime)} - {formatTime(ticketDetails.endDateTime)}
                  </p>
                  <span className="ticket-status">{ticketDetails.status}</span>
                </div>
              )}
            </div>
          </section>
        ) : selectedEvent ? (
          <section className="registration-section">
            <button className="back-button" onClick={returnHome}>
              <ArrowLeft size={17} /> Back to events
            </button>

            <div className="registration-layout">
              <div className="registration-event-info">
                <span className="section-label">EVENT DETAILS</span>
                <h1>{selectedEvent.title}</h1>
                <p>{selectedEvent.description}</p>

                <div className="event-details">
                  <div>
                    <CalendarDays size={18} />
                    <span>{formatDate(selectedEvent.startDateTime)}</span>
                  </div>
                  <div>
                    <Clock size={18} />
                    <span>
                      {formatTime(selectedEvent.startDateTime)} – {formatTime(selectedEvent.endDateTime)}
                    </span>
                  </div>
                  <div>
                    <MapPin size={18} />
                    <span>{selectedEvent.venue}</span>
                  </div>
                  <div>
                    <Users size={18} />
                    <span>
                      {selectedEvent.availableSlots} of {selectedEvent.capacity} slots available
                    </span>
                  </div>
                </div>

                <div className="free-event-note">
                  <Ticket size={19} />
                  <div>
                    <strong>FREE REGISTRATION</strong>
                    <span>No payment required.</span>
                  </div>
                </div>
              </div>

              <form className="registration-form" onSubmit={handleRegistration}>
                <span className="section-label">SECURE YOUR SPOT</span>
                <h2>Attendee information</h2>
                <p>Enter your details to register for this event.</p>

                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={handleFormChange}
                  maxLength={150}
                  required
                />

                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleFormChange}
                  maxLength={150}
                  required
                />

                <label htmlFor="mobile">Mobile number</label>
                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  placeholder="09XXXXXXXXX"
                  value={form.mobile}
                  onChange={handleFormChange}
                  maxLength={11}
                  required
                />

                {formError && (
                  <div className="form-error">{formError}</div>
                )}

                <button
                    type="submit"
                    className="primary-button submit-button"
                    disabled={submitting}
                >
                    {submitting ? 'Registering...' : 'Complete registration'}
                    {!submitting && <ArrowRight size={18} />}
                </button>

                <span className="form-note">
                  By registering, you confirm that your information is correct.
                </span>
              </form>
            </div>
          </section>
        ) : (
          <>
            <section className="hero" id="home">
              <div className="hero-content">
                <span className="eyebrow">
                  <span className="status-dot"></span>
                  YOUR NEXT EXPERIENCE STARTS HERE
                </span>

                <h1>
                  Find your people.
                  <br />
                  <span>Gather together.</span>
                </h1>

                <p>
                  Discover events, meet new people, and be part of
                  experiences worth showing up for.
                </p>

                <a href="#events" className="primary-button">
                  Explore events <ArrowRight size={18} />
                </a>

                <div className="hero-note">
                  <Users size={16} />
                  Connect. Participate. Experience.
                </div>
              </div>

              <div className="hero-decoration">
                <div className="decoration-card">
                  <CalendarDays size={30} />
                  <span>Make time for what matters.</span>
                  <strong>YOUR NEXT EVENT</strong>
                  <div className="decoration-line"></div>
                  <div className="decoration-footer">
                    <span>DISCOVER</span>
                    <Ticket size={20} />
                  </div>
                </div>
              </div>
            </section>

            <section className="events-section" id="events">
              <div className="section-heading">
                <div>
                  <span className="section-label">WHAT'S HAPPENING</span>
                  <h2>Explore events<span className="brand-dot">.</span></h2>
                  <p>Find an event that matches your interests.</p>
                </div>

                <span className="event-count">
                  {events.length} {events.length === 1 ? 'EVENT' : 'EVENTS'}
                </span>
              </div>

              {loading && (
                <div className="message-state">Loading events...</div>
              )}

              {error && (
                <div className="message-state error-state">{error}</div>
              )}

              {!loading && !error && events.length === 0 && (
                <div className="message-state">
                  No published events are available right now.
                </div>
              )}

              {!loading && !error && events.length > 0 && (
                <div className="event-grid">
                  {events.map((event) => (
                    <article className="event-card" key={event.id}>
                      <div className="event-card-top">
                        <span className="event-category">
                          <CalendarDays size={14} />
                          UPCOMING EVENT
                        </span>

                        <span className={`availability ${event.availability === 'FULL' ? 'full' : ''}`}>
                          {event.availability === 'FULL' ? 'FULL' : 'AVAILABLE'}
                        </span>
                      </div>

                      <div className="event-card-content">
                        <h3>{event.title}</h3>
                        <p className="event-description">{event.description}</p>

                        <div className="event-details">
                          <div>
                            <CalendarDays size={17} />
                            <span>{formatDate(event.startDateTime)}</span>
                          </div>
                          <div>
                            <Clock size={17} />
                            <span>
                              {formatTime(event.startDateTime)} – {formatTime(event.endDateTime)}
                            </span>
                          </div>
                          <div>
                            <MapPin size={17} />
                            <span>{event.venue}</span>
                          </div>
                          <div>
                            <Users size={17} />
                            <span>
                              {event.availableSlots} of {event.capacity} slots available
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="event-card-footer">
                        <span>FREE EVENT</span>
                        <button
                            className="event-register-button"
                            onClick={() => openEvent(event)}
                        >
                            {event.availableSlots <= 0 ? 'Join Waitlist' : 'Register'}
                            <ArrowRight size={15} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="about-section" id="about">
              <span className="section-label">ABOUT GATHER</span>
              <h2>Good things happen when people come together.</h2>
              <p>
                GATHER makes it easier to discover events, secure your
                spot, and enjoy every experience from registration to check-in.
              </p>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <a href="#" className="brand" onClick={returnHome}>
          GATHER<span className="brand-dot">.</span>
        </a>
        <span>Discover. Connect. Experience.</span>
        <span>© 2026 GATHER</span>
      </footer>
    </div>
  )
}

export default App
