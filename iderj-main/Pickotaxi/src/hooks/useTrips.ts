import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';

export interface Trip {
  id: string;
  user_id: string;
  customer_name: string;
  pickup_location: string;
  drop_location: string;
  booking_notes: string | null;
  status: 'booked' | 'ongoing' | 'completed' | 'cancelled';
  start_time: string | null;
  end_time: string | null;
  start_odo: number | null;
  end_odo: number | null;
  total_km: number | null;
  waiting_minutes: number | null;
  base_fare: number | null;
  km_fare: number | null;
  extra_km_fare: number | null;
  waiting_fare: number | null;
  night_fare: number | null;
  total_fare: number | null;
  payment_method: 'cash' | 'online' | null;
  payment_status: 'pending' | 'collected' | null;
  created_at: string;
  updated_at: string;
}

export function useTrips() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: trips = [], isLoading } = useQuery({
    queryKey: ['trips', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('trips')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Trip[];
    },
    enabled: !!user,
  });

  const createTrip = useMutation({
    mutationFn: async (trip: {
      customer_name: string;
      pickup_location: string;
      drop_location: string;
      booking_notes?: string;
    }) => {
      const { data, error } = await supabase
        .from('trips')
        .insert({
          ...trip,
          user_id: user!.id,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast.success('Booking created successfully!');
    },
    onError: (error) => {
      toast.error('Failed to create booking: ' + error.message);
    },
  });

  const startTrip = useMutation({
    mutationFn: async ({ tripId, startOdo }: { tripId: string; startOdo: number }) => {
      const { data, error } = await supabase
        .from('trips')
        .update({
          status: 'ongoing',
          start_time: new Date().toISOString(),
          start_odo: startOdo,
        })
        .eq('id', tripId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast.success('Ride started!');
    },
    onError: (error) => {
      toast.error('Failed to start ride: ' + error.message);
    },
  });

  const endTrip = useMutation({
    mutationFn: async ({ 
      tripId, 
      endOdo, 
      waitingMinutes,
      fareBreakdown 
    }: { 
      tripId: string; 
      endOdo: number;
      waitingMinutes: number;
      fareBreakdown: {
        base_fare: number;
        km_fare: number;
        extra_km_fare: number;
        waiting_fare: number;
        night_fare: number;
        total_fare: number;
        total_km: number;
      };
    }) => {
      const { data, error } = await supabase
        .from('trips')
        .update({
          status: 'completed',
          end_time: new Date().toISOString(),
          end_odo: endOdo,
          waiting_minutes: waitingMinutes,
          ...fareBreakdown,
        })
        .eq('id', tripId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast.success('Ride completed!');
    },
    onError: (error) => {
      toast.error('Failed to end ride: ' + error.message);
    },
  });

  const collectPayment = useMutation({
    mutationFn: async ({ tripId, paymentMethod }: { tripId: string; paymentMethod: 'cash' | 'online' }) => {
      const { data, error } = await supabase
        .from('trips')
        .update({
          payment_method: paymentMethod,
          payment_status: 'collected',
        })
        .eq('id', tripId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      toast.success('Payment collected!');
    },
    onError: (error) => {
      toast.error('Failed to collect payment: ' + error.message);
    },
  });

  const ongoingTrip = trips.find(t => t.status === 'ongoing');
  const todayTrips = trips.filter(t => {
    const tripDate = new Date(t.created_at).toDateString();
    return tripDate === new Date().toDateString();
  });
  const completedTrips = trips.filter(t => t.status === 'completed');
  const todayEarnings = todayTrips
    .filter(t => t.status === 'completed' && t.payment_status === 'collected')
    .reduce((sum, t) => sum + (t.total_fare || 0), 0);

  return {
    trips,
    isLoading,
    ongoingTrip,
    todayTrips,
    completedTrips,
    todayEarnings,
    createTrip,
    startTrip,
    endTrip,
    collectPayment,
  };
}
