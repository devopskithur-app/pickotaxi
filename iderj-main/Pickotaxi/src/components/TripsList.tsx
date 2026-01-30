import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useTrips } from '@/hooks/useTrips';
import { MapPin, IndianRupee, Clock, Loader2, Car } from 'lucide-react';

interface TripsListProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type TabType = 'all' | 'ongoing' | 'completed';

export default function TripsList({ open, onOpenChange }: TripsListProps) {
  const { trips, isLoading } = useTrips();
  const [activeTab, setActiveTab] = useState<TabType>('all');

  const filteredTrips = trips.filter(trip => {
    if (activeTab === 'all') return true;
    if (activeTab === 'ongoing') return trip.status === 'ongoing' || trip.status === 'booked';
    if (activeTab === 'completed') return trip.status === 'completed';
    return true;
  });

  const tabs: { key: TabType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'ongoing', label: 'Ongoing' },
    { key: 'completed', label: 'Completed' },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl">
        <SheetHeader className="mb-4">
          <SheetTitle className="text-xl font-bold">Trip History</SheetTitle>
        </SheetHeader>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map(tab => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? 'default' : 'secondary'}
              size="sm"
              onClick={() => setActiveTab(tab.key)}
              className="flex-1"
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {/* Trips List */}
        <div className="space-y-3 overflow-y-auto max-h-[calc(90vh-160px)] pb-6">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredTrips.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Car className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No trips found</p>
            </div>
          ) : (
            filteredTrips.map(trip => (
              <TripDetailCard key={trip.id} trip={trip} />
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function TripDetailCard({ trip }: { trip: any }) {
  const statusColors = {
    booked: 'bg-trip-blue/15 text-trip-blue',
    ongoing: 'bg-warning-orange/15 text-warning-orange',
    completed: 'bg-earnings-green/15 text-earnings-green',
    cancelled: 'bg-destructive/15 text-destructive',
  };

  const date = new Date(trip.created_at);
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div className="trip-card">
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="font-semibold text-foreground">{trip.customer_name}</span>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
            <Clock className="w-3 h-3" />
            <span>{formattedDate} • {formattedTime}</span>
          </div>
        </div>
        <span className={`status-badge ${statusColors[trip.status as keyof typeof statusColors]}`}>
          {trip.status}
        </span>
      </div>

      <div className="space-y-1 text-sm mb-3">
        <div className="flex items-center gap-2 text-foreground">
          <MapPin className="w-3 h-3 text-accent flex-shrink-0" />
          <span className="truncate">{trip.pickup_location}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="w-3 h-3 text-destructive flex-shrink-0" />
          <span className="truncate">{trip.drop_location}</span>
        </div>
      </div>

      {trip.status === 'completed' && (
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{trip.total_km?.toFixed(1)} km</span>
            <span className={trip.payment_status === 'collected' ? 'text-accent' : 'text-warning-orange'}>
              {trip.payment_status === 'collected' ? '✓ Paid' : 'Pending'}
            </span>
            {trip.payment_method && (
              <span className="capitalize">{trip.payment_method}</span>
            )}
          </div>
          <div className="flex items-center gap-1 font-bold text-accent">
            <IndianRupee className="w-4 h-4" />
            <span>{trip.total_fare?.toFixed(0)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
