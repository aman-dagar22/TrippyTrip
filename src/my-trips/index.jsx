import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UserTripCardItem from './components/UserTripCardItem';

function MyTrips() {
  const navigate = useNavigate();
  const [userTrips, setUserTrips] = useState([]);

  useEffect(() => {
    GetUserTrips();
  }, []);

  const GetUserTrips = async () => {
    try {
      const response = await fetch('/api/my-trips', { credentials: 'include' });

      if (response.status === 401) {
        navigate('/'); // Not logged in
        return;
      }

      const data = await response.json();
      setUserTrips(data.trips || []);
    } catch (error) {
      console.error('Error fetching trips:', error);
    }
  };

  return (
    <div className="bg-pink-50 min-h-screen p-6">
      {/* Heading with custom styles */}
      <h2 className="mt-20 mb-10 md:px-20 lg:px-36 xl:px-56 text-center font-bold text-4xl py-4 px-6 rounded-xl border-4 border-pink-200 bg-pink-100 text-pink-700">
        My Trips
      </h2>

      {/* Display trips */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-5 col">
        {userTrips.map((trip, index) => (
          <UserTripCardItem key={index} trip={trip} /> // Added key prop
        ))}
      </div>
    </div>
  );
}

export default MyTrips;

