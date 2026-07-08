import { create } from 'zustand';

const storedTheme = localStorage.getItem('theme') || 'light';
const storedUser = JSON.parse(localStorage.getItem('user') || 'null');

export const useStore = create((set, get) => ({
  theme: storedTheme,
  user: storedUser,
  comboEnabled: false,
  pickup: { lat: 28.6139, lng: 77.209, address: 'Current Location' },
  dropoff: null,
  selectedRestaurant: null,
  restaurants: [],
  currentOrder: JSON.parse(localStorage.getItem('currentOrder') || 'null'),
  currentDriver: JSON.parse(localStorage.getItem('currentDriver') || 'null'),
  savingsTracker: {
    baseFare: 150,
    deliveryFee: 0,
    comboDiscount: 0,
    ecoPoints: 0,
    totalFare: 150,
  },
  driverQueue: [],

  applyTheme: () => {
    document.documentElement.classList.toggle('dark', get().theme === 'dark');
  },
  toggleTheme: () => set((state) => {
    const theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    return { theme };
  }),
  setUser: (user) => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
    set({ user });
  },
  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('currentOrder');
    localStorage.removeItem('currentDriver');
    set({ user: null, currentOrder: null, currentDriver: null });
  },
  setRestaurants: (restaurants) => set({ restaurants }),
  setSelectedRestaurant: (selectedRestaurant) => set({ selectedRestaurant }),
  setComboEnabled: (enabled) => set((state) => {
    const deliveryFee = enabled ? 40 : 0;
    const comboDiscount = enabled ? 25 : 0;
    return {
      comboEnabled: enabled,
      savingsTracker: {
        ...state.savingsTracker,
        deliveryFee,
        comboDiscount,
        ecoPoints: enabled ? 50 : 0,
        totalFare: state.savingsTracker.baseFare + deliveryFee - comboDiscount,
      },
    };
  }),
  setRouteDetails: (details) => set((state) => ({
    pickup: details.pickup,
    dropoff: details.dropoff,
    savingsTracker: { ...state.savingsTracker, ...details.savingsTracker },
  })),
  setCurrentBooking: ({ order, driver, restaurant }) => {
    localStorage.setItem('currentOrder', JSON.stringify(order));
    localStorage.setItem('currentDriver', JSON.stringify(driver));
    set({
      currentOrder: order,
      currentDriver: driver,
      selectedRestaurant: restaurant || get().selectedRestaurant,
      driverQueue: driver?.currentQueue || [],
    });
  },
  updateQueueStep: (stepIndex) => set((state) => {
    const driverQueue = [...state.driverQueue];
    if (driverQueue[stepIndex]) driverQueue[stepIndex].status = 'completed';
    return { driverQueue };
  }),
}));
