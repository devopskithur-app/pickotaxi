import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';

export interface FareSettings {
  id: string;
  user_id: string;
  base_fare: number;
  per_km_charge: number;
  extra_km_threshold: number;
  extra_km_charge: number;
  waiting_charge_per_min: number;
  night_charge_enabled: boolean;
  night_charge_multiplier: number;
  night_start_hour: number;
  night_end_hour: number;
}

export function useFareSettings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: fareSettings, isLoading } = useQuery({
    queryKey: ['fareSettings', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('fare_settings')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();
      
      if (error) throw error;
      return data as FareSettings | null;
    },
    enabled: !!user,
  });

  const updateFareSettings = useMutation({
    mutationFn: async (settings: Partial<FareSettings>) => {
      const { data, error } = await supabase
        .from('fare_settings')
        .update(settings)
        .eq('user_id', user!.id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fareSettings'] });
      toast.success('Fare settings updated!');
    },
    onError: (error) => {
      toast.error('Failed to update settings: ' + error.message);
    },
  });

  const calculateFare = (
    totalKm: number,
    waitingMinutes: number,
    startTime: Date
  ) => {
    if (!fareSettings) return null;

    const baseFare = fareSettings.base_fare;
    
    // Calculate KM fare
    let kmFare = 0;
    let extraKmFare = 0;
    
    if (fareSettings.extra_km_threshold > 0 && totalKm > fareSettings.extra_km_threshold) {
      kmFare = fareSettings.extra_km_threshold * fareSettings.per_km_charge;
      extraKmFare = (totalKm - fareSettings.extra_km_threshold) * fareSettings.extra_km_charge;
    } else {
      kmFare = totalKm * fareSettings.per_km_charge;
    }

    // Calculate waiting fare
    const waitingFare = waitingMinutes * fareSettings.waiting_charge_per_min;

    // Calculate night fare
    let nightFare = 0;
    if (fareSettings.night_charge_enabled) {
      const hour = startTime.getHours();
      const isNightTime = 
        (fareSettings.night_start_hour > fareSettings.night_end_hour)
          ? (hour >= fareSettings.night_start_hour || hour < fareSettings.night_end_hour)
          : (hour >= fareSettings.night_start_hour && hour < fareSettings.night_end_hour);
      
      if (isNightTime) {
        const subtotal = baseFare + kmFare + extraKmFare + waitingFare;
        nightFare = subtotal * (fareSettings.night_charge_multiplier - 1);
      }
    }

    const totalFare = baseFare + kmFare + extraKmFare + waitingFare + nightFare;

    return {
      base_fare: baseFare,
      km_fare: kmFare,
      extra_km_fare: extraKmFare,
      waiting_fare: waitingFare,
      night_fare: nightFare,
      total_fare: totalFare,
      total_km: totalKm,
    };
  };

  return {
    fareSettings,
    isLoading,
    updateFareSettings,
    calculateFare,
  };
}
