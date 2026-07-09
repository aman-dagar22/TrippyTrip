import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectBudgetOptions, SelectTravelLists } from "@/constants/options";
import React, { useEffect, useState, useRef } from "react";
import Select from "react-select";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";

function CreateTrip() {
  const [place, setPlace] = useState();
  const [options, setOptions] = useState([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const [formData, setFormData] = useState({});
  const [selectedBudget, setSelectedBudget] = useState(null);
  const [selectedTraveler, setSelectedTraveler] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Ask the server who (if anyone) the current session cookie belongs to.
  // We no longer trust localStorage as the source of truth for "logged in".
  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

  const debounceRef = useRef(null);

  const fetchPlaces = async (inputValue) => {
    if (!inputValue || inputValue.length < 2) {
      setOptions([]);
      return;
    }

    setLoadingPlaces(true);

    try {
      const response = await fetch(
        `/api/places-autocomplete?text=${encodeURIComponent(inputValue)}`,
      );
      const data = await response.json();

      const places = (data.features || []).map((item) => ({
        label: item.properties.formatted,
        value: item.properties.formatted,
        latitude: item.properties.lat,
        longitude: item.properties.lon,
      }));

      setOptions(places);
    } catch (error) {
      console.error("Places autocomplete error:", error);
    }

    setLoadingPlaces(false);
  };

  // Handle changes in form inputs
  const handleInputChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Google Login: we get an ID token (a signed JWT) from Google Identity
  // Services and hand it to our own backend, which verifies it with Google
  // server-side and sets an httpOnly session cookie. The client never
  // manages the "logged in" state itself anymore.
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });
      if (!res.ok) throw new Error("Login failed");
      const data = await res.json();
      setUser(data.user);
      setOpenDialog(false);
      OnGenerateTrip();
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  // Generate trip logic — all the actual work (calling Gemini, validating
  // days, writing to Firestore) now happens server-side in
  // /api/generate-trip, which is the only place that holds the Gemini API
  // key and the only place that can write to the AITrips collection.
  const OnGenerateTrip = async () => {
    if (!user) {
      setOpenDialog(true); // Show login dialog if user is not logged in
      return;
    }

    if (!formData?.noOfDays || isNaN(formData?.noOfDays)) {
      alert("Please enter a valid number of days.");
      return;
    }

    if (formData?.noOfDays > 5) {
      alert("Trip cannot be generated for more than 5 days.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/generate-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // send the session cookie
        body: JSON.stringify({
          location: place?.label,
          noOfDays: formData.noOfDays,
          traveler: formData.traveler,
          budget: formData.budget,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Something went wrong generating your trip.");
        return;
      }

      navigate("/view-trip/" + data.tripId);
    } catch (error) {
      console.error("Error generating trip:", error);
      alert("Something went wrong generating your trip.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen backdrop-blur-md">
      <div className="w-full bg-white/90 p-8 sm:px-10 md:px-32 lg:px-56 xl:px-10 max-w-7xl mx-auto mt-10 rounded-lg shadow-lg">
        <h2 className="font-bold text-3xl mt-15 pt-9 text-center text-[#151515]">
          Customize Your Dream Trip
        </h2>
        <p className="mt-3 text-gray-500 text-center">
          Let us know your preferences and we'll help you plan the perfect
          getaway. Choose your destination, budget, and travel style to get
          started!
        </p>

        <div className="mt-20 flex flex-col gap-10">
          {/* Location input */}
          <div className="p-5 rounded-md shadow-md">
            <h2 className="text-xl font-medium text-center">
              Where would you like to go?
            </h2>
            <Select
              options={options}
              value={place}
              isLoading={loadingPlaces}
              placeholder="Search destination..."
              filterOption={null}
              onInputChange={(inputValue, { action }) => {
                if (action === "input-change") {
                  clearTimeout(debounceRef.current);
                  debounceRef.current = setTimeout(
                    () => fetchPlaces(inputValue),
                    150,
                  );
                }
              }}
              onChange={(selected) => {
                setPlace(selected);

                handleInputChange("location", {
                  label: selected.label,
                  value: selected.value,
                  latitude: selected.latitude,
                  longitude: selected.longitude,
                });
              }}
            />
          </div>

          {/* Days input */}
          <div className="p-5 rounded-md shadow-md">
            <h2 className="text-xl font-medium text-center">
              How many days will you be traveling?
            </h2>
            <Input
              placeholder={"3 Days"}
              type="number"
              className="mt-3 bg-[#EEEEEE] text-[#151515] border-[#C73659] focus:ring-2 focus:ring-[#C73659]"
              onChange={(e) => handleInputChange("noOfDays", e.target.value)}
            />
          </div>
        </div>

        {/* Budget selection */}
        <div className="p-5 rounded-md shadow-md mt-10">
          <h2 className="text-xl font-medium text-center">
            What’s your budget range?
          </h2>
          <div className="grid grid-cols-3 gap-5 mt-5">
            {SelectBudgetOptions.map((items, index) => (
              <div
                key={index}
                className={`p-4 border rounded-lg cursor-pointer transition duration-300 ${
                  selectedBudget === items.title
                    ? "bg-[#C73659] text-[#EEEEEE] shadow-lg"
                    : "bg-[#EEEEEE] text-[#151515] border-[#A91D3A] hover:bg-[#C73659] hover:text-[#EEEEEE]"
                }`}
                onClick={() => {
                  setSelectedBudget(items.title);
                  handleInputChange("budget", items.title);
                }}
              >
                <h2 className="text-4xl">{items.icon}</h2>
                <h2 className="font-bold text-lg">{items.title}</h2>
                <h2 className="text-sm text-gray-500">{items.desc}</h2>
              </div>
            ))}
          </div>
        </div>

        {/* Traveler selection */}
        <div className="p-5 rounded-md shadow-md mt-10">
          <h2 className="text-xl font-medium text-center">
            How many people are traveling?
          </h2>
          <div className="grid grid-cols-4 gap-5 mt-5">
            {SelectTravelLists.map((items, index) => (
              <div
                key={index}
                className={`p-4 border rounded-lg cursor-pointer transition duration-300 ${
                  selectedTraveler === items.title
                    ? "bg-[#C73659] text-[#EEEEEE] shadow-lg"
                    : "bg-[#EEEEEE] text-[#151515] border-[#A91D3A] hover:bg-[#C73659] hover:text-[#EEEEEE]"
                }`}
                onClick={() => {
                  setSelectedTraveler(items.title);
                  handleInputChange("traveler", items.title);
                }}
              >
                <h2 className="text-4xl">{items.icon}</h2>
                <h2 className="font-bold text-lg">{items.title}</h2>
                <h2 className="text-sm text-gray-500">{items.desc}</h2>
              </div>
            ))}
          </div>
        </div>

        {/* Generate trip button */}
        <div>
          <Button
            className="px-4 py-2 rounded-md text-[#EEEEEE] bg-[#151515] hover:bg-[#A91D3A] focus:ring-2 focus:ring-[#C73659] transition duration-300 mt-5 mb-10 shadow-md w-full"
            onClick={OnGenerateTrip}
            disabled={loading}
          >
            {loading ? "Loading..." : "Generate My Trip"}
          </Button>
        </div>

        {/* Login dialog */}
        <Dialog open={openDialog}>
          <DialogContent className="bg-gradient-to-r from-[#151515] via-[#A91D3A] to-[#C73659] text-white rounded-lg p-6 shadow-xl max-w-md mx-auto">
            <DialogHeader>
              <h3 className="text-2xl font-semibold text-center">
                Log in to proceed
              </h3>
              <DialogDescription className="text-center mt-4">
                Please sign in with your Google account to generate your trip.
              </DialogDescription>
            </DialogHeader>

            <div className="flex justify-center mt-6">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => console.error("Login Error")}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export default CreateTrip;
