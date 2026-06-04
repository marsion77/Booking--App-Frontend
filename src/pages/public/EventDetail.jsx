import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEventById } from '../../services/eventService';
import { createBooking } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/ui/Loader';
import toast from 'react-hot-toast';
import { HiOutlineCalendar, HiOutlineLocationMarker, HiOutlineCurrencyRupee, HiOutlineTicket, HiOutlineUserCircle } from 'react-icons/hi';

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState(1);
  const [booking, setBooking] = useState(false);
  
  // Custom Seat Selection State
  const [selectedSeats, setSelectedSeats] = useState([]);

  const fetchEventDetails = async () => {
    try {
      const { data } = await getEventById(id);
      setEvent(data.data);
    } catch (err) {
      console.error("Error loading event detail", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const handleSeatClick = (seat) => {
    if (seat.isBooked || seat.isBlocked) return;
    
    if (selectedSeats.includes(seat.seatNumber)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seat.seatNumber));
    } else {
      // Limit to 10 seats per booking for security
      if (selectedSeats.length >= 10) {
        toast.error('You can select a maximum of 10 seats per booking.');
        return;
      }
      setSelectedSeats([...selectedSeats, seat.seatNumber]);
    }
  };

  // Calculate total price based on selected seats and their category prices
  const calculateTotal = () => {
    if (event.seatsLayout && event.seatsLayout.length > 0) {
      let sum = 0;
      selectedSeats.forEach(seatNum => {
        event.seatsLayout.forEach(row => {
          const seat = row.seats.find(s => s.seatNumber === seatNum);
          if (seat) sum += seat.price;
        });
      });
      return sum;
    }
    return tickets * event.price;
  };

  const handleBook = async () => {
    if (!user) {
      toast.error('Please login to book tickets');
      return navigate('/login');
    }
    if (user.role !== 'user') return toast.error('Only users can book tickets');

    // If custom layout is used, validation
    const hasLayout = event.seatsLayout && event.seatsLayout.length > 0;
    if (hasLayout && selectedSeats.length === 0) {
      return toast.error('Please select at least one seat.');
    }

    setBooking(true);
    try {
      const payload = hasLayout 
        ? { eventId: id, seats: selectedSeats, numberOfTickets: selectedSeats.length }
        : { eventId: id, numberOfTickets: tickets };
      
      await createBooking(payload);
      toast.success('Booking confirmed! Tickets reserved successfully.');
      navigate(`/user/bookings`);
    } catch (err) {
      // Refetch event to get updated seat availability status
      fetchEventDetails();
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <Loader />;
  if (!event) return <p className="text-center text-gray-500 py-20">Event not found.</p>;

  const hasLayout = event.seatsLayout && event.seatsLayout.length > 0;
  const imgSrc = event.image
    ? `${import.meta.env.VITE_API_URL?.replace('/api', '')}/uploads/${event.image}`
    : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="rounded-2xl overflow-hidden border border-white/10 bg-surface shadow-2xl">
        <img src={imgSrc} alt={event.title} className="w-full h-64 sm:h-80 object-cover" />
        
        <div className="p-6 sm:p-8 space-y-8">
          {/* General Metadata */}
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${
                event.status === 'approved' ? 'bg-success/20 text-success' : event.status === 'pending' ? 'bg-amber-500/20 text-amber-400' : 'bg-danger/20 text-danger'
              }`}>
                {event.status}
              </span>
              {event.organizerId && (
                <span className="text-xs text-gray-400 flex items-center gap-1.5 font-medium">
                  <HiOutlineUserCircle className="text-base text-primary-light" /> Organizer: {event.organizerId.name}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold text-white mb-3">{event.title}</h1>
            <p className="text-gray-400 leading-relaxed max-w-4xl">{event.description}</p>
          </div>

          {/* Quick info widgets */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-surface-light border border-white/5 rounded-xl p-4 text-center">
              <HiOutlineCalendar className="text-primary-light text-2xl mx-auto mb-1.5" />
              <p className="text-xs text-gray-500 font-medium">Date</p>
              <p className="text-sm font-semibold text-white mt-0.5">{new Date(event.eventDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
            </div>
            <div className="bg-surface-light border border-white/5 rounded-xl p-4 text-center">
              <HiOutlineLocationMarker className="text-secondary text-2xl mx-auto mb-1.5" />
              <p className="text-xs text-gray-500 font-medium">Location</p>
              <p className="text-sm font-semibold text-white mt-0.5">{event.location}</p>
            </div>
            <div className="bg-surface-light border border-white/5 rounded-xl p-4 text-center">
              <HiOutlineCurrencyRupee className="text-success text-2xl mx-auto mb-1.5" />
              <p className="text-xs text-gray-500 font-medium">Price</p>
              <p className="text-sm font-semibold text-white mt-0.5">₹{event.price}</p>
            </div>
            <div className="bg-surface-light border border-white/5 rounded-xl p-4 text-center">
              <HiOutlineTicket className="text-rose-400 text-2xl mx-auto mb-1.5" />
              <p className="text-xs text-gray-500 font-medium">Available</p>
              <p className="text-sm font-semibold text-white mt-0.5">{event.availableSeats} / {event.totalSeats}</p>
            </div>
          </div>

          <hr className="border-white/10" />

          {/* Booking / Seat Selection Section */}
          {event.status === 'approved' && event.availableSeats > 0 && (
            <div className="space-y-6">
              {hasLayout ? (
                /* Custom Seat selection layout */
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-white">Select Your Seats</h2>
                      <p className="text-xs text-gray-400 mt-1">Click on available seats below. You can book up to 10 seats.</p>
                    </div>
                    
                    {/* Live booking summary */}
                    {selectedSeats.length > 0 && (
                      <div className="bg-primary/10 border border-primary/20 rounded-xl px-4 py-2.5 flex items-center gap-4 text-xs animate-fade-in">
                        <div>
                          <p className="text-gray-400">Selected Seats ({selectedSeats.length})</p>
                          <p className="font-semibold text-white mt-0.5 break-all max-w-xs">{selectedSeats.join(', ')}</p>
                        </div>
                        <div className="border-l border-white/10 pl-4 h-8 flex flex-col justify-center">
                          <p className="text-gray-400">Total Price</p>
                          <p className="font-bold text-success text-sm mt-0.5">₹{calculateTotal()}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Seat Grid Selector */}
                  <div className="bg-surface-light border border-white/5 rounded-2xl p-6 overflow-x-auto flex flex-col items-center select-none">
                    
                    {/* Screen / Stage projection banner */}
                    <div className="w-4/5 bg-gray-800 text-gray-500 text-[10px] tracking-[0.2em] font-medium text-center py-1.5 rounded-sm mb-12 border-b-4 border-primary shadow-[0_10px_20px_rgba(79,70,229,0.08)]">
                      SCREEN / STAGE THIS WAY
                    </div>

                    <div className="space-y-3.5 min-w-max pb-4">
                      {event.seatsLayout.map((row) => (
                        <div key={row._id || row.rowName} className="flex items-center gap-4">
                          {/* Row Code */}
                          <span className="w-6 font-bold text-gray-500 text-sm text-center">{row.rowName}</span>
                          
                          {/* Seats Row */}
                          <div className="flex gap-2">
                            {row.seats.map((seat) => {
                              const isSelected = selectedSeats.includes(seat.seatNumber);
                              const isBooked = seat.isBooked;
                              const isBlocked = seat.isBlocked;
                              
                              if (isBlocked) {
                                // Walkway / empty gap
                                return <div key={seat._id || seat.seatNumber} className="w-8 h-8"></div>;
                              }

                              // Base theme class based on seat category
                              let seatStyle = "border-gray-500 bg-gray-500/10 hover:bg-gray-500/30 text-white cursor-pointer";
                              if (seat.category === "Premium") seatStyle = "border-purple-500 bg-purple-500/15 hover:bg-purple-500/30 text-purple-200 cursor-pointer";
                              else if (seat.category === "Gold") seatStyle = "border-yellow-600 bg-yellow-600/15 hover:bg-yellow-600/30 text-yellow-100 cursor-pointer";

                              if (isBooked) {
                                seatStyle = "border-red-950 bg-red-950/20 text-red-900 cursor-not-allowed";
                              } else if (isSelected) {
                                seatStyle = "border-success bg-success text-white shadow-[0_0_8px_rgba(16,185,129,0.35)] cursor-pointer";
                              }

                              return (
                                <button type="button" key={seat._id || seat.seatNumber} disabled={isBooked} onClick={() => handleSeatClick(seat)}
                                  title={`Seat ${seat.seatNumber} (${seat.category} - ₹${seat.price}) ${isBooked ? '[Booked]' : ''}`}
                                  className={`w-8 h-8 rounded text-[10px] font-bold flex items-center justify-center border transition-all ${seatStyle}`}>
                                  {isBooked ? '✖' : seat.seatNumber.split('-')[1]}
                                </button>
                              );
                            })}
                          </div>
                          <span className="text-[10px] text-gray-500 font-medium">({row.seats[0]?.category} - ₹{row.seats[0]?.price})</span>
                        </div>
                      ))}
                    </div>

                    {/* Seat Grid Legends */}
                    <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 mt-8 border-t border-white/5 pt-5 text-xs text-gray-400">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded border border-purple-500 bg-purple-500/10"></div>
                        <span>Premium (₹)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded border border-yellow-600 bg-yellow-600/10"></div>
                        <span>Gold (₹)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded border border-gray-500 bg-gray-500/10"></div>
                        <span>Standard (₹)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded border border-success bg-success"></div>
                        <span className="text-white font-medium">Selected</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded border border-red-950 bg-red-950/20 flex items-center justify-center text-[8px] text-red-900">✖</div>
                        <span>Booked</span>
                      </div>
                    </div>

                  </div>
                </div>
              ) : (
                /* Fallback layout for standard events */
                <div className="flex flex-col sm:flex-row items-center gap-4 p-5 bg-surface-light rounded-xl border border-white/5">
                  <div className="flex items-center gap-3">
                    <label className="text-sm text-gray-400">Tickets:</label>
                    <select value={tickets} onChange={(e) => setTickets(Number(e.target.value))}
                      className="bg-surface border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary">
                      {Array.from({ length: Math.min(event.availableSeats, 10) }, (_, i) => (
                        <option key={i + 1} value={i + 1}>{i + 1}</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-lg font-bold text-success">Total: ₹{tickets * event.price}</p>
                </div>
              )}

              {/* Action Button */}
              <div className="flex justify-end pt-4">
                <button onClick={handleBook} disabled={booking || (hasLayout && selectedSeats.length === 0)}
                  className="px-10 py-3.5 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed">
                  {booking ? 'Booking...' : hasLayout ? `Book ${selectedSeats.length} Seat(s)` : 'Book Now'}
                </button>
              </div>
            </div>
          )}

          {event.status === 'approved' && event.availableSeats === 0 && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 text-center">
              <p className="text-danger font-semibold text-lg">SOLD OUT</p>
              <p className="text-xs text-gray-400 mt-1">All seats for this event have been booked.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
