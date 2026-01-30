import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrips } from '@/hooks/useTrips';
import { MapPin, Gauge, Play, Loader2, Clock } from 'lucide-react';

interface StartRideSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function StartRideSheet({ open, onOpenChange }: StartRideSheetProps) {
  const { trips, startTrip } = useTrips();
  const [selectedTrip, setSelectedTrip] = useState<string | null>(null);
  const [startOdo, setStartOdo] = useState('');
  const [error, setError] = useState('');

  const bookedTrips = trips.filter(t => t.status === 'booked');

  const handleStart = async () => {
    if (!selectedTrip) {
      setError('Please select a booking');
      return;
    }
    if (!startOdo || startOdo.length !== 4) {
      setError('Enter last 4 digits of ODO');
      return;
    }

    await startTrip.mutateAsync({
      tripId: selectedTrip,
      startOdo: parseInt(startOdo),
    });

    setSelectedTrip(null);
    setStartOdo('');
    setError('');
    onOpenChange(false);
  };

  const now = new Date();
  const currentTime = now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
  const currentDate = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-xl font-bold">Start Ride</SheetTitle>
        </SheetHeader>

        {/* Current Time Display */}
        <div className="bg-secondary rounded-2xl p-4 mb-6 text-center">
          <div className="flex items-center justify-center gap-2 text-muted-foreground mb-1">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Current Time</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{currentTime}</p>
          <p className="text-sm text-muted-foreground">{currentDate}</p>
        </div>

        {/* Select Booking */}
        <div className="mb-6">
          <Label className="mb-3 block">Select Booking</Label>
          {bookedTrips.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground bg-secondary/50 rounded-2xl">
              <p>No pending bookings</p>
              <p className="text-sm">Create a new booking first</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[200px] overflow-y-auto">
              {bookedTrips.map(trip => (
                <button
                  key={trip.id}
                  onClick={() => setSelectedTrip(trip.id)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    selectedTrip === trip.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  <p className="font-semibold text-foreground mb-2">{trip.customer_name}</p>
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
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ODO Input */}
        <div className="space-y-2 mb-6">
          <Label htmlFor="startOdo">Starting ODO (Last 4 Digits)</Label>
          <div className="relative">
            <Gauge className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              id="startOdo"
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="e.g., 5432"
              value={startOdo}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setStartOdo(val);
              }}
              className="pl-12 text-2xl font-mono tracking-widest text-center"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 mb-4">
            <p className="text-sm text-destructive text-center">{error}</p>
          </div>
        )}

        <Button 
          variant="earnings" 
          size="xl" 
          className="w-full"
          onClick={handleStart}
          disabled={startTrip.isPending || bookedTrips.length === 0}
        >
          {startTrip.isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Play className="w-5 h-5" />
              Start Ride
            </>
          )}
        </Button>
      </SheetContent>
    </Sheet>
  );
}
