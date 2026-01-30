import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useTrips } from '@/hooks/useTrips';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { 
  Car, 
  Plus, 
  Play, 
  Square, 
  History, 
  Settings, 
  LogOut,
  MapPin,
  Clock,
  IndianRupee,
  TrendingUp,
  Loader2,
  Camera
} from 'lucide-react';
import CreateBookingSheet from '@/components/CreateBookingSheet';
import StartRideSheet from '@/components/StartRideSheet';
import EndRideSheet from '@/components/EndRideSheet';
import TripsList from '@/components/TripsList';
import FareSettingsSheet from '@/components/FareSettingsSheet';
import ProfileSetupSheet from '@/components/ProfileSetupSheet';

export default function Dashboard() {
  const { user, signOut, loading: authLoading } = useAuth();
  const { trips, isLoading, ongoingTrip, todayTrips, todayEarnings } = useTrips();
  const { profile } = useProfile();
  const navigate = useNavigate();

  const [showCreateBooking, setShowCreateBooking] = useState(false);
  const [showStartRide, setShowStartRide] = useState(false);
  const [showEndRide, setShowEndRide] = useState(false);
  const [showTrips, setShowTrips] = useState(false);
  const [showFareSettings, setShowFareSettings] = useState(false);
  const [showProfileSetup, setShowProfileSetup] = useState(false);

  // Show profile setup on first login (when profile name is empty or default)
  useEffect(() => {
    if (profile && (!profile.full_name || profile.full_name === user?.email)) {
      setShowProfileSetup(true);
    }
  }, [profile, user]);

  // Timer for ongoing trip
  const [elapsedTime, setElapsedTime] = useState('00:00:00');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!ongoingTrip?.start_time) return;

    const interval = setInterval(() => {
      const start = new Date(ongoingTrip.start_time!).getTime();
      const now = Date.now();
      const diff = now - start;
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setElapsedTime(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [ongoingTrip]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const completedToday = todayTrips.filter(t => t.status === 'completed').length;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-taxi-dark to-taxi-charcoal text-foreground p-6 pt-12 pb-8 rounded-b-3xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            {/* Profile Avatar - Tappable to edit */}
            <button 
              onClick={() => setShowProfileSetup(true)}
              className="relative w-12 h-12 rounded-full bg-gradient-to-br from-primary to-amber-600 flex items-center justify-center overflow-hidden border-2 border-primary/30 hover:border-primary/60 transition-colors group"
            >
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xl font-bold text-primary-foreground">
                  {profile?.full_name?.charAt(0)?.toUpperCase() || 'D'}
                </span>
              )}
              {/* Camera overlay on hover */}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </button>
            <div>
              <p className="text-muted-foreground text-sm">Welcome back</p>
              <h1 className="text-2xl font-bold text-white">{profile?.full_name || 'Driver'}</h1>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon-sm" onClick={() => setShowFareSettings(true)} className="text-white/70 hover:text-white hover:bg-white/10">
              <Settings className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={signOut} className="text-white/70 hover:text-white hover:bg-white/10">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Earnings Card */}
        <div className="bg-gradient-to-br from-accent to-emerald-600 rounded-2xl p-5 shadow-green">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-accent-foreground/80" />
            <span className="text-sm font-medium text-accent-foreground/80">Today's Earnings</span>
          </div>
          <div className="flex items-baseline gap-1">
            <IndianRupee className="w-8 h-8 text-accent-foreground" />
            <span className="text-4xl font-bold text-accent-foreground">{todayEarnings.toFixed(0)}</span>
          </div>
          <p className="text-accent-foreground/70 text-sm mt-2">{completedToday} trips completed today</p>
        </div>
      </div>

      {/* Ongoing Trip Banner */}
      {ongoingTrip && (
        <div className="px-4 -mt-4 mb-4 animate-fade-in">
          <div className="bg-warning-orange/10 border-2 border-warning-orange rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-warning-orange rounded-full animate-pulse" />
                <span className="font-semibold text-warning-orange">Ride in Progress</span>
              </div>
              <span className="text-2xl font-mono font-bold text-foreground">{elapsedTime}</span>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-foreground">
                <MapPin className="w-4 h-4 text-accent" />
                <span>{ongoingTrip.pickup_location}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4 text-destructive" />
                <span>{ongoingTrip.drop_location}</span>
              </div>
            </div>
            <Button 
              variant="destructive" 
              className="w-full mt-4" 
              size="lg"
              onClick={() => setShowEndRide(true)}
            >
              <Square className="w-5 h-5" />
              End Ride
            </Button>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="px-4 grid grid-cols-2 gap-3 mb-6">
        <div className="stat-card">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Car className="w-4 h-4" />
            <span className="text-xs">Total Trips</span>
          </div>
          <span className="text-2xl font-bold text-foreground">{trips.length}</span>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 text-muted-foreground mb-1">
            <Clock className="w-4 h-4" />
            <span className="text-xs">Today's Trips</span>
          </div>
          <span className="text-2xl font-bold text-foreground">{todayTrips.length}</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mb-6">
        <h2 className="text-lg font-bold text-foreground mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant="gold" 
            size="lg" 
            className="h-20 flex-col gap-2"
            onClick={() => setShowCreateBooking(true)}
          >
            <Plus className="w-6 h-6" />
            <span>New Booking</span>
          </Button>
          
          {!ongoingTrip ? (
            <Button 
              variant="earnings" 
              size="lg" 
              className="h-20 flex-col gap-2"
              onClick={() => setShowStartRide(true)}
              disabled={!trips.some(t => t.status === 'booked')}
            >
              <Play className="w-6 h-6" />
              <span>Start Ride</span>
            </Button>
          ) : (
            <Button 
              variant="destructive" 
              size="lg" 
              className="h-20 flex-col gap-2"
              onClick={() => setShowEndRide(true)}
            >
              <Square className="w-6 h-6" />
              <span>End Ride</span>
            </Button>
          )}
        </div>
      </div>

      {/* Recent Trips */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-foreground">Recent Trips</h2>
          <Button variant="ghost" size="sm" onClick={() => setShowTrips(true)}>
            View All
            <History className="w-4 h-4 ml-1" />
          </Button>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Car className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No trips yet. Create your first booking!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {trips.slice(0, 3).map(trip => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>

      {/* Sheets */}
      <CreateBookingSheet open={showCreateBooking} onOpenChange={setShowCreateBooking} />
      <StartRideSheet open={showStartRide} onOpenChange={setShowStartRide} />
      <EndRideSheet open={showEndRide} onOpenChange={setShowEndRide} />
      <TripsList open={showTrips} onOpenChange={setShowTrips} />
      <FareSettingsSheet open={showFareSettings} onOpenChange={setShowFareSettings} />
      <ProfileSetupSheet open={showProfileSetup} onOpenChange={setShowProfileSetup} />
    </div>
  );
}

function TripCard({ trip }: { trip: any }) {
  const statusColors = {
    booked: 'bg-trip-blue/15 text-trip-blue',
    ongoing: 'bg-warning-orange/15 text-warning-orange',
    completed: 'bg-earnings-green/15 text-earnings-green',
    cancelled: 'bg-destructive/15 text-destructive',
  };

  return (
    <div className="trip-card">
      <div className="flex items-start justify-between mb-2">
        <span className="font-semibold text-foreground">{trip.customer_name}</span>
        <span className={`status-badge ${statusColors[trip.status as keyof typeof statusColors]}`}>
          {trip.status}
        </span>
      </div>
      <div className="space-y-1 text-sm">
        <div className="flex items-center gap-2 text-foreground">
          <MapPin className="w-3 h-3 text-accent flex-shrink-0" />
          <span className="truncate">{trip.pickup_location}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="w-3 h-3 text-destructive flex-shrink-0" />
          <span className="truncate">{trip.drop_location}</span>
        </div>
      </div>
      {trip.status === 'completed' && trip.total_fare && (
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
          <span className="text-sm text-muted-foreground">{trip.total_km?.toFixed(1)} km</span>
          <div className="flex items-center gap-1 font-bold text-accent">
            <IndianRupee className="w-4 h-4" />
            <span>{trip.total_fare.toFixed(0)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
