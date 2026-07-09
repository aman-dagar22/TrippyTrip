import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { GoogleLogin } from "@react-oauth/google";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
} from "@/components/ui/dialog";

function Header() {
  const [user, setUser] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  // Ask the server who the current session cookie belongs to, rather than
  // trusting a value the client could have written into localStorage itself.
  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
  }, []);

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
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      setUser(null);
      window.location.reload();
    }
  };

  return (
    <div className="p-3 shadow-lg flex justify-between items-center px-5 fixed top-0 left-0 w-full bg-white/30 backdrop-blur-md z-50">
      {/* Logo and Brand Name */}
      <a href="/">
        <div className="flex items-center">
          <img src="/logo.svg" alt="Logo" className="h-8 mr-1" />
          <span className="text-lg font-bold text-[#151515]">TrippyTrip</span>
        </div>
      </a>

      {/* User Info or Sign In Button */}
      <div className="flex items-center gap-4">
        {user ? (
          <>
            <div>
              <a href="/create-trip">
                <Button className="px-4 py-2 rounded-md text-[#EEEEEE] bg-[#151515] hover:bg-[#A91D3A] focus:ring-2 focus:ring-[#C73659] transition duration-300">
                  New Trip
                </Button>
              </a>
            </div>
            <div>
              <a href="/my-trips">
                <Button className="px-4 py-2 rounded-md text-[#EEEEEE] bg-[#151515] hover:bg-[#A91D3A] focus:ring-2 focus:ring-[#C73659] transition duration-300">
                  My Trips
                </Button>
              </a>
            </div>
            <Popover>
              <PopoverTrigger>
                <img
                  src={user?.picture}
                  alt="User Profile"
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border-2 border-[#151515] object-cover"
                />
              </PopoverTrigger>
              <PopoverContent className="bg-gradient-to-r from-[#151515] via-[#A91D3A] to-[#C73659] text-white rounded-lg shadow-lg p-4">
                <h2
                  onClick={handleLogout}
                  className="cursor-pointer text-lg font-semibold text-white hover:underline transition duration-300"
                >
                  Logout
                </h2>
              </PopoverContent>
            </Popover>
          </>
        ) : (
          <>
            <Button
              onClick={() => setOpenDialog(true)}
              className="px-4 py-2 rounded-md text-[#EEEEEE] bg-[#151515] hover:bg-[#A91D3A] focus:ring-2 focus:ring-[#C73659] transition duration-300"
            >
              Sign In
            </Button>
            <Dialog open={openDialog} onOpenChange={setOpenDialog}>
              <DialogContent className="bg-gradient-to-r from-[#151515] via-[#A91D3A] to-[#C73659] text-white rounded-lg p-6 shadow-xl max-w-md mx-auto">
                <DialogHeader>
                  <h3 className="text-2xl font-semibold text-center">
                    Log in to proceed
                  </h3>
                  <DialogDescription className="text-center mt-4">
                    Please sign in with your Google account to generate your
                    trip.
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
          </>
        )}
      </div>
    </div>
  );
}

export default Header;
