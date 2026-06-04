import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createEvent, updateEvent, getEventById } from '../../services/eventService';
import toast from 'react-hot-toast';

export default function EventForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Core Event Form
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    eventDate: '',
    totalSeats: '50',
    price: '500'
  });
  const [image, setImage] = useState(null);

  // Seat Layout Builder Form
  const [useCustomLayout, setUseCustomLayout] = useState(true);
  const [rowCount, setRowCount] = useState(5);
  const [seatsPerRow, setSeatsPerRow] = useState(10);
  const [blockedSeats, setBlockedSeats] = useState([]); // List of blocked seat IDs like "A-4"
  const [rowCategories, setRowCategories] = useState({}); // rowName -> Category
  const [rowPrices, setRowPrices] = useState({}); // rowName -> Price
  const [prevPrice, setPrevPrice] = useState('500');

  // Alphabet helper for row names
  const getRowName = (index) => String.fromCharCode(65 + index); // 0 -> A, 1 -> B, etc.

  useEffect(() => {
    if (isEdit) {
      (async () => {
        try {
          const { data } = await getEventById(id);
          const ev = data.data;
          setForm({
            title: ev.title,
            description: ev.description,
            location: ev.location,
            eventDate: ev.eventDate?.slice(0, 16) || '',
            totalSeats: String(ev.totalSeats),
            price: String(ev.price),
          });
          setPrevPrice(String(ev.price));

          if (ev.seatsLayout && ev.seatsLayout.length > 0) {
            setUseCustomLayout(true);
            setRowCount(ev.seatsLayout.length);
            setSeatsPerRow(ev.seatsLayout[0].seats.length);
            
            // Reconstruct categories, prices and blocked seats
            const blocked = [];
            const cats = {};
            const prices = {};
            ev.seatsLayout.forEach((row) => {
              cats[row.rowName] = row.seats[0]?.category || 'Standard';
              prices[row.rowName] = String(row.seats[0]?.price || ev.price);
              row.seats.forEach((seat) => {
                if (seat.isBlocked) blocked.push(seat.seatNumber);
              });
            });
            setBlockedSeats(blocked);
            setRowCategories(cats);
            setRowPrices(prices);
          } else {
            setUseCustomLayout(false);
          }
        } catch (err) {
          console.error("Failed to load event data for editing", err);
        }
      })();
    }
  }, [id, isEdit]);

  // Handle updates to row counts or default prices
  useEffect(() => {
    // Sync default prices for rows if they are not customized yet
    const newPrices = { ...rowPrices };
    const newCats = { ...rowCategories };
    let changed = false;
    for (let i = 0; i < rowCount; i++) {
      const rowName = getRowName(i);
      if (!newPrices[rowName]) {
        newPrices[rowName] = form.price;
        changed = true;
      } else if (newPrices[rowName] === prevPrice && form.price !== prevPrice) {
        newPrices[rowName] = form.price;
        changed = true;
      }
      if (!newCats[rowName]) {
        // Assign categories by row depth
        if (i < 2) newCats[rowName] = 'Premium';
        else if (i < 4) newCats[rowName] = 'Gold';
        else newCats[rowName] = 'Standard';
        changed = true;
      }
    }
    if (changed) {
      setRowPrices(newPrices);
      setRowCategories(newCats);
    }
    if (form.price !== prevPrice) {
      setPrevPrice(form.price);
    }
  }, [rowCount, form.price, prevPrice]);

  // Compute calculated seats count
  const getCalculatedSeats = () => {
    if (!useCustomLayout) return Number(form.totalSeats) || 0;
    let total = rowCount * seatsPerRow;
    return total - blockedSeats.filter(seatId => {
      const [rowLetter] = seatId.split('-');
      const rowIdx = rowLetter.charCodeAt(0) - 65;
      return rowIdx < rowCount && parseInt(seatId.split('-')[1]) <= seatsPerRow;
    }).length;
  };

  const handleSeatClick = (seatId) => {
    if (blockedSeats.includes(seatId)) {
      setBlockedSeats(blockedSeats.filter(s => s !== seatId));
    } else {
      setBlockedSeats([...blockedSeats, seatId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const activeSeats = getCalculatedSeats();
    if (useCustomLayout && activeSeats <= 0) {
      toast.error('Your layout must have at least 1 unblocked seat.');
      setLoading(false);
      return;
    }

    const formData = new FormData();
    
    // Add core event details
    formData.append('title', form.title);
    formData.append('description', form.description);
    formData.append('location', form.location);
    formData.append('eventDate', form.eventDate);
    formData.append('price', form.price);
    
    if (image) {
      formData.append('image', image);
    }

    if (useCustomLayout) {
      // Build seatsLayout array
      const seatsLayout = [];
      for (let i = 0; i < rowCount; i++) {
        const rowName = getRowName(i);
        const rowSeats = [];
        for (let j = 1; j <= seatsPerRow; j++) {
          const seatNumber = `${rowName}-${j}`;
          const isBlocked = blockedSeats.includes(seatNumber);
          rowSeats.push({
            seatNumber,
            isBooked: false,
            isBlocked,
            category: rowCategories[rowName] || 'Standard',
            price: Number(rowPrices[rowName]) || Number(form.price)
          });
        }
        seatsLayout.push({
          rowName,
          seats: rowSeats
        });
      }
      formData.append('seatsLayout', JSON.stringify(seatsLayout));
      formData.append('totalSeats', String(activeSeats));
    } else {
      formData.append('totalSeats', form.totalSeats);
    }

    try {
      if (isEdit) {
        await updateEvent(id, formData);
        toast.success('Event updated!');
      } else {
        await createEvent(formData);
        toast.success('Event created! Waiting for admin approval.');
      }
      navigate('/organizer/events');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const setRowCat = (rowName, val) => {
    setRowCategories({ ...rowCategories, [rowName]: val });
  };

  const setRowPrice = (rowName, val) => {
    setRowPrices({ ...rowPrices, [rowName]: val });
  };

  return (
    <div className="max-w-4xl pb-12">
      <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit Event' : 'Create Event'}</h1>
      <form onSubmit={handleSubmit} className="bg-surface border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
        
        {/* Core details */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-primary-light">1. Event General Info</h2>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Event Title</label>
            <input type="text" required value={form.title} onChange={set('title')}
              className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary transition" placeholder="Tech Conference 2026" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Description</label>
            <textarea required rows={3} value={form.description} onChange={set('description')}
              className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary transition resize-none" placeholder="Describe your event..." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Location</label>
              <input type="text" required value={form.location} onChange={set('location')}
                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary transition" placeholder="Bangalore" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Event Date & Time</label>
              <input type="datetime-local" required value={form.eventDate} onChange={set('eventDate')}
                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary transition" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Default Price (₹)</label>
              <input type="number" required min={0} value={form.price} onChange={set('price')}
                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary transition" placeholder="500" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Event Image</label>
              <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])}
                className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary/20 file:text-primary-light file:cursor-pointer hover:file:bg-primary/30 transition" />
            </div>
          </div>
        </div>

        <hr className="border-white/10" />

        {/* Seat layout toggler */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-primary-light">2. Visual Seat Layout Configuration</h2>
              <p className="text-xs text-gray-400">Design a customized seat layout grid for buyers to select their specific seats (BookMyShow-style).</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={useCustomLayout} onChange={(e) => setUseCustomLayout(e.target.checked)} className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>

          {useCustomLayout ? (
            <div className="space-y-6 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Number of Rows (A - O)</label>
                  <input type="number" min={1} max={15} value={rowCount} onChange={(e) => setRowCount(Math.min(15, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="w-full px-4 py-2.5 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary transition" />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Seats per Row</label>
                  <input type="number" min={1} max={15} value={seatsPerRow} onChange={(e) => setSeatsPerRow(Math.min(15, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="w-full px-4 py-2.5 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary transition" />
                </div>
              </div>

              {/* Customize rows category and price */}
              <div className="bg-surface-light border border-white/5 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-medium text-white">Row Customization (Categories & Pricing)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 max-h-48 overflow-y-auto pr-2">
                  {Array.from({ length: rowCount }).map((_, idx) => {
                    const rowName = getRowName(idx);
                    return (
                      <div key={rowName} className="flex items-center gap-3 border-b border-white/5 pb-2 text-xs">
                        <span className="w-8 font-bold text-white text-center bg-primary/20 py-1 rounded">Row {rowName}</span>
                        <div className="flex-1 flex gap-2">
                          <select value={rowCategories[rowName] || 'Standard'} onChange={(e) => setRowCat(rowName, e.target.value)}
                            className="bg-surface border border-white/10 rounded px-2 py-1 text-white focus:outline-none focus:border-primary flex-1">
                            <option value="Premium">Premium</option>
                            <option value="Gold">Gold</option>
                            <option value="Standard">Standard</option>
                          </select>
                          <input type="number" min={0} value={rowPrices[rowName] || ''} onChange={(e) => setRowPrice(rowName, e.target.value)} placeholder="Price"
                            className="bg-surface border border-white/10 rounded px-2 py-1 text-white focus:outline-none focus:border-primary w-20 text-center" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Layout Visual Grid Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span className="font-semibold text-white">Click seats to block them (Walkway / Pillars / Gaps)</span>
                  <span>Calculated Available Seats: <strong className="text-success text-sm">{getCalculatedSeats()}</strong></span>
                </div>

                <div className="bg-surface-light border border-white/5 rounded-2xl p-6 overflow-x-auto flex flex-col items-center">
                  {/* Screen label */}
                  <div className="w-3/4 bg-gray-700 text-gray-400 text-[10px] tracking-widest text-center py-1 rounded-sm mb-10 border-b-4 border-primary shadow-[0_8px_16px_rgba(79,70,229,0.1)]">
                    STAGE / SCREEN THIS WAY
                  </div>

                  <div className="space-y-3 min-w-max">
                    {Array.from({ length: rowCount }).map((_, rIdx) => {
                      const rowName = getRowName(rIdx);
                      const catName = rowCategories[rowName] || 'Standard';
                      const price = rowPrices[rowName] || form.price;
                      
                      // Theme color based on category
                      let borderTheme = "border-gray-500 bg-gray-500/10 hover:bg-gray-500/20";
                      if (catName === "Premium") borderTheme = "border-purple-500 bg-purple-500/10 hover:bg-purple-500/20";
                      else if (catName === "Gold") borderTheme = "border-yellow-500 bg-yellow-500/10 hover:bg-yellow-500/20";

                      return (
                        <div key={rowName} className="flex items-center gap-4">
                          {/* Row identifier */}
                          <span className="w-6 font-bold text-gray-400 text-sm text-center">{rowName}</span>
                          
                          {/* Seats grid */}
                          <div className="flex gap-2">
                            {Array.from({ length: seatsPerRow }).map((_, sIdx) => {
                              const seatNum = sIdx + 1;
                              const seatId = `${rowName}-${seatNum}`;
                              const isBlocked = blockedSeats.includes(seatId);

                              return (
                                <button type="button" key={seatId} onClick={() => handleSeatClick(seatId)} title={`Seat ${seatId} (${catName} - ₹${price})`}
                                  className={`w-8 h-8 rounded text-[9px] font-semibold flex items-center justify-center border transition-all ${
                                    isBlocked
                                      ? 'bg-transparent border-dashed border-white/10 text-transparent hover:border-white/30 hover:text-white/30'
                                      : `${borderTheme} text-white`
                                  }`}>
                                  {isBlocked ? 'X' : seatNum}
                                </button>
                              );
                            })}
                          </div>

                          <span className="text-[10px] text-gray-500 italic">({catName} - ₹{price})</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Seat Grid Legends */}
                  <div className="flex gap-6 mt-8 border-t border-white/5 pt-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded border border-purple-500 bg-purple-500/10"></div>
                      <span>Premium Row</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded border border-yellow-500 bg-yellow-500/10"></div>
                      <span>Gold Row</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded border border-gray-500 bg-gray-500/10"></div>
                      <span>Standard Row</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded border border-dashed border-white/10 flex items-center justify-center text-[8px] text-gray-600">X</div>
                      <span>Blocked (Empty Gap)</span>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Total Available Seats</label>
              <input type="number" required min={1} value={form.totalSeats} onChange={set('totalSeats')}
                className="w-full px-4 py-3 bg-surface-light border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary transition" placeholder="500" />
            </div>
          )}
        </div>

        <button type="submit" disabled={loading}
          className="w-full py-3 bg-primary hover:bg-primary-dark text-white font-medium rounded-lg transition disabled:opacity-50 mt-6 shadow-lg shadow-primary/25">
          {loading ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
        </button>
      </form>
    </div>
  );
}
