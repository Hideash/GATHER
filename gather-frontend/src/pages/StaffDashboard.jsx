import { useEffect, useState, useRef } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import axios from 'axios'
import {
  LayoutDashboard,
  LogOut,
  Users,
  CalendarDays,
  Ticket,
  UserCog,
  ScanLine,
  History
} from 'lucide-react'

const API_URL = 'http://localhost:8080/api'

axios.defaults.withCredentials = true

function StaffDashboard() {
    const staffUser = JSON.parse(
        sessionStorage.getItem('staffUser') || 'null'
    )

    useEffect(() => {
        if (!staffUser) {
        window.location.href = '/staff/login'
        }
    }, [staffUser])

    const [activeSection, setActiveSection] = useState(
        staffUser?.role === 'ADMIN' ? 'dashboard' : 'checkin'
    )
    const [events, setEvents] = useState([])
    const registrationChartData = events.map((event) => ({
        name: event.title,
        registrations: event.registeredCount || 0
    }))
    
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedEventId, setSelectedEventId] = useState('')
    const [checkInEventId, setCheckInEventId] = useState('')
    const [attendees, setAttendees] = useState([])
    const [attendeeLoading, setAttendeeLoading] = useState(false)
    const [attendeeError, setAttendeeError] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [checkInCode, setCheckInCode] = useState('')
    const [checkInResult, setCheckInResult] = useState(null)
    const [checkInLoading, setCheckInLoading] = useState(false)
    const [checkInError, setCheckInError] = useState('')
    const [scannerOpen, setScannerOpen] = useState(false)
    const scannerRef = useRef(null)
    const scannerRunningRef = useRef(false)
    const [showCreateEvent, setShowCreateEvent] = useState(false)
    const [newEvent, setNewEvent] = useState({
        title: '',
        description: '',
        venue: '',
        startDateTime: '',
        endDateTime: '',
        capacity: 30,
        status: 'DRAFT',
    })

    const [createEventLoading, setCreateEventLoading] = useState(false)
    const [createEventError, setCreateEventError] = useState('')
    const [editingEventId, setEditingEventId] = useState(null)
    const [editingEvent, setEditingEvent] = useState(null)
    const [editEventLoading, setEditEventLoading] = useState(false)
    const [editEventError, setEditEventError] = useState('')
    const [staffAccounts, setStaffAccounts] = useState([])
    const [staffLoading, setStaffLoading] = useState(false)
    const [staffError, setStaffError] = useState('')
    
    const [showStaffForm, setShowStaffForm] = useState(false)
    const [newStaff, setNewStaff] = useState({
        username: '',
        password: '',
        role: 'STAFF',
    })
    const [staffCreateLoading, setStaffCreateLoading] = useState(false)
    const [staffCreateError, setStaffCreateError] = useState('')
    const [auditLogs, setAuditLogs] = useState([])
    const [auditLogLoading, setAuditLogLoading] = useState(false)
    const [auditLogError, setAuditLogError] = useState('')

    const selectedEvent = events.find(
        (event) => String(event.id) === String(selectedEventId)
    )
    
    const selectedEventRegistrations = attendees.filter(
        (attendee) =>
            attendee.status === 'CONFIRMED' ||
            attendee.status === 'CHECKED_IN'
    ).length
    const selectedEventCheckedIn = attendees.filter(
        (attendee) => attendee.status === 'CHECKED_IN'
    ).length

    useEffect(() => {
        const fetchEvents = async () => {
        try {
            const response = await axios.get(`${API_URL}/events/staff`)
            setEvents(response.data)
        } catch (err) {
            setError('Unable to load events. Please try again.')
        } finally {
            setLoading(false)
        }
        }

        fetchEvents()
    }, [])

    useEffect(() => {
        if (staffUser?.role !== 'ADMIN') return

        const fetchStaff = async () => {
            setStaffLoading(true)
            setStaffError('')

            try {
                const response = await axios.get(`${API_URL}/staff/users`)
                setStaffAccounts(response.data)
            } catch (err) {
                setStaffError('Unable to load staff accounts.')
            } finally {
                setStaffLoading(false)
            }
        }

        fetchStaff()
    }, [staffUser?.role])

    useEffect(() => {
        if (staffUser?.role !== 'ADMIN') return

        const fetchAuditLogs = async () => {
            setAuditLogLoading(true)
            setAuditLogError('')

            try {
                const response = await axios.get(`${API_URL}/audit-logs`)
                setAuditLogs(response.data)
            } catch (err) {
                setAuditLogError('Unable to load audit logs.')
            } finally {
                setAuditLogLoading(false)
            }
        }

        fetchAuditLogs()
    }, [staffUser?.role])

    const fetchAttendees = async (eventId, search = '') => {
    if (!eventId) {
        setAttendees([])
        return
    }

    setAttendeeLoading(true)
    setAttendeeError('')

    try {
        const response = await axios.get(
        `${API_URL}/events/${eventId}/attendees`,
        {
            params: search ? { search } : {},
        }
        )

        setAttendees(response.data)
    } catch (err) {
        setAttendeeError('Unable to load attendees. Please try again.')
    } finally {
        setAttendeeLoading(false)
    }
    }

    const handleEventSelect = (e) => {
        const eventId = e.target.value

        setSelectedEventId(eventId)
        setSearchTerm('')
        setAttendees([])
        setAttendeeError('')

        if (eventId) {
            fetchAttendees(eventId)
        }
    }

    const handleCheckIn = async (e, ticketCodeOverride = '') => {
        if (e) e.preventDefault()
        const ticketCode = ticketCodeOverride || checkInCode

        setCheckInResult(null)
        setCheckInError('')

        if (!ticketCode.trim()) {
            setCheckInError('Please enter a ticket code.')
            return
        }

        if (!checkInEventId) {
            setCheckInError('Please select an event.')
            return
        }

        setCheckInLoading(true)

        try {
            const response = await axios.post(
            `${API_URL}/check-in`,
            null,
            {
                params: {
                    ticketCode: ticketCode.trim(),
                    eventId: checkInEventId,
                },
            }
            )

            setCheckInResult(response.data)

            if (selectedEventId) {
            fetchAttendees(selectedEventId, searchTerm)
            }

            setCheckInCode('')
        } catch (err) {
            setCheckInError('Unable to process check-in. Please try again.')
        } finally {
            setCheckInLoading(false)
        }
    }

    const handleScanSuccess = async (decodedText) => {
        if (scannerRunningRef.current) return

        scannerRunningRef.current = true

        try {
            // Temporarily pause the camera.
            if (scannerRef.current) {
                scannerRef.current.pause(true)
            }

            // Automatically verify the scanned ticket.
            setCheckInCode(decodedText)
            await handleCheckIn(null, decodedText)

            // Keep the result visible for 2 seconds.
            await new Promise(resolve => setTimeout(resolve, 2000))

            // Clear the previous result.
            setCheckInResult(null)
            setCheckInError('')

            // Resume scanning for the next attendee.
            if (scannerRef.current && scannerOpen) {
                scannerRef.current.resume()
            }
        } catch (error) {
            console.error('Scanner error:', error)
        } finally {
            scannerRunningRef.current = false
        }
    }

    useEffect(() => {
        if (!scannerOpen) return

        const scanner = new Html5Qrcode('gather-qr-reader')
        scannerRef.current = scanner

        const startScanner = async () => {
            try {
                await scanner.start(
                    { facingMode: 'environment' },
                    {
                        fps: 5,
                        qrbox: { width: 200, height: 200 },
                        aspectRatio: 1.0,
                        disableFlip: true,
                    },
                    (decodedText) => {
                        handleScanSuccess(decodedText)
                    },
                    () => {}
                )
            } catch (error) {
                console.error('Camera error:', error)
                setCheckInError(
                    'Unable to access the camera. Please allow camera permission.'
                )
                setScannerOpen(false)
            }
        }

        startScanner()

        return () => {
            const currentScanner = scannerRef.current

            if (currentScanner) {
                scannerRef.current = null

                if (currentScanner.isScanning) {
                    currentScanner.stop()
                        .then(() => currentScanner.clear())
                        .catch((error) => {
                            console.error('Scanner cleanup error:', error)
                        })
                } else {
                    currentScanner.clear().catch(() => {})
                }
            }
        }
    }, [scannerOpen])

    const handleCreateEvent = async (e) => {
        e.preventDefault()
        setCreateEventError('')

        if (
            !newEvent.title.trim() ||
            !newEvent.venue.trim() ||
            !newEvent.startDateTime ||
            !newEvent.endDateTime ||
            Number(newEvent.capacity) < 1
        ) {
            setCreateEventError('Please complete all required fields.')
            return
        }

        if (new Date(newEvent.endDateTime) <= new Date(newEvent.startDateTime)) {
            setCreateEventError('End date and time must be after the start date and time.')
            return
        }

        setCreateEventLoading(true)

        try {
            await axios.post(`${API_URL}/events`, {
                ...newEvent,
                capacity: Number(newEvent.capacity),
            })

            const response = await axios.get(`${API_URL}/events/staff`)
            setEvents(response.data)

            setNewEvent({
                title: '',
                description: '',
                venue: '',
                startDateTime: '',
                endDateTime: '',
                capacity: 30,
                status: 'DRAFT',
            })

            setShowCreateEvent(false)
        } catch (err) {
            setCreateEventError(
                err.response?.data?.message || 'Unable to create event. Please try again.'
            )
        } finally {
            setCreateEventLoading(false)
        }
    }

    const handleEditEvent = (event) => {
        setEditingEventId(event.id)
        setEditEventError('')

        setEditingEvent({
            title: event.title,
            description: event.description || '',
            venue: event.venue,
            startDateTime: event.startDateTime.slice(0, 16),
            endDateTime: event.endDateTime.slice(0, 16),
            capacity: event.capacity,
            status: event.status,
        })
    }

    const handleUpdateEvent = async (e) => {
        e.preventDefault()
        setEditEventError('')

        if (
            !editingEvent.title.trim() ||
            !editingEvent.venue.trim() ||
            !editingEvent.startDateTime ||
            !editingEvent.endDateTime ||
            Number(editingEvent.capacity) < 1
        ) {
            setEditEventError('Please complete all required fields.')
            return
        }

        if (
            new Date(editingEvent.endDateTime) <=
            new Date(editingEvent.startDateTime)
        ) {
            setEditEventError('End date and time must be after the start date and time.')
            return
        }

        setEditEventLoading(true)

        try {
            await axios.put(
                `${API_URL}/events/${editingEventId}`,
                {
                    ...editingEvent,
                    capacity: Number(editingEvent.capacity),
                }
            )

            const response = await axios.get(`${API_URL}/events/staff`)
            setEvents(response.data)

            setEditingEventId(null)
            setEditingEvent(null)
        } catch (err) {
            setEditEventError(
                err.response?.data?.message || 'Unable to update event. Please try again.'
            )
        } finally {
            setEditEventLoading(false)
        }
    }

    const handleCloseEvent = async (event) => {
        const confirmed = window.confirm(
            `Are you sure you want to close "${event.title}"?`
        )

        if (!confirmed) return

        try {
            await axios.put(`${API_URL}/events/${event.id}`, {
                ...event,
                status: 'CLOSED',
            })

            const response = await axios.get(`${API_URL}/events/staff`)
            setEvents(response.data)
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to close event. Please try again.'
            )
        }
    }

    const handleCancelRegistration = async (registration) => {
        const confirmed = window.confirm(
            `Are you sure you want to cancel ${registration.fullName}'s registration?`
        )

        if (!confirmed) return

        try {
            await axios.put(
                `${API_URL}/registrations/${registration.id}/cancel`
            )

            await fetchAttendees(selectedEventId, searchTerm)

            const response = await axios.get(`${API_URL}/events/staff`)
            setEvents(response.data)
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to cancel registration. Please try again.'
            )
        }
    }

    const handleUndoCheckIn = async (registration) => {
        const confirmed = window.confirm(
            `Undo check-in for ${registration.fullName}?`
        )

        if (!confirmed) return

        try {
            await axios.put(
                `${API_URL}/check-in/undo/${registration.id}`
            )

            await fetchAttendees(selectedEventId, searchTerm)

            const response = await axios.get(`${API_URL}/events/staff`)
            setEvents(response.data)

            alert('Check-in successfully undone.')
        } catch (err) {
            alert(
                err.response?.data?.message ||
                'Unable to undo check-in. Please try again.'
            )
        }
    }

    const handleExportAttendees = async () => {
        if (!selectedEventId) return

        try {
            const response = await axios.get(
                `${API_URL}/events/${selectedEventId}/attendees/export`,
                { responseType: 'blob' }
            )

            const fileUrl = window.URL.createObjectURL(
                new Blob([response.data], { type: 'text/csv' })
            )

            const link = document.createElement('a')
            link.href = fileUrl
            link.download = `gather-attendees-event-${selectedEventId}.csv`

            document.body.appendChild(link)
            link.click()
            link.remove()

            window.URL.revokeObjectURL(fileUrl)
        } catch (err) {
            alert('Unable to export attendees. Please try again.')
        }
    }

    const handleCreateStaff = async (e) => {
        e.preventDefault()
        setStaffCreateError('')
        setStaffCreateLoading(true)

        try {
            await axios.post(`${API_URL}/staff/users`, newStaff)

            const response = await axios.get(`${API_URL}/staff/users`)
            setStaffAccounts(response.data)

            setNewStaff({
                username: '',
                password: '',
                role: 'STAFF',
            })

            setShowStaffForm(false)
        } catch (err) {
            setStaffCreateError(
                err.response?.data?.message || 'Unable to create staff account.'
            )
        } finally {
            setStaffCreateLoading(false)
        }
    }

    const handleLogout = async () => {
        try {
            await axios.post(`${API_URL}/staff/logout`)
        } catch (error) {
            console.error('Logout error:', error)
        } finally {
            sessionStorage.removeItem('staffUser')
            window.location.href = '/staff/login'
        }
    }

    if (!staffUser) {
        return null
    }

    return (
        <main className="staff-dashboard">

            <aside className="dashboard-sidebar">
                <div className="sidebar-brand">
                    <Ticket size={23} />
                    <h2>GATHER<span className="brand-dot">.</span></h2>
                </div>

                <p className="sidebar-label">WORKSPACE</p>

                <nav className="sidebar-navigation">
                    {staffUser.role === 'ADMIN' && (
                        <>
                            <button
                                className={activeSection === 'dashboard' ? 'active' : ''}
                                onClick={() => {
                                    setActiveSection('dashboard')
                                    document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth' })
                                }}
                            >
                                <LayoutDashboard size={18} />
                                Dashboard
                            </button>
                            
                            <button
                                className={activeSection === 'events' ? 'active' : ''}
                                onClick={() => {
                                    setActiveSection('events')
                                    document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' })
                                }}
                            >
                                <CalendarDays size={18} />
                                Event Overview
                            </button>

                            <button
                                className={activeSection === 'staff' ? 'active' : ''}
                                onClick={() => {
                                    setActiveSection('staff')
                                    document.getElementById('staff')?.scrollIntoView({ behavior: 'smooth' })
                                }}
                            >
                                <UserCog size={18} />
                                Staff Management
                            </button>

                            <button
                                className={activeSection === 'audit' ? 'active' : ''}
                                onClick={() => {
                                    setActiveSection('audit')
                                    document.getElementById('audit')?.scrollIntoView({ behavior: 'smooth' })
                                }}
                            >
                                <History size={18} />
                                Audit Logs
                            </button>

                            <button
                                className={activeSection === 'attendees' ? 'active' : ''}
                                onClick={() => {
                                    setActiveSection('attendees')
                                    document.getElementById('attendees')?.scrollIntoView({ behavior: 'smooth' })
                                }}
                            >
                                <Users size={18} />
                                Attendees
                            </button>



                        </>
                    )}

                    <button
                        className={activeSection === 'checkin' ? 'active' : ''}
                        onClick={() => {
                            setActiveSection('checkin')
                            document.getElementById('checkin')?.scrollIntoView({ behavior: 'smooth' })
                        }}
                    >
                        <ScanLine size={18} />
                        Check-in
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <span>{staffUser.username}</span>
                    <small>
                        {staffUser.role === 'ADMIN' ? 'Organizer' : 'Door Staff'}
                    </small>

                    <button className="sidebar-logout-button" onClick={handleLogout}>
                        <LogOut size={17} />
                        Sign out
                    </button>
                </div>
            </aside>

            <div className="dashboard-main">
                <header>
                    <h2>GATHER<span className="brand-dot">.</span> STAFF</h2>
                </header>

            <section id="dashboard">
            <span className="section-label">
                {staffUser.role === 'ADMIN' ? 'ADMINISTRATION' : 'CHECK-IN'}
            </span>

            <h1>
                Welcome, {staffUser.username || 'Staff'}
                <span className="brand-dot">.</span>
            </h1>

            <p>
                {staffUser.role === 'ADMIN'
                    ? 'Your event management dashboard.'
                    : 'Your event check-in dashboard.'}
            </p>

            {staffUser.role === 'ADMIN' && (
                <div className="dashboard-cards">
                    <div>
                        <CalendarDays size={25} />
                        <p className="dashboard-stat-number">{events.length}</p>
                        <h3>Events Available</h3>
                    </div>

                    <div>
                        <Users size={25} />
                        <p className="dashboard-stat-number">
                            {events.reduce(
                                (total, event) => total + (event.registeredCount || 0),
                                0
                            )}
                        </p>
                        <h3>Total Registrations</h3>
                    </div>

                    <div>
                        <LayoutDashboard size={25} />
                        <p className="dashboard-stat-number">
                            {attendees.filter(
                                (attendee) => attendee.status === 'CHECKED_IN'
                            ).length}
                        </p>
                        <h3>Checked In</h3>
                    </div>

                    <div>
                        <Ticket size={25} />
                        <p className="dashboard-stat-number">
                            {events.reduce(
                                (total, event) => total + (event.availableSlots || 0),
                                0
                            )}
                        </p>
                        <h3>Available Slots</h3>
                    </div>
                </div>
            )}

            {staffUser.role === 'ADMIN' && (
                <div className="dashboard-analytics-chart">
                    <div className="dashboard-section-header">
                        <div>
                            <h2>Registration Overview</h2>
                            <p>Registrations across your events</p>
                        </div>
                    </div>

                    <div className="dashboard-chart-content">
                        {registrationChartData.length > 0 ? (
                            <div className="registration-chart">
                                {registrationChartData.map((event, index) => (
                                    <div className="registration-chart-item" key={index}>
                                        <div className="registration-chart-label">
                                            <span>{event.name}</span>
                                            <strong>{event.registrations}</strong>
                                        </div>

                                        <div className="registration-chart-track">
                                            <div
                                                className="registration-chart-bar"
                                                style={{
                                                    width: `${
                                                        (event.registrations /
                                                            Math.max(
                                                                ...registrationChartData.map(
                                                                    (item) => item.registrations
                                                                ),
                                                                1
                                                            )) * 100
                                                    }%`
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p>No event registration data available yet.</p>
                        )}
                    </div>
                </div>
            )}

            {staffUser.role === 'ADMIN' && (

                <div className="dashboard-events" id="events">
                <div className="dashboard-section-header">
                    <h2>Event Overview</h2>
                    <button
                        className="create-event-button"
                        onClick={() => setShowCreateEvent(true)}
                    >
                        + Create Event
                    </button>
                </div>

                {showCreateEvent && (
                    <div className="event-modal-overlay">
                        <form className="create-event-form" onSubmit={handleCreateEvent}>
                            <h3>Create New Event</h3>
                            <p>Enter the details for your new event.</p>

                            <div>
                                <label>Event Title</label>
                                <input
                                    type="text"
                                    value={newEvent.title}
                                    onChange={(e) =>
                                        setNewEvent({ ...newEvent, title: e.target.value })
                                    }
                                    placeholder="Enter event title"
                                />
                            </div>

                            <div>
                                <label>Description</label>
                                <textarea
                                    value={newEvent.description}
                                    onChange={(e) =>
                                        setNewEvent({ ...newEvent, description: e.target.value })
                                    }
                                    placeholder="Describe your event"
                                />
                            </div>

                            <div>
                                <label>Venue</label>
                                <input
                                    type="text"
                                    value={newEvent.venue}
                                    onChange={(e) =>
                                        setNewEvent({ ...newEvent, venue: e.target.value })
                                    }
                                    placeholder="Enter event venue"
                                />
                            </div>

                            <div>
                                <label>Start Date and Time</label>
                                <input
                                    type="datetime-local"
                                    value={newEvent.startDateTime}
                                    onChange={(e) =>
                                        setNewEvent({ ...newEvent, startDateTime: e.target.value })
                                    }
                                />
                            </div>

                            <div>
                                <label>End Date and Time</label>
                                <input
                                    type="datetime-local"
                                    value={newEvent.endDateTime}
                                    onChange={(e) =>
                                        setNewEvent({ ...newEvent, endDateTime: e.target.value })
                                    }
                                />
                            </div>

                            <div>
                                <label>Capacity</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={newEvent.capacity}
                                    onChange={(e) =>
                                        setNewEvent({ ...newEvent, capacity: e.target.value })
                                    }
                                />
                            </div>

                            <div>
                                <label>Event Status</label>
                                <select
                                    value={newEvent.status}
                                    onChange={(e) =>
                                        setNewEvent({ ...newEvent, status: e.target.value })
                                    }
                                >
                                    <option value="DRAFT">Draft</option>
                                    <option value="PUBLISHED">Published</option>
                                </select>
                            </div>

                        {createEventError && (
                            <p className="form-error">{createEventError}</p>
                        )}

                        <div className="create-event-actions">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowCreateEvent(false)
                                    setCreateEventError('')
                                }}
                            >
                                Cancel
                            </button>

                            <button type="submit" disabled={createEventLoading}>
                                {createEventLoading ? 'Creating...' : 'Create Event'}
                            </button>
                        </div>
                        </form>
                    </div>
                )}

                {editingEventId !== null && editingEvent && (
                    <div className="event-modal-overlay">
                        <form className="create-event-form" onSubmit={handleUpdateEvent}>
                            <h3>Edit Event</h3>
                            <p>Update the event details below.</p>

                            <label>Event Title</label>
                            <input
                                type="text"
                                value={editingEvent.title}
                                onChange={(e) =>
                                    setEditingEvent({ ...editingEvent, title: e.target.value })
                                }
                                required
                            />

                            <label>Description</label>
                            <textarea
                                value={editingEvent.description}
                                onChange={(e) =>
                                    setEditingEvent({ ...editingEvent, description: e.target.value })
                                }
                            />

                            <label>Venue</label>
                            <input
                                type="text"
                                value={editingEvent.venue}
                                onChange={(e) =>
                                    setEditingEvent({ ...editingEvent, venue: e.target.value })
                                }
                                required
                            />

                            <label>Start Date and Time</label>
                            <input
                                type="datetime-local"
                                value={editingEvent.startDateTime}
                                onChange={(e) =>
                                    setEditingEvent({ ...editingEvent, startDateTime: e.target.value })
                                }
                                required
                            />

                            <label>End Date and Time</label>
                            <input
                                type="datetime-local"
                                value={editingEvent.endDateTime}
                                onChange={(e) =>
                                    setEditingEvent({ ...editingEvent, endDateTime: e.target.value })
                                }
                                required
                            />

                            <label>Capacity</label>
                            <input
                                type="number"
                                min="1"
                                value={editingEvent.capacity}
                                onChange={(e) =>
                                    setEditingEvent({ ...editingEvent, capacity: e.target.value })
                                }
                                required
                            />

                            <label>Event Status</label>
                            <select
                                value={editingEvent.status}
                                onChange={(e) =>
                                    setEditingEvent({ ...editingEvent, status: e.target.value })
                                }
                            >
                                <option value="DRAFT">Draft</option>
                                <option value="PUBLISHED">Published</option>
                                <option value="CLOSED">Closed</option>
                            </select>

                            {editEventError && (
                                <p className="form-error">{editEventError}</p>
                            )}

                            <div className="create-event-actions">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingEventId(null)
                                        setEditingEvent(null)
                                        setEditEventError('')
                                    }}
                                >
                                    Cancel
                                </button>

                                <button type="submit" disabled={editEventLoading}>
                                    {editEventLoading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {loading && <p>Loading events...</p>}

                {error && <p className="form-error">{error}</p>}

                {!loading && !error && events.length === 0 && (
                    <p>No events found.</p>
                )}

                {!loading && !error && events.map((event) => (
                    <div className="dashboard-event-card" key={event.id}>
                        <div className="dashboard-event-info">
                            <div className="event-status-group">
                                <span className="event-status-badge">
                                    {event.status}
                                </span>

                                <span className={`availability-badge ${event.availability?.toLowerCase()}`}>
                                    {event.availability || 'UNKNOWN'}
                                </span>
                            </div>

                            <h3>{event.title}</h3>
                            <p>{event.venue}</p>
                        </div>
                
                        <div className="dashboard-event-capacity">
                        <strong>
                            {event.registeredCount} / {event.capacity}
                        </strong>
                        <span>Registered</span>

                        <div className="capacity-progress">
                            <div
                            className="capacity-progress-fill"
                            style={{
                                width: `${Math.min(
                                100,
                                (event.registeredCount / event.capacity) * 100
                                )}%`,
                            }}
                            />
                        </div>

                        <span>
                            {Math.round(
                            (event.registeredCount / event.capacity) * 100
                            )}% capacity
                        </span>
                        </div>
                        {/* ADD THE EDIT BUTTON HERE */}
                        <div className="dashboard-event-actions">
                            <button
                                className="edit-event-button"
                                onClick={() => handleEditEvent(event)}
                            >
                                Edit Event
                            </button>

                            {event.status === 'PUBLISHED' && (
                                <button
                                    className="close-event-button"
                                    onClick={() => handleCloseEvent(event.id)}
                                >
                                    Close Event
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                </div> 
            )}

            {staffUser.role === 'ADMIN' && (
                <div className="dashboard-staff-management" id="staff">
                    <div className="dashboard-section-header">
                        <h2>Staff Management</h2>

                        <button
                            className="event-action-button"
                            onClick={() => setShowStaffForm(!showStaffForm)}
                        >
                            {showStaffForm ? 'Close Form' : '+ Add Staff'}
                        </button>
                    </div>

                    {showStaffForm && (
                        <div className="event-modal-overlay">
                            <form onSubmit={handleCreateStaff} className="create-event-form">
                                <h3>Add New Staff</h3>
                                <p>Enter the account details for your new staff member.</p>

                                <div>
                                    <label>Username</label>
                                    <input
                                        type="text"
                                        value={newStaff.username}
                                        onChange={(e) =>
                                            setNewStaff({ ...newStaff, username: e.target.value })
                                        }
                                        placeholder="Enter username"
                                        minLength={3}
                                        maxLength={50}
                                        required
                                    />
                                </div>

                                <div>
                                    <label>Password</label>
                                    <input
                                        type="password"
                                        value={newStaff.password}
                                        onChange={(e) =>
                                            setNewStaff({ ...newStaff, password: e.target.value })
                                        }
                                        placeholder="Enter password"
                                        minLength={8}
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div>
                                    <label>Role</label>
                                    <select
                                        value={newStaff.role}
                                        onChange={(e) =>
                                            setNewStaff({ ...newStaff, role: e.target.value })
                                        }
                                    >
                                        <option value="STAFF">Door Staff</option>
                                        <option value="ADMIN">Organizer</option>
                                    </select>
                                </div>

                                {staffCreateError && (
                                    <p className="form-error">{staffCreateError}</p>
                                )}

                                <div className="create-event-actions">
                                    <button
                                        type="button"
                                        onClick={() => setShowStaffForm(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button type="submit" disabled={staffCreateLoading}>
                                        {staffCreateLoading ? 'Creating...' : 'Create Account'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {staffLoading && <p>Loading staff accounts...</p>}
                    {staffError && <p className="error-message">{staffError}</p>}

                {!staffLoading && !staffError && (
                    <div className="staff-account-list">
                        {staffAccounts.map((staff) => (
                            <div className="staff-account-item" key={staff.id}>
                                <div className="staff-account-info">
                                    <span className="staff-role-badge">
                                        {staff.role === 'ADMIN' ? 'ORGANIZER' : 'DOOR STAFF'}
                                    </span>

                                    <strong>{staff.username}</strong>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                </div>
            )}

            {staffUser.role === 'ADMIN' && (
                <div className="dashboard-audit-logs" id="audit">
                    <div className="dashboard-section-header">
                        <h2>Audit Logs</h2>
                    </div>

                    {auditLogLoading && <p>Loading audit logs...</p>}

                    {auditLogError && (
                        <p className="form-error">{auditLogError}</p>
                    )}

                    {!auditLogLoading && !auditLogError && auditLogs.length === 0 && (
                        <p>No audit records found.</p>
                    )}

                    {!auditLogLoading && !auditLogError && auditLogs.length > 0 && (
                        <div className="audit-log-list">
                            {auditLogs.map((log) => (
                                <div className="audit-log-item" key={log.id}>
                                    <div>
                                        <strong>{log.action.replaceAll('_', ' ')}</strong>
                                        <p>
                                            {log.details.split(' | ').map((detail, index) => (
                                                <span key={index}>
                                                    {detail}
                                                    <br />
                                                </span>
                                            ))}
                                        </p>
                                    </div>

                                    <div>
                                        <span>By: {log.username}</span>
                                        <span>
                                            {new Date(log.timestamp).toLocaleString('en-PH')}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {staffUser.role === 'ADMIN' && (

                <div className="dashboard-attendees" id="attendees">
                    <h2>Attendee Management</h2>
                    <p>Select an event to view its registrations.</p>

                    <select
                        value={selectedEventId}
                        onChange={handleEventSelect}
                    >
                        <option value="">Select an event</option>
                        {events.map((event) => (
                        <option key={event.id} value={event.id}>
                            {event.title}
                        </option>
                        ))}
                    </select>

                    {selectedEventId && (
                    <div className="attendee-list">
                        <div className="attendee-toolbar">
                            <div className="attendee-search">
                                <input
                                    type="text"
                                    placeholder="Search attendees..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />

                                <button onClick={() => fetchAttendees(selectedEventId, searchTerm)}>
                                    Search
                                </button>
                            </div>

                            <div className="attendee-actions">
                                <button onClick={handleExportAttendees}>
                                    Export CSV
                                </button>
                            </div>
                        </div>
                        {attendeeLoading && <p>Loading attendees...</p>}
                        {attendeeError && <p className="form-error">{attendeeError}</p>}

                        {!attendeeLoading && !attendeeError && (
                            <p>{attendees.length} attendee(s) found.</p>
                        )}

                        {!attendeeLoading && !attendeeError && attendees.length > 0 && (
                        <div className="attendee-table">
                            <div className="attendee-table-header">
                                <span>Name</span>
                                <span>Email</span>
                                <span>Mobile</span>
                                <span>Ticket Code</span>
                                <span>Status</span>
                                <span>Actions</span>
                            </div>

                            {attendees.map((attendee) => (
                                <div className="attendee-table-row" key={attendee.id}>
                                    <span>{attendee.fullName}</span>
                                    <span>{attendee.email}</span>
                                    <span>{attendee.mobile}</span>
                                    <span>{attendee.ticketCode}</span>
                                    <span>
                                        {attendee.status === 'WAITLISTED'
                                            ? `WAITLISTED — Position #${attendee.waitlistPosition}`
                                            : attendee.status}
                                    </span>

                                    <span>
                                        {attendee.status === 'CONFIRMED' && (
                                            <button
                                                className="cancel-registration-button"
                                                onClick={() => handleCancelRegistration(attendee)}
                                            >
                                                Cancel
                                            </button>
                                        )}

                                        {attendee.status === 'CHECKED_IN' && (
                                            <button
                                                className="cancel-registration-button"
                                                onClick={() => handleUndoCheckIn(attendee)}
                                            >
                                                Undo Check-in
                                            </button>
                                        )}
                                    </span>
                                </div>
                            ))}
                        </div>
                        )}
                        
                        </div>
                    )}

                    {staffUser.role === 'ADMIN' && selectedEvent && (
                        <div className="selected-event-overview dashboard-analytics-chart">
                            <h2>{selectedEvent.title} Overview</h2>

                            <div className="dashboard-cards selected-event-cards">
                                <div>
                                    <h2>{selectedEventRegistrations}</h2>
                                    <h3>Total<br />Registrations</h3>
                                </div>

                                <div>
                                    <h2>{selectedEventCheckedIn}</h2>
                                    <h3>Checked In</h3>
                                </div>

                                <div>
                                    <h2>{selectedEvent.availableSlots}</h2>
                                    <h3>Available<br />Slots</h3>
                                </div>

                                <div>
                                    <h2>{selectedEvent.availability}</h2>
                                    <h3>Availability</h3>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            )}

            <div className="dashboard-checkin" id="checkin">
            <h2>Ticket Check-in</h2>
            <p>Enter an attendee's ticket code to verify their registration.</p>

            <div className="checkin-toolbar">
                <select
                    value={checkInEventId}
                    onChange={(e) => setCheckInEventId(e.target.value)}
                >
                    <option value="">Select an event</option>
                    {events.map((event) => (
                        <option key={event.id} value={event.id}>
                            {event.title}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={() => setScannerOpen(!scannerOpen)}
                >
                    {scannerOpen ? 'Close Camera Scanner' : 'Scan QR Code'}
                </button>
            </div>

            {scannerOpen && (
                <div id="gather-qr-reader"></div>
            )}

            <form onSubmit={handleCheckIn} className="checkin-form">
                <input
                    type="text"
                    placeholder="Enter ticket code (e.g. GTH-XXXXXXXXXX)"
                    value={checkInCode}
                    onChange={(e) => setCheckInCode(e.target.value)}
                />

                <button type="submit" disabled={checkInLoading}>
                    {checkInLoading ? 'Checking...' : 'Verify Ticket'}
                </button>
            </form>

            {checkInError && (
                <p className="form-error">{checkInError}</p>
            )}
            {checkInResult && (
            <div className={`checkin-result ${checkInResult.result.toLowerCase()}`}>
                <h3>{checkInResult.message}</h3>

                {checkInResult.fullName && (
                <p>Attendee: {checkInResult.fullName}</p>
                )}

                {checkInResult.ticketCode && (
                <p>Ticket: {checkInResult.ticketCode}</p>
                )}

                {checkInResult.checkedInAt && (
                <p>
                    First check-in: {new Date(checkInResult.checkedInAt).toLocaleString('en-PH')}
                </p>
                )}
            </div>
            )}
            </div>

        </section>
        </div>
        </main>
    )
}
export default StaffDashboard
