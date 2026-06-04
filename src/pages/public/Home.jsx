import { useState, useEffect } from 'react';
import { getApprovedEvents } from '../../services/eventService';
import EventCard from '../../components/ui/EventCard';
import Loader from '../../components/ui/Loader';
import { HiOutlineSearch, HiOutlineSparkles, HiArrowRight } from 'react-icons/hi';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getApprovedEvents();
        setEvents(data.data);
        setFiltered(data.data);
      } catch (err) { /* handled */ }
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(events.filter(e => e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q)));
  }, [search, events]);

  return (
    <div className="w-full bg-[#12151D] text-gray-200">
      {/* Premium Hero Section */}
      <div className="relative pt-20 pb-16 lg:pt-28 lg:pb-24 overflow-hidden flex flex-col items-center justify-center text-center px-4 sm:px-6 bg-[#1B2132] border-b border-white/5">
        <div className="relative z-10 w-full max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary-light text-sm font-semibold mb-8 shadow-md">
            <HiOutlineSparkles className="text-lg" /> 
            <span>Discover Premium Events & Movies Worldwide</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Elevate Your <br className="hidden sm:block" />
            <span className="text-primary">
               Event Experience
            </span>
          </h1>
          
          <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Discover, book, and manage world-class conferences, workshops, and concerts seamlessly. Your next unforgettable moment starts here.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-xl mx-auto w-full">
            <div className="relative w-full bg-[#1F2533] rounded-xl flex items-center p-1.5 border border-white/10 shadow-xl focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-200">
              <div className="pl-4 pr-2 text-gray-400">
                <HiOutlineSearch className="text-xl" />
              </div>
              <input 
                type="text" 
                value={search} 
                onChange={(e) => setSearch(e.target.value)}
                className="w-full py-3 bg-transparent text-white placeholder-gray-400 focus:outline-none text-base font-medium"
                placeholder="Search by name or location..." 
              />
              <button className="px-6 py-3 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition-colors shadow-lg flex items-center gap-2 whitespace-nowrap cursor-pointer">
                Search <HiArrowRight />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Events Grid Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 relative z-10">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <span className="w-8 h-1.5 bg-primary rounded-full"></span>
            Trending Events
          </h2>
        </div>

        {loading ? (
          <div className="flex justify-center py-20 scale-125">
            <Loader />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-[#1F2533] border border-white/10 rounded-2xl p-16 text-center max-w-2xl mx-auto mt-10 shadow-xl">
            <div className="w-20 h-20 bg-[#2B3144] rounded-full flex items-center justify-center mx-auto mb-6 shadow-md border border-white/5">
              <HiOutlineSearch className="text-4xl text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No events found</h3>
            <p className="text-gray-400">Try adjusting your search criteria or explore other categories.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((event) => <EventCard key={event._id} event={event} />)}
          </div>
        )}
      </div>
    </div>
  );
}
