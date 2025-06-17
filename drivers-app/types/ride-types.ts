export type FareBreakdown = {
  baseFare: number;
  distanceFare: number;
  minimumFare: number;
};

export type Rating = {
  id: string;
  rideId: string;
  driverId: string;
  rating: number;
  comment?: string;
  createdAt: string;
};

export type RideOption = {
  id: string;
  name: string;
  image: any;
  price: number;
  duration: string;
  distance: string;
  capacity: number;
  fareBreakdown?: FareBreakdown | null;
};
