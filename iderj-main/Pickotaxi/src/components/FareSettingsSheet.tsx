import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useFareSettings } from '@/hooks/useFareSettings';
import { useProfile } from '@/hooks/useProfile';
import { IndianRupee, Loader2, Moon, Car, Phone, User } from 'lucide-react';

interface FareSettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function FareSettingsSheet({ open, onOpenChange }: FareSettingsSheetProps) {
  const { fareSettings, updateFareSettings, isLoading: fareLoading } = useFareSettings();
  const { profile, updateProfile, isLoading: profileLoading } = useProfile();
  
  const [activeTab, setActiveTab] = useState<'fare' | 'profile'>('fare');
  
  // Fare form state
  const [baseFare, setBaseFare] = useState('0');
  const [perKmCharge, setPerKmCharge] = useState('12');
  const [extraKmThreshold, setExtraKmThreshold] = useState('0');
  const [extraKmCharge, setExtraKmCharge] = useState('0');
  const [waitingCharge, setWaitingCharge] = useState('2');
  const [nightEnabled, setNightEnabled] = useState(false);
  const [nightMultiplier, setNightMultiplier] = useState('1.5');
  const [nightStart, setNightStart] = useState('22');
  const [nightEnd, setNightEnd] = useState('5');

  // Profile form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');

  useEffect(() => {
    if (fareSettings) {
      setBaseFare(fareSettings.base_fare.toString());
      setPerKmCharge(fareSettings.per_km_charge.toString());
      setExtraKmThreshold(fareSettings.extra_km_threshold.toString());
      setExtraKmCharge(fareSettings.extra_km_charge.toString());
      setWaitingCharge(fareSettings.waiting_charge_per_min.toString());
      setNightEnabled(fareSettings.night_charge_enabled);
      setNightMultiplier(fareSettings.night_charge_multiplier.toString());
      setNightStart(fareSettings.night_start_hour.toString());
      setNightEnd(fareSettings.night_end_hour.toString());
    }
  }, [fareSettings]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setVehicleType(profile.vehicle_type || '');
      setVehicleNumber(profile.vehicle_number || '');
    }
  }, [profile]);

  const handleSaveFare = async () => {
    await updateFareSettings.mutateAsync({
      base_fare: parseFloat(baseFare) || 0,
      per_km_charge: parseFloat(perKmCharge) || 0,
      extra_km_threshold: parseFloat(extraKmThreshold) || 0,
      extra_km_charge: parseFloat(extraKmCharge) || 0,
      waiting_charge_per_min: parseFloat(waitingCharge) || 0,
      night_charge_enabled: nightEnabled,
      night_charge_multiplier: parseFloat(nightMultiplier) || 1.5,
      night_start_hour: parseInt(nightStart) || 22,
      night_end_hour: parseInt(nightEnd) || 5,
    });
  };

  const handleSaveProfile = async () => {
    await updateProfile.mutateAsync({
      full_name: fullName,
      phone,
      vehicle_type: vehicleType,
      vehicle_number: vehicleNumber,
    });
  };

  const isLoading = fareLoading || profileLoading;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[90vh] rounded-t-3xl overflow-y-auto">
        <SheetHeader className="mb-4">
          <SheetTitle className="text-xl font-bold">Settings</SheetTitle>
        </SheetHeader>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === 'fare' ? 'default' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('fare')}
            className="flex-1"
          >
            <IndianRupee className="w-4 h-4 mr-1" />
            Fare Settings
          </Button>
          <Button
            variant={activeTab === 'profile' ? 'default' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('profile')}
            className="flex-1"
          >
            <User className="w-4 h-4 mr-1" />
            Profile
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : activeTab === 'fare' ? (
          <div className="space-y-6 pb-6">
            {/* Basic Fare */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Basic Fare</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Base Fare (₹)</Label>
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={baseFare}
                    onChange={(e) => setBaseFare(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Per KM (₹)</Label>
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={perKmCharge}
                    onChange={(e) => setPerKmCharge(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Extra KM */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Extra KM Charges</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>After (km)</Label>
                  <Input
                    type="text"
                    inputMode="decimal"
                    placeholder="0 = disabled"
                    value={extraKmThreshold}
                    onChange={(e) => setExtraKmThreshold(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Extra ₹/km</Label>
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={extraKmCharge}
                    onChange={(e) => setExtraKmCharge(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Waiting */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">Waiting Charges</h3>
              
              <div className="space-y-2">
                <Label>Per Minute (₹)</Label>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={waitingCharge}
                  onChange={(e) => setWaitingCharge(e.target.value)}
                />
              </div>
            </div>

            {/* Night Charge */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Moon className="w-5 h-5 text-muted-foreground" />
                  <h3 className="font-semibold text-foreground">Night Charges</h3>
                </div>
                <Switch
                  checked={nightEnabled}
                  onCheckedChange={setNightEnabled}
                />
              </div>
              
              {nightEnabled && (
                <div className="space-y-4 animate-fade-in">
                  <div className="space-y-2">
                    <Label>Multiplier (e.g., 1.5 = 50% extra)</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={nightMultiplier}
                      onChange={(e) => setNightMultiplier(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Start Hour (24h)</Label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        placeholder="22"
                        value={nightStart}
                        onChange={(e) => setNightStart(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Hour (24h)</Label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        placeholder="5"
                        value={nightEnd}
                        onChange={(e) => setNightEnd(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Button 
              variant="gold" 
              size="lg" 
              className="w-full"
              onClick={handleSaveFare}
              disabled={updateFareSettings.isPending}
            >
              {updateFareSettings.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Save Fare Settings'
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-6 pb-6">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pl-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Vehicle Type</Label>
              <div className="relative">
                <Car className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="e.g., Sedan, SUV, Auto"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="pl-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Vehicle Number</Label>
              <Input
                placeholder="e.g., MH12AB1234"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              />
            </div>

            <Button 
              variant="gold" 
              size="lg" 
              className="w-full"
              onClick={handleSaveProfile}
              disabled={updateProfile.isPending}
            >
              {updateProfile.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Save Profile'
              )}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
