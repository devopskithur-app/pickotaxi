import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTrips } from '@/hooks/useTrips';
import { useFareSettings } from '@/hooks/useFareSettings';
import { 
  Gauge, 
  Square, 
  Loader2, 
  Clock, 
  IndianRupee,
  MapPin,
  CreditCard,
  Banknote,
  CheckCircle2
} from 'lucide-react';

interface EndRideSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EndRideSheet({ open, onOpenChange }: EndRideSheetProps) {
  const { ongoingTrip, endTrip, collectPayment } = useTrips();
  const { fareSettings, calculateFare } = useFareSettings();
  const [endOdo, setEndOdo] = useState('');
  const [waitingMinutes, setWaitingMinutes] = useState('0');
  const [error, setError] = useState('');
  const [fareBreakdown, setFareBreakdown] = useState<ReturnType<typeof calculateFare> | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [completedTripId, setCompletedTripId] = useState<string | null>(null);

  const handleCalculateFare = () => {
    if (!ongoingTrip || !endOdo || endOdo.length !== 4) {
      setError('Enter last 4 digits of ending ODO');
      return;
    }

    const startOdo = ongoingTrip.start_odo!;
    const endOdoNum = parseInt(endOdo);
    
    // Handle ODO rollover (e.g., 9999 -> 0001)
    let totalKm: number;
    if (endOdoNum >= startOdo) {
      totalKm = endOdoNum - startOdo;
    } else {
      totalKm = (10000 - startOdo) + endOdoNum;
    }

    if (!fareSettings) {
      setError('Fare settings not found');
      return;
    }

    const breakdown = calculateFare(
      totalKm,
      parseInt(waitingMinutes) || 0,
      new Date(ongoingTrip.start_time!)
    );

    if (breakdown) {
      setFareBreakdown(breakdown);
      setError('');
    }
  };

  const handleEndRide = async () => {
    if (!ongoingTrip || !fareBreakdown) return;

    await endTrip.mutateAsync({
      tripId: ongoingTrip.id,
      endOdo: parseInt(endOdo),
      waitingMinutes: parseInt(waitingMinutes) || 0,
      fareBreakdown,
    });

    setCompletedTripId(ongoingTrip.id);
    setShowPayment(true);
  };

  const handleCollectPayment = async (method: 'cash' | 'online') => {
    if (!completedTripId) return;

    await collectPayment.mutateAsync({
      tripId: completedTripId,
      paymentMethod: method,
    });

    // Reset everything
    setEndOdo('');
    setWaitingMinutes('0');
    setFareBreakdown(null);
    setShowPayment(false);
    setCompletedTripId(null);
    onOpenChange(false);
  };

  const now = new Date();
  const currentTime = now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });

  if (!ongoingTrip && !showPayment) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="h-auto rounded-t-3xl">
          <div className="py-12 text-center text-muted-foreground">
            <p>No ongoing ride to end</p>
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Payment Collection Screen
  if (showPayment && fareBreakdown) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="h-[60vh] rounded-t-3xl">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-xl font-bold text-center">Collect Payment</SheetTitle>
          </SheetHeader>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-4">
              <CheckCircle2 className="w-8 h-8 text-accent" />
            </div>
            <p className="text-muted-foreground mb-2">Total Amount</p>
            <div className="flex items-center justify-center gap-1">
              <IndianRupee className="w-10 h-10 text-foreground" />
              <span className="text-5xl font-bold text-foreground">
                {fareBreakdown.total_fare.toFixed(0)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button 
              variant="outline" 
              size="xl" 
              className="h-24 flex-col gap-2"
              onClick={() => handleCollectPayment('cash')}
              disabled={collectPayment.isPending}
            >
              <Banknote className="w-8 h-8 text-accent" />
              <span>Cash</span>
            </Button>
            <Button 
              variant="outline" 
              size="xl" 
              className="h-24 flex-col gap-2"
              onClick={() => handleCollectPayment('online')}
              disabled={collectPayment.isPending}
            >
              <CreditCard className="w-8 h-8 text-trip-blue" />
              <span>Online</span>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-xl font-bold">End Ride</SheetTitle>
        </SheetHeader>

        {/* Trip Info */}
        {ongoingTrip && (
          <div className="bg-secondary/50 rounded-2xl p-4 mb-6">
            <p className="font-semibold text-foreground mb-2">{ongoingTrip.customer_name}</p>
            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-2 text-foreground">
                <MapPin className="w-3 h-3 text-accent flex-shrink-0" />
                <span className="truncate">{ongoingTrip.pickup_location}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-3 h-3 text-destructive flex-shrink-0" />
                <span className="truncate">{ongoingTrip.drop_location}</span>
              </div>
            </div>
          </div>
        )}

        {/* Current Time Display */}
        <div className="bg-secondary rounded-2xl p-4 mb-6 text-center">
          <div className="flex items-center justify-center gap-2 text-muted-foreground mb-1">
            <Clock className="w-4 h-4" />
            <span className="text-sm">End Time</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{currentTime}</p>
        </div>

        {/* ODO Input */}
        <div className="space-y-2 mb-4">
          <Label htmlFor="endOdo">Ending ODO (Last 4 Digits)</Label>
          <div className="relative">
            <Gauge className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              id="endOdo"
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="e.g., 5489"
              value={endOdo}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setEndOdo(val);
                setFareBreakdown(null);
              }}
              className="pl-12 text-2xl font-mono tracking-widest text-center"
            />
          </div>
        </div>

        {/* Waiting Time */}
        <div className="space-y-2 mb-6">
          <Label htmlFor="waitingMinutes">Waiting Time (Minutes)</Label>
          <div className="relative">
            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              id="waitingMinutes"
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={waitingMinutes}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setWaitingMinutes(val);
                setFareBreakdown(null);
              }}
              className="pl-12 text-xl font-mono text-center"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 mb-4">
            <p className="text-sm text-destructive text-center">{error}</p>
          </div>
        )}

        {/* Calculate Button */}
        {!fareBreakdown && (
          <Button 
            variant="secondary" 
            size="lg" 
            className="w-full mb-4"
            onClick={handleCalculateFare}
          >
            Calculate Fare
          </Button>
        )}

        {/* Fare Breakdown */}
        {fareBreakdown && (
          <div className="bg-secondary/50 rounded-2xl p-4 mb-6 animate-fade-in">
            <h3 className="font-bold text-foreground mb-4">Fare Breakdown</h3>
            <div className="space-y-3">
              <FareRow label="Total Distance" value={`${fareBreakdown.total_km.toFixed(1)} km`} />
              <FareRow label="Base Fare" value={`₹${fareBreakdown.base_fare.toFixed(0)}`} />
              <FareRow label="KM Charges" value={`₹${fareBreakdown.km_fare.toFixed(0)}`} />
              {fareBreakdown.extra_km_fare > 0 && (
                <FareRow label="Extra KM Charges" value={`₹${fareBreakdown.extra_km_fare.toFixed(0)}`} />
              )}
              {fareBreakdown.waiting_fare > 0 && (
                <FareRow label="Waiting Charges" value={`₹${fareBreakdown.waiting_fare.toFixed(0)}`} />
              )}
              {fareBreakdown.night_fare > 0 && (
                <FareRow label="Night Charges" value={`₹${fareBreakdown.night_fare.toFixed(0)}`} />
              )}
              <div className="border-t border-border pt-3 flex items-center justify-between">
                <span className="font-bold text-lg text-foreground">Total</span>
                <div className="flex items-center gap-1 text-2xl font-bold text-accent">
                  <IndianRupee className="w-6 h-6" />
                  <span>{fareBreakdown.total_fare.toFixed(0)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {fareBreakdown && (
          <Button 
            variant="destructive" 
            size="xl" 
            className="w-full"
            onClick={handleEndRide}
            disabled={endTrip.isPending}
          >
            {endTrip.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Square className="w-5 h-5" />
                End Ride & Collect Payment
              </>
            )}
          </Button>
        )}
      </SheetContent>
    </Sheet>
  );
}

function FareRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
