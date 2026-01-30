import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTrips } from '@/hooks/useTrips';
import { MapPin, User, FileText, Loader2 } from 'lucide-react';
import { z } from 'zod';

const bookingSchema = z.object({
  customer_name: z.string().min(2, 'Customer name is required'),
  pickup_location: z.string().min(2, 'Pickup location is required'),
  drop_location: z.string().min(2, 'Drop location is required'),
});

interface CreateBookingSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CreateBookingSheet({ open, onOpenChange }: CreateBookingSheetProps) {
  const { createTrip } = useTrips();
  const [formData, setFormData] = useState({
    customer_name: '',
    pickup_location: '',
    drop_location: '',
    booking_notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = bookingSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach(err => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    await createTrip.mutateAsync(formData);
    setFormData({
      customer_name: '',
      pickup_location: '',
      drop_location: '',
      booking_notes: '',
    });
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-xl font-bold">Create New Booking</SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="customer_name">Customer Name</Label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                id="customer_name"
                placeholder="Enter customer name"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                className="pl-12"
              />
            </div>
            {errors.customer_name && (
              <p className="text-sm text-destructive">{errors.customer_name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pickup_location">Pickup Location</Label>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-accent" />
              <Input
                id="pickup_location"
                placeholder="Enter pickup location"
                value={formData.pickup_location}
                onChange={(e) => setFormData({ ...formData, pickup_location: e.target.value })}
                className="pl-12"
              />
            </div>
            {errors.pickup_location && (
              <p className="text-sm text-destructive">{errors.pickup_location}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="drop_location">Drop Location</Label>
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-destructive" />
              <Input
                id="drop_location"
                placeholder="Enter drop location"
                value={formData.drop_location}
                onChange={(e) => setFormData({ ...formData, drop_location: e.target.value })}
                className="pl-12"
              />
            </div>
            {errors.drop_location && (
              <p className="text-sm text-destructive">{errors.drop_location}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="booking_notes">Notes (Optional)</Label>
            <div className="relative">
              <FileText className="absolute left-4 top-4 w-5 h-5 text-muted-foreground" />
              <Textarea
                id="booking_notes"
                placeholder="Any special instructions..."
                value={formData.booking_notes}
                onChange={(e) => setFormData({ ...formData, booking_notes: e.target.value })}
                className="pl-12 min-h-[100px] resize-none"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            variant="gold" 
            size="xl" 
            className="w-full mt-6"
            disabled={createTrip.isPending}
          >
            {createTrip.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'Create Booking'
            )}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
